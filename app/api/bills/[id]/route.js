import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { billUpdateSchema } from '@/lib/validators';
import Bill from '@/models/Bill';

export const dynamic = 'force-dynamic';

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

export async function GET(_request, { params }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid bill ID.' }, { status: 400 });
    }

    await connectDB();

    // Strictly enforce ownership: { _id, userId: user.id }
    const bill = await Bill.findOne({ _id: id, userId: session.id }).lean();
    if (!bill) {
      return NextResponse.json({ error: 'Bill not found.' }, { status: 404 });
    }

    return NextResponse.json({ bill: serializeBill(bill) });
  } catch (error) {
    console.error('[GET /api/bills/[id]]', error);
    return NextResponse.json({ error: 'Unable to load bill details.' }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid bill ID.' }, { status: 400 });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }

    const parsed = billUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid update payload.' },
        { status: 400 }
      );
    }

    await connectDB();

    // Strictly enforce ownership: { _id, userId: user.id }
    const updated = await Bill.findOneAndUpdate(
      { _id: id, userId: session.id },
      { $set: { notes: parsed.data.notes } },
      { new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: 'Bill not found.' }, { status: 404 });
    }

    return NextResponse.json({ bill: serializeBill(updated) });
  } catch (error) {
    console.error('[PATCH /api/bills/[id]]', error);
    return NextResponse.json({ error: 'Unable to update bill notes.' }, { status: 500 });
  }
}

export async function DELETE(_request, { params }) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid bill ID.' }, { status: 400 });
    }

    await connectDB();

    // Strictly enforce ownership: { _id, userId: user.id }
    const deleted = await Bill.findOneAndDelete({ _id: id, userId: session.id }).lean();
    if (!deleted) {
      return NextResponse.json({ error: 'Bill not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, deletedId: id });
  } catch (error) {
    console.error('[DELETE /api/bills/[id]]', error);
    return NextResponse.json({ error: 'Unable to delete bill.' }, { status: 500 });
  }
}
