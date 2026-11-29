import crypto from 'crypto';
import { db } from './db';

/**
 * Hash password or PIN using scrypt with random per-user salt.
 * Resistant to dictionary and GPU rainbow table attacks.
 */
export function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { hash, salt: actualSalt };
}

/**
 * Constant-time comparison to prevent timing attacks when checking passwords/PINs.
 */
export function verifyPassword(password: string, storedHash?: string | null, salt?: string | null): boolean {
  if (!password || !storedHash || !salt) return false;
  try {
    const hash = crypto.scryptSync(password, salt, 64).toString('hex');
    const hashBuf = Buffer.from(hash, 'hex');
    const storedBuf = Buffer.from(storedHash, 'hex');
    if (hashBuf.length !== storedBuf.length) return false;
    return crypto.timingSafeEqual(hashBuf, storedBuf);
  } catch (err) {
    return false;
  }
}

/**
 * Create a cryptographically secure 256-bit session token with 30-day expiry.
 */
export function createSession(userId: number, deviceInfo?: string): string {
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
  db.prepare(`
    INSERT INTO sessions (token, user_id, device_info, expires_at)
    VALUES (?, ?, ?, ?)
  `).run(token, userId, deviceInfo || 'web-app', expiresAt);
  return token;
}

/**
 * Validate session token against database and expiration date.
 */
export function validateSession(token: string): { userId: number } | null {
  if (!token || typeof token !== 'string') return null;
  const session = db.prepare(`
    SELECT user_id, expires_at FROM sessions WHERE token = ?
  `).get(token) as { user_id: number; expires_at: string } | undefined;

  if (!session) return null;

  if (new Date(session.expires_at).getTime() < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return null;
  }

  return { userId: session.user_id };
}

/**
 * Invalidate a session token on logout.
 */
export function deleteSession(token: string): void {
  if (!token) return;
  db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
}
