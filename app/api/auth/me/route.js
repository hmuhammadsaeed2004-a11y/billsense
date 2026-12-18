import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import {
  getSessionUser,
  resolveUserRole,
  signSessionToken,
  buildSessionCookie,
} from '@/lib/auth';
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
    const user = await User.findById(session.id);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 401 });
    }

    // Keep role in sync if ADMIN_EMAIL matches
    const effectiveRole = resolveUserRole(user.email, user.role);
    if (user.role !== effectiveRole) {
      user.role = effectiveRole;
      await user.save();
    }

    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);
    const analysesToday = await Bill.countDocuments({
      userId: user._id,
      createdAt: { $gte: startOfDay },
    });

    const response = NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: effectiveRole,
        provider: user.provider,
        city: user.city,
        meterNumber: user.meterNumber || '',
        language: user.language || 'en',
        appliances: user.appliances || [],
        hasGoogleLinked: Boolean(user.googleId),
      },
      quota: {
        usedToday: analysesToday,
        dailyLimit: DAILY_ANALYSIS_LIMIT,
        remainingToday: Math.max(0, DAILY_ANALYSIS_LIMIT - analysesToday),
      },
    });

    // Refresh cookie if JWT role drifted from MongoDB role
    if (session.role !== effectiveRole) {
      const freshToken = await signSessionToken({
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: effectiveRole,
      });
      response.cookies.set(buildSessionCookie(freshToken));
    }

    return response;
  } catch (error) {
    console.error('[GET /api/auth/me]', error);
    return NextResponse.json({ error: 'Failed to load profile.' }, { status: 500 });
  }
}
