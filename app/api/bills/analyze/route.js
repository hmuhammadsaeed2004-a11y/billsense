import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_SIZE_BYTES,
  hasValidImageSignature,
  manualBillInputSchema,
} from '@/lib/validators';
import { analyzeBillWithAI, AIServiceError } from '@/lib/ai';
import { DAILY_ANALYSIS_LIMIT } from '@/lib/tariff';
import User from '@/models/User';
import Bill from '@/models/Bill';

function serializeBill(doc) {
  return {
    id: doc._id.toString(),
    userId: doc.userId.toString(),
    billingMonth: doc.billingMonth,
    provider: doc.provider,
    unitsConsumed: doc.unitsConsumed,
    totalAmount: doc.totalAmount,
    peakUnits: doc.peakUnits,
    offPeakUnits: doc.offPeakUnits,
    slabStatus: doc.slabStatus,
    unitsRemainingBefore200: doc.unitsRemainingBefore200,
    summary: doc.summary,
    slabWarning: doc.slabWarning,
    historyComparison: doc.historyComparison,
    appliancePlan: doc.appliancePlan,
    aiModel: doc.aiModel,
    analysisLanguage: doc.analysisLanguage,
    inputType: doc.inputType,
    notes: doc.notes || '',
    feedback: doc.feedback || { accurate: null, comment: '', submittedAt: null },
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

/**
 * Core Level 3 AI Pipeline — 7-Step Server-Side Bill Analysis
 */
export async function POST(request) {
  try {
    // ---------------------------------------------------------
    // STEP 1: Auth & Rate Limit (20 AI analyses/day per user)
    // ---------------------------------------------------------
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required. Please log in to analyze a bill.' },
        { status: 401 }
      );
    }

    await connectDB();

    const startOfUtcDay = new Date();
    startOfUtcDay.setUTCHours(0, 0, 0, 0);

    const usedToday = await Bill.countDocuments({
      userId: session.id,
      createdAt: { $gte: startOfUtcDay },
    });

    if (usedToday >= DAILY_ANALYSIS_LIMIT) {
      return NextResponse.json(
        {
          error: `Daily limit reached (${DAILY_ANALYSIS_LIMIT} AI analyses/day). Your quota resets at 00:00 UTC.`,
          quota: {
            usedToday,
            dailyLimit: DAILY_ANALYSIS_LIMIT,
            remainingToday: 0,
          },
        },
        {
          status: 429,
          headers: { 'X-RateLimit-Remaining': '0' },
        }
      );
    }

    // ---------------------------------------------------------
    // STEP 2: Validate (JPG/PNG up to 5MB OR manual/OCR text)
    // ---------------------------------------------------------
    const contentType = request.headers.get('content-type') || '';
    let imageBuffer = null;
    let mimeType = null;
    let rawText = null;
    let requestedLanguage = null;
    let inputType = 'image';

    if (contentType.includes('multipart/form-data')) {
      let formData;
      try {
        formData = await request.formData();
      } catch {
        return NextResponse.json(
          { error: 'Unable to read uploaded form data. Please try uploading the file again.' },
          { status: 400 }
        );
      }

      const file = formData.get('file');
      const textField = formData.get('rawText');
      const langField = formData.get('language');

      if (langField === 'en' || langField === 'ur') {
        requestedLanguage = langField;
      }

      if (file && typeof file === 'object' && 'arrayBuffer' in file && file.size > 0) {
        if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
          return NextResponse.json(
            { error: 'Invalid file type. Please upload a JPG or PNG bill image.' },
            { status: 400 }
          );
        }

        if (file.size > MAX_IMAGE_SIZE_BYTES) {
          return NextResponse.json(
            { error: 'File is too large. Maximum allowed bill image size is 5 MB.' },
            { status: 400 }
          );
        }

        const arrayBuf = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuf);

        if (!hasValidImageSignature(buffer, file.type)) {
          return NextResponse.json(
            { error: 'Uploaded file does not appear to be a valid JPG or PNG image.' },
            { status: 400 }
          );
        }

        imageBuffer = buffer;
        mimeType = file.type;
        inputType = 'image';
      } else if (typeof textField === 'string' && textField.trim().length > 0) {
        const parsedText = manualBillInputSchema.safeParse({
          rawText: textField,
          language: requestedLanguage || undefined,
        });
        if (!parsedText.success) {
          return NextResponse.json(
            { error: parsedText.error.issues[0]?.message || 'Invalid bill text provided.' },
            { status: 400 }
          );
        }
        rawText = parsedText.data.rawText;
        inputType = 'text';
      } else {
        return NextResponse.json(
          { error: 'Please upload a JPG/PNG bill image (max 5 MB) or enter bill text.' },
          { status: 400 }
        );
      }
    } else {
      let body;
      try {
        body = await request.json();
      } catch {
        return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
      }

      const parsedText = manualBillInputSchema.safeParse(body);
      if (!parsedText.success) {
        return NextResponse.json(
          { error: parsedText.error.issues[0]?.message || 'Invalid bill text provided.' },
          { status: 400 }
        );
      }

      rawText = parsedText.data.rawText;
      requestedLanguage = parsedText.data.language || null;
      inputType = 'text';
    }

    // ---------------------------------------------------------
    // STEP 3: Prepare (Fetch previous 3 bills & user context)
    // ---------------------------------------------------------
    const [user, previousBills] = await Promise.all([
      User.findById(session.id).lean(),
      Bill.find({ userId: session.id })
        .sort({ createdAt: -1 })
        .limit(3)
        .select('billingMonth provider unitsConsumed totalAmount slabStatus')
        .lean(),
    ]);

    if (!user) {
      return NextResponse.json({ error: 'User account not found.' }, { status: 401 });
    }

    const effectiveLanguage = requestedLanguage || user.language || 'en';
    const appliances = Array.isArray(user.appliances) ? user.appliances : [];

    // ---------------------------------------------------------
    // STEP 4 & STEP 5: AI Vision + Reasoning Call & Strict Zod Verification
    // ---------------------------------------------------------
    let aiResult;
    try {
      aiResult = await analyzeBillWithAI({
        imageBuffer,
        mimeType,
        rawText,
        language: effectiveLanguage,
        appliances,
        previousBills,
        userProvider: user.provider || 'LESCO',
      });
    } catch (error) {
      if (error instanceof AIServiceError) {
        console.error('[POST /api/bills/analyze] AI Pipeline Error:', error.message, error.cause);
        return NextResponse.json(
          { error: error.message },
          { status: 502 }
        );
      }
      console.error('[POST /api/bills/analyze] Unexpected AI Error:', error);
      return NextResponse.json(
        { error: 'AI analysis failed unexpectedly. Please try again.' },
        { status: 502 }
      );
    }

    // ---------------------------------------------------------
    // STEP 6: Store (Persist verified analysis to MongoDB)
    // ---------------------------------------------------------
    const savedBill = await Bill.create({
      userId: session.id,
      billingMonth: aiResult.analysis.billingMonth,
      provider: aiResult.analysis.provider,
      unitsConsumed: aiResult.analysis.unitsConsumed,
      totalAmount: aiResult.analysis.totalAmount,
      peakUnits: aiResult.analysis.peakUnits,
      offPeakUnits: aiResult.analysis.offPeakUnits,
      slabStatus: aiResult.analysis.slabStatus,
      unitsRemainingBefore200: aiResult.analysis.unitsRemainingBefore200,
      summary: aiResult.analysis.summary,
      slabWarning: aiResult.analysis.slabWarning,
      historyComparison: aiResult.analysis.historyComparison,
      appliancePlan: aiResult.analysis.appliancePlan,
      aiModel: aiResult.aiModel,
      analysisLanguage: effectiveLanguage,
      inputType,
      notes: '',
    });

    const newUsedToday = usedToday + 1;
    const remainingToday = Math.max(0, DAILY_ANALYSIS_LIMIT - newUsedToday);

    // ---------------------------------------------------------
    // STEP 7: Present (Return structured JSON for UI rendering)
    // ---------------------------------------------------------
    return NextResponse.json(
      {
        bill: serializeBill(savedBill),
        quota: {
          usedToday: newUsedToday,
          dailyLimit: DAILY_ANALYSIS_LIMIT,
          remainingToday,
        },
      },
      {
        status: 201,
        headers: { 'X-RateLimit-Remaining': String(remainingToday) },
      }
    );
  } catch (error) {
    console.error('[POST /api/bills/analyze]', error);
    return NextResponse.json(
      { error: 'Unable to complete bill analysis right now. Please try again.' },
      { status: 500 }
    );
  }
}
