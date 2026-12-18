import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { loginSchema } from '@/lib/validators';
import {
  verifyPassword,
  signSessionToken,
  buildSessionCookie,
  resolveUserRole,
} from '@/lib/auth';

export async function POST(request) {
  try {
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || 'Please enter a valid email and password.';
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    await connectDB();

    const { email, password } = parsed.data;
    const user = await User.findOne({ email }).select('+passwordHash');

    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    if (!user.passwordHash) {
      return NextResponse.json(
        {
          error:
            'This account was created with Google Sign-In. Please use "Continue with Google" to sign in.',
        },
        { status: 401 }
      );
    }

    const isMatch = await verifyPassword(password, user.passwordHash);
    if (!isMatch) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    // Auto-promote to admin if email matches ADMIN_EMAIL
    const effectiveRole = resolveUserRole(user.email, user.role);
    if (user.role !== effectiveRole) {
      user.role = effectiveRole;
      await user.save();
    }

    const token = await signSessionToken({
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: effectiveRole,
    });

    const response = NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: effectiveRole,
        provider: user.provider,
        city: user.city,
        meterNumber: user.meterNumber,
        language: user.language,
        appliances: user.appliances,
      },
    });

    response.cookies.set(buildSessionCookie(token));
    return response;
  } catch (error) {
    console.error('[POST /api/auth/login]', error);
    return NextResponse.json(
      { error: 'Unable to log in right now. Please try again.' },
      { status: 500 }
    );
  }
}
