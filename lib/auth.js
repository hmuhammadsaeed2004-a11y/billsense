import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

export const SESSION_COOKIE_NAME = 'billsense_session';
export const OAUTH_STATE_COOKIE_NAME = 'billsense_oauth_state';
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getSecretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('AUTH_SECRET environment variable must be set (at least 16 characters).');
  }
  return new TextEncoder().encode(secret);
}

/**
 * Checks whether an email matches the configured ADMIN_EMAIL (case-insensitive).
 */
export function isAdminEmail(email) {
  const adminEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  if (!adminEmail || !email) return false;
  return String(email).trim().toLowerCase() === adminEmail;
}

/**
 * Resolves the effective user role, automatically promoting ADMIN_EMAIL accounts.
 */
export function resolveUserRole(email, currentRole = 'user') {
  if (isAdminEmail(email)) return 'admin';
  return currentRole === 'admin' ? 'admin' : 'user';
}

export async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, 12);
}

export async function verifyPassword(plainPassword, passwordHash) {
  if (!passwordHash) return false;
  return bcrypt.compare(plainPassword, passwordHash);
}

export async function signSessionToken(payload) {
  const secretKey = getSecretKey();
  const role = payload.role === 'admin' ? 'admin' : 'user';
  return new SignJWT({
    sub: String(payload.id),
    email: payload.email,
    name: payload.name,
    role,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION_SECONDS}s`)
    .sign(secretKey);
}

export async function verifySessionToken(token) {
  if (!token) return null;
  try {
    const secretKey = getSecretKey();
    const { payload } = await jwtVerify(token, secretKey);
    if (!payload?.sub) return null;
    return {
      id: String(payload.sub),
      email: String(payload.email || ''),
      name: String(payload.name || ''),
      role: payload.role === 'admin' ? 'admin' : 'user',
    };
  } catch {
    return null;
  }
}

export function buildSessionCookie(token) {
  return {
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_DURATION_SECONDS,
  };
}

export function buildClearedSessionCookie() {
  return {
    name: SESSION_COOKIE_NAME,
    value: '',
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  };
}

/**
 * Reads and verifies the logged-in user session from HTTP-only cookies.
 * Returns { id, email, name, role } or null.
 */
export async function getSessionUser() {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}
