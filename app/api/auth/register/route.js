import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import { registerSchema } from '@/lib/validators';
import {
  hashPassword,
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

    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || 'Please check your input fields.';
      return NextResponse.json(
        { error: firstIssue, fieldErrors: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    await connectDB();

    const { name, email, password, provider, city } = parsed.data;
    const existing = await User.findOne({ email }).lean();
    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists. Please log in instead.' },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const role = resolveUserRole(email, 'user');

    const user = await User.create({
      name,
      email,
      passwordHash,
      role,
      provider,
      city,
    });

    const token = await signSessionToken({
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const response = NextResponse.json(
      {
        user: {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          provider: user.provider,
          city: user.city,
          meterNumber: user.meterNumber,
          language: user.language,
          appliances: user.appliances,
        },
      },
      { status: 201 }
    );

    response.cookies.set(buildSessionCookie(token));
    return response;
  } catch (error) {
    console.error('[POST /api/auth/register]', error);
    return NextResponse.json(
      { error: 'Unable to create your account right now. Please try again.' },
      { status: 500 }
    );
  }
}
