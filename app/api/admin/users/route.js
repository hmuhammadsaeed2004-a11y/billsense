import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { getSessionUser, resolveUserRole, isAdminEmail } from '@/lib/auth';
import { adminUserRoleUpdateSchema, adminUserDeleteSchema } from '@/lib/validators';
import User from '@/models/User';
import Bill from '@/models/Bill';

export const dynamic = 'force-dynamic';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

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

export async function GET(request) {
  try {
    const auth = await verifyAdminSession();
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);
    const q = (searchParams.get('q') || '').trim();
    const roleFilter = (searchParams.get('role') || '').trim();

    const filter = {};
    if (roleFilter === 'admin' || roleFilter === 'user') {
      filter.role = roleFilter;
    }
    if (q) {
      const regex = new RegExp(escapeRegex(q), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { provider: regex }, { city: regex }];
    }

    const [users, billCounts] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).lean(),
      Bill.aggregate([{ $group: { _id: '$userId', count: { $sum: 1 } } }]),
    ]);

    const billCountMap = new Map(
      billCounts.map((item) => [item._id?.toString(), Number(item.count) || 0])
    );

    return NextResponse.json({
      users: users.map((u) => ({
        id: u._id.toString(),
        name: u.name,
        email: u.email,
        role: resolveUserRole(u.email, u.role),
        provider: u.provider || 'LESCO',
        city: u.city || '',
        language: u.language || 'en',
        authMethod: u.googleId ? 'Google' : 'Email',
        billsCount: billCountMap.get(u._id.toString()) || 0,
        createdAt: u.createdAt,
        isPrimaryAdmin: isAdminEmail(u.email),
      })),
    });
  } catch (error) {
    console.error('[GET /api/admin/users]', error);
    return NextResponse.json({ error: 'Unable to load users list.' }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const auth = await verifyAdminSession();
    if (auth.error) return auth.error;

    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }

    const parsed = adminUserRoleUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid role update request.' },
        { status: 400 }
      );
    }

    const { userId, role } = parsed.data;
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json({ error: 'Invalid user ID.' }, { status: 400 });
    }

    if (userId === auth.admin.id && role !== 'admin') {
      return NextResponse.json(
        { error: 'You cannot demote your own admin account.' },
        { status: 400 }
      );
    }

    const targetUser = await User.findById(userId);
    if (!targetUser) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    if (isAdminEmail(targetUser.email) && role !== 'admin') {
      return NextResponse.json(
        { error: 'The configured primary ADMIN_EMAIL account cannot be demoted.' },
        { status: 400 }
      );
    }

    targetUser.role = role;
    await targetUser.save();

    return NextResponse.json({
      user: {
        id: targetUser._id.toString(),
        name: targetUser.name,
        email: targetUser.email,
        role: targetUser.role,
      },
    });
  } catch (error) {
    console.error('[PATCH /api/admin/users]', error);
    return NextResponse.json({ error: 'Unable to update user role.' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const auth = await verifyAdminSession();
    if (auth.error) return auth.error;

    const { searchParams } = new URL(request.url);
    let userId = (searchParams.get('userId') || '').trim();

    if (!userId) {
      try {
        const body = await request.json();
        const parsed = adminUserDeleteSchema.safeParse(body);
        if (parsed.success) {
          userId = parsed.data.userId;
        }
      } catch {
        // Handled below
      }
    }

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json({ error: 'A valid userId is required.' }, { status: 400 });
    }

    if (userId === auth.admin.id) {
      return NextResponse.json(
        { error: 'You cannot delete your own admin account.' },
        { status: 400 }
      );
    }

    const targetUser = await User.findById(userId).lean();
    if (!targetUser) {
      return NextResponse.json({ error: 'User not found.' }, { status: 404 });
    }

    if (isAdminEmail(targetUser.email)) {
      return NextResponse.json(
        { error: 'The configured primary ADMIN_EMAIL account cannot be deleted.' },
        { status: 400 }
      );
    }

    await Promise.all([
      Bill.deleteMany({ userId }),
      User.deleteOne({ _id: userId }),
    ]);

    return NextResponse.json({ success: true, deletedUserId: userId });
  } catch (error) {
    console.error('[DELETE /api/admin/users]', error);
    return NextResponse.json({ error: 'Unable to delete user.' }, { status: 500 });
  }
}
