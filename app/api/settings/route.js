import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
import { settingsUpdateSchema } from '@/lib/validators';
import User from '@/models/User';
import Bill from '@/models/Bill';
import { DAILY_ANALYSIS_LIMIT } from '@/lib/tariff';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectDB();
    const user = await User.findById(session.id).lean();
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);
    const usedToday = await Bill.countDocuments({
      userId: user._id,
      createdAt: { $gte: startOfDay },
    });

    return NextResponse.json({
      settings: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role || 'user',
        provider: user.provider || 'LESCO',
        city: user.city || 'Lahore',
        meterNumber: user.meterNumber || '',
        language: user.language || 'en',
        appliances: user.appliances || [],
      },
      quota: {
        usedToday,
        dailyLimit: DAILY_ANALYSIS_LIMIT,
        remainingToday: Math.max(0, DAILY_ANALYSIS_LIMIT - usedToday),
      },
    });
  } catch (error) {
    console.error('[GET /api/settings]', error);
    return NextResponse.json({ error: 'Unable to load settings.' }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }

    const parsed = settingsUpdateSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || 'Invalid settings payload.';
      return NextResponse.json(
        { error: firstIssue, fieldErrors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    await connectDB();

    const updateFields = {};
    if (parsed.data.name !== undefined) updateFields.name = parsed.data.name;
    if (parsed.data.city !== undefined) updateFields.city = parsed.data.city;
    if (parsed.data.provider !== undefined) updateFields.provider = parsed.data.provider;
    if (parsed.data.meterNumber !== undefined) updateFields.meterNumber = parsed.data.meterNumber;
    if (parsed.data.language !== undefined) updateFields.language = parsed.data.language;
    if (parsed.data.appliances !== undefined) {
      // Deduplicate appliances cleanly
      updateFields.appliances = Array.from(new Set(parsed.data.appliances));
    }

    const updatedUser = await User.findByIdAndUpdate(
      session.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).lean();

    if (!updatedUser) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    return NextResponse.json({
      settings: {
        id: updatedUser._id.toString(),
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role || 'user',
        provider: updatedUser.provider || 'LESCO',
        city: updatedUser.city || 'Lahore',
        meterNumber: updatedUser.meterNumber || '',
        language: updatedUser.language || 'en',
        appliances: updatedUser.appliances || [],
      },
    });
  } catch (error) {
    console.error('[PATCH /api/settings]', error);
    return NextResponse.json({ error: 'Unable to save settings.' }, { status: 500 });
  }
}
