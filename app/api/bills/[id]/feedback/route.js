import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { billFeedbackSchema } from '@/lib/validators';
import Bill from '@/models/Bill';

export async function POST(request, { params }) {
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

    const parsed = billFeedbackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid feedback payload.' },
        { status: 400 }
      );
    }

    await connectDB();

    // Strictly enforce ownership: { _id, userId: user.id }
    const updated = await Bill.findOneAndUpdate(
      { _id: id, userId: session.id },
      {
        $set: {
          feedback: {
            accurate: parsed.data.accurate,
            comment: parsed.data.comment || '',
            submittedAt: new Date(),
          },
        },
      },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: 'Bill not found.' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      feedback: updated.feedback,
    });
  } catch (error) {
    console.error('[POST /api/bills/[id]/feedback]', error);
    return NextResponse.json({ error: 'Unable to save feedback.' }, { status: 500 });
  }
}
