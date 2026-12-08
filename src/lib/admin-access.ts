import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const ADMIN_COOKIE = 'glink_admin_session';
export const SESSION_SECONDS = 8 * 60 * 60;

function equal(actual: string, expected: string): boolean {
  return timingSafeEqual(createHash('sha256').update(actual).digest(), createHash('sha256').update(expected).digest());
}

export function adminConfigured(): boolean {
  return !!process.env.ADMIN_USERNAME && (process.env.ADMIN_PASSWORD?.length || 0) >= 8 && (process.env.ADMIN_SESSION_SECRET?.length || 0) >= 32;
}

function signingKey() {
  // Changing either credential also expires existing sessions.
  return createHmac('sha256', process.env.ADMIN_SESSION_SECRET || '')
    .update(JSON.stringify([process.env.ADMIN_USERNAME, process.env.ADMIN_PASSWORD])).digest();
}

export function verifyAdminCredentials(username: unknown, password: unknown): boolean {
  if (!adminConfigured() || typeof username !== 'string' || typeof password !== 'string') return false;
  const userMatches = equal(username.trim(), process.env.ADMIN_USERNAME!);
  const passwordMatches = equal(password, process.env.ADMIN_PASSWORD!);
  return userMatches && passwordMatches;
}

export function createAdminSession(now = Date.now()): string {
  if (!adminConfigured()) throw new Error('Akun admin belum dikonfigurasi.');
  const payload = Buffer.from(JSON.stringify({ exp: Math.floor(now / 1000) + SESSION_SECONDS, nonce: randomBytes(24).toString('hex') })).toString('base64url');
  return `${payload}.${createHmac('sha256', signingKey()).update(payload).digest('base64url')}`;
}

export function hasAdminSession(request: Request, now = Date.now()): boolean {
  if (!adminConfigured()) return false;
  const token = (request.headers.get('cookie') || '').split(';').map(part => part.trim()).find(part => part.startsWith(`${ADMIN_COOKIE}=`))?.slice(ADMIN_COOKIE.length + 1);
  if (!token || token.length > 512) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, signature] = parts;
  const expected = createHmac('sha256', signingKey()).update(payload).digest('base64url');
  if (!equal(signature, expected)) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return Number.isInteger(data.exp) && data.exp > Math.floor(now / 1000) && data.exp <= Math.floor(now / 1000) + SESSION_SECONDS && typeof data.nonce === 'string';
  } catch { return false; }
}

export function checkAdminAccess(request: Request): Response | null {
  if (!adminConfigured()) return Response.json({ success: false, message: 'Akses admin belum dikonfigurasi pada server.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } });
  if (!hasAdminSession(request)) return Response.json({ success: false, message: 'Sesi berakhir. Silakan masuk kembali.' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  return null;
}

export function sameOrigin(request: Request): boolean {
  try {
    const origin = request.headers.get('origin');
    return !!origin && new URL(origin).host === (request.headers.get('host') || new URL(request.url).host);
  } catch { return false; }
}
