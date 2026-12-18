import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { DAILY_ANALYSIS_LIMIT } from '@/lib/tariff';
import Bill from '@/models/Bill';

export const dynamic = 'force-dynamic';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function serializeBill(doc) {
  return {
    id: doc._id.toString(),
    billingMonth: doc.billingMonth,
    provider: doc.provider,
    unitsConsumed: doc.unitsConsumed,
    totalAmount: doc.totalAmount,
    peakUnits: doc.peakUnits || 0,
    offPeakUnits: doc.offPeakUnits || 0,
    slabStatus: doc.slabStatus,
    unitsRemainingBefore200: doc.unitsRemainingBefore200,
    summary: doc.summary,
    slabWarning: doc.slabWarning,
    historyComparison: doc.historyComparison,
    appliancePlan: doc.appliancePlan || [],
    aiModel: doc.aiModel,
    analysisLanguage: doc.analysisLanguage || 'en',
    inputType: doc.inputType || 'image',
    notes: doc.notes || '',
    feedback: doc.feedback || { accurate: null, comment: '', submittedAt: null },
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export async function GET(request) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const q = (searchParams.get('q') || '').trim();
    const slabStatus = (searchParams.get('slabStatus') || '').trim();
    const provider = (searchParams.get('provider') || '').trim();
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '10', 10) || 10));

    // Strictly scope every query to the authenticated user
    const filter = { userId: session.id };

    if (slabStatus && ['Safe', 'Near Limit', 'Crossed'].includes(slabStatus)) {
      filter.slabStatus = slabStatus;
    }

    if (provider && provider !== 'All') {
      filter.provider = provider;
    }

    if (q) {
      const regex = new RegExp(escapeRegex(q), 'i');
      filter.$or = [
        { billingMonth: regex },
        { provider: regex },
        { notes: regex },
        { summary: regex },
      ];
    }

    const startOfUtcDay = new Date();
    startOfUtcDay.setUTCHours(0, 0, 0, 0);

    const [bills, totalCount, recentSix, alertCount, usedToday, providers] = await Promise.all([
      Bill.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Bill.countDocuments(filter),
      Bill.find({ userId: session.id })
        .sort({ createdAt: -1 })
        .limit(6)
        .select('billingMonth unitsConsumed totalAmount slabStatus provider createdAt')
        .lean(),
      Bill.countDocuments({
        userId: session.id,
        slabStatus: { $in: ['Near Limit', 'Crossed'] },
      }),
      Bill.countDocuments({
        userId: session.id,
        createdAt: { $gte: startOfUtcDay },
      }),
      Bill.distinct('provider', { userId: session.id }),
    ]);

    const totalPages = Math.max(1, Math.ceil(totalCount / limit));

    return NextResponse.json({
      bills: bills.map(serializeBill),
      pagination: {
        page,
        limit,
        totalCount,
        totalPages,
      },
      trend: recentSix
        .slice()
        .reverse()
        .map((b) => ({
          id: b._id.toString(),
          billingMonth: b.billingMonth,
          shortMonth: b.billingMonth.split(' ')[0]?.slice(0, 3) || b.billingMonth,
          unitsConsumed: b.unitsConsumed,
          totalAmount: b.totalAmount,
          slabStatus: b.slabStatus,
          provider: b.provider,
        })),
      alertCount,
      providers,
      quota: {
        usedToday,
        dailyLimit: DAILY_ANALYSIS_LIMIT,
        remainingToday: Math.max(0, DAILY_ANALYSIS_LIMIT - usedToday),
      },
    });
  } catch (error) {
    console.error('[GET /api/bills]', error);
    return NextResponse.json({ error: 'Unable to fetch bills.' }, { status: 500 });
  }
}
