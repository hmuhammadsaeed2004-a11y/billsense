import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getSessionUser, resolveUserRole } from '@/lib/auth';
import User from '@/models/User';
import Bill from '@/models/Bill';

export const dynamic = 'force-dynamic';

async function verifyAdminSession() {
  const session = await getSessionUser();
  if (!session) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  }

  await connectDB();
  const dbUser = await User.findById(session.id).select('role email name').lean();
  if (!dbUser) {
    return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  }

  const effectiveRole = resolveUserRole(dbUser.email, dbUser.role);
  if (effectiveRole !== 'admin') {
    return {
      error: NextResponse.json({ error: 'Forbidden: Admin access required.' }, { status: 403 }),
    };
  }

  return { admin: { id: dbUser._id.toString(), email: dbUser.email, name: dbUser.name } };
}

export async function GET() {
  try {
    const auth = await verifyAdminSession();
    if (auth.error) return auth.error;

    const [
      totalUsers,
      adminCount,
      googleUsersCount,
      totalBills,
      safeCount,
      nearLimitCount,
      crossedCount,
      recentBillsRaw,
    ] = await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ role: 'admin' }),
      User.countDocuments({ googleId: { $exists: true, $nin: [null, ''] } }),
      Bill.countDocuments({}),
      Bill.countDocuments({ slabStatus: 'Safe' }),
      Bill.countDocuments({ slabStatus: 'Near Limit' }),
      Bill.countDocuments({ slabStatus: 'Crossed' }),
      Bill.find({})
        .sort({ createdAt: -1 })
        .limit(15)
        .populate('userId', 'name email provider city')
        .lean(),
    ]);

    const protectedCount = safeCount + nearLimitCount;
    const unprotectedCount = crossedCount;

    const recentBills = recentBillsRaw.map((bill) => {
      const owner = bill.userId && typeof bill.userId === 'object' ? bill.userId : null;
      return {
        id: bill._id.toString(),
        billingMonth: bill.billingMonth,
        provider: bill.provider,
        unitsConsumed: bill.unitsConsumed,
        totalAmount: bill.totalAmount,
        slabStatus: bill.slabStatus,
        unitsRemainingBefore200: bill.unitsRemainingBefore200,
        aiModel: bill.aiModel,
        analysisLanguage: bill.analysisLanguage || 'en',
        inputType: bill.inputType || 'image',
        createdAt: bill.createdAt,
        user: owner
          ? {
              id: owner._id?.toString() || '',
              name: owner.name || 'Unknown User',
              email: owner.email || '',
            }
          : { id: '', name: 'Deleted User', email: '—' },
      };
    });

    return NextResponse.json({
      stats: {
        totalUsers,
        adminCount,
        googleUsersCount,
        totalBills,
        protectedCount,
        unprotectedCount,
        slabBreakdown: {
          Safe: safeCount,
          'Near Limit': nearLimitCount,
          Crossed: crossedCount,
        },
      },
      recentBills,
    });
  } catch (error) {
    console.error('[GET /api/admin/stats]', error);
    return NextResponse.json({ error: 'Unable to load admin statistics.' }, { status: 500 });
  }
}
