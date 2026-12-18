import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import User from '@/models/User';
import {
  OAUTH_STATE_COOKIE_NAME,
  signSessionToken,
  buildSessionCookie,
  resolveUserRole,
} from '@/lib/auth';

export const dynamic = 'force-dynamic';

function getAppBaseUrl(request) {
  const configured = (process.env.NEXT_PUBLIC_APP_URL || '').trim().replace(/\/+$/, '');
  if (configured) return configured;
  return request.nextUrl.origin.replace(/\/+$/, '');
}

function redirectWithError(appUrl, code) {
  const loginUrl = new URL('/login', appUrl);
  loginUrl.searchParams.set('error', code);
  const res = NextResponse.redirect(loginUrl);
  res.cookies.set({
    name: OAUTH_STATE_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
  return res;
}

export async function GET(request) {
  const appUrl = getAppBaseUrl(request);

  try {
    const { searchParams } = request.nextUrl;
    const oauthError = searchParams.get('error');
    const code = searchParams.get('code');
    const returnedState = searchParams.get('state');
    const storedState = request.cookies.get(OAUTH_STATE_COOKIE_NAME)?.value;

    if (oauthError) {
      return redirectWithError(appUrl, 'google_cancelled');
    }

    if (!code || !returnedState || !storedState || returnedState !== storedState) {
      return redirectWithError(appUrl, 'google_state_mismatch');
    }

    const clientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
    const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || '').trim();
    if (!clientId || !clientSecret) {
      return redirectWithError(appUrl, 'google_not_configured');
    }

    const redirectUri = `${appUrl}/api/auth/google/callback`;

    // 1. Exchange authorization code for tokens
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenRes.ok) {
      console.error('[GET /api/auth/google/callback] Token exchange failed:', tokenRes.status);
      return redirectWithError(appUrl, 'google_token_failed');
    }

    const tokenData = await tokenRes.json();
    if (!tokenData?.access_token) {
      return redirectWithError(appUrl, 'google_token_failed');
    }

    // 2. Fetch verified Google OpenID user profile (email, name, sub)
    const userInfoRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!userInfoRes.ok) {
      console.error('[GET /api/auth/google/callback] Userinfo failed:', userInfoRes.status);
      return redirectWithError(appUrl, 'google_profile_failed');
    }

    const profile = await userInfoRes.json();
    const googleSub = String(profile?.sub || '').trim();
    const email = String(profile?.email || '').trim().toLowerCase();
    const displayName = String(profile?.name || email.split('@')[0] || 'BillSense User')
      .trim()
      .slice(0, 80);

    if (!googleSub || !email) {
      return redirectWithError(appUrl, 'google_profile_failed');
    }

    // 3. Find or create MongoDB user
    await connectDB();

    let user = await User.findOne({ $or: [{ googleId: googleSub }, { email }] });

    if (user) {
      let modified = false;
      if (!user.googleId) {
        user.googleId = googleSub;
        modified = true;
      }
      const effectiveRole = resolveUserRole(user.email, user.role);
      if (user.role !== effectiveRole) {
        user.role = effectiveRole;
        modified = true;
      }
      if (modified) {
        await user.save();
      }
    } else {
      const role = resolveUserRole(email, 'user');
      user = await User.create({
        name: displayName,
        email,
        googleId: googleSub,
        role,
      });
    }

    // 4. Sign exact same HTTP-only JWT cookie used by normal login
    const token = await signSessionToken({
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const destination = user.role === 'admin' ? '/admin' : '/dashboard';
    const response = NextResponse.redirect(new URL(destination, appUrl));
    response.cookies.set(buildSessionCookie(token));
    response.cookies.set({
      name: OAUTH_STATE_COOKIE_NAME,
      value: '',
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 0,
    });

    return response;
  } catch (error) {
    console.error('[GET /api/auth/google/callback]', error);
    return redirectWithError(appUrl, 'google_auth_failed');
  }
}
