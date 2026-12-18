import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getSessionUser } from '@/lib/auth';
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
      return NextResponse.json({ error: 'User not found' }, { status: 401 });
    }

    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);
    const analysesToday = await Bill.countDocuments({
      userId: user._id,
      createdAt: { $gte: startOfDay },
    });

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        provider: user.provider,
        city: user.city,
        meterNumber: user.meterNumber || '',
        language: user.language || 'en',
        appliances: user.appliances || [],
      },
      quota: {
        usedToday: analysesToday,
        dailyLimit: DAILY_ANALYSIS_LIMIT,
        remainingToday: Math.max(0, DAILY_ANALYSIS_LIMIT - analysesToday),
      },
    });
  } catch (error) {
    console.error('[GET /api/auth/me]', error);
    return NextResponse.json({ error: 'Failed to load profile.' }, { status: 500 });
  }
}
