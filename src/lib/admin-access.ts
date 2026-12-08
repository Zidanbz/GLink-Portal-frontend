export const ADMIN_COOKIE = 'glink_admin_session';
export const SESSION_SECONDS = 8 * 60 * 60;

export function adminSession(request: Request): string {
  return (request.headers.get('cookie') || '').split(';').map(part => part.trim())
    .find(part => part.startsWith(`${ADMIN_COOKIE}=`))?.slice(ADMIN_COOKIE.length + 1) || '';
}

// Called only on the server. Firebase credentials and cookies never enter client code.
export async function adminBackend(path: string, init: RequestInit = {}): Promise<Response> {
  const secret = process.env.BACKEND_API_SECRET;
  if (!process.env.BACKEND_URL || !secret || secret.length < 32) throw new Error('Backend belum dikonfigurasi.');
  const target = new URL(process.env.BACKEND_URL);
  if (!['http:', 'https:'].includes(target.protocol) || (process.env.VERCEL && target.protocol !== 'https:')) throw new Error('URL backend tidak valid.');
  target.pathname = target.pathname.replace(/\/$/, '') + path;
  const headers = new Headers(init.headers);
  headers.set('x-glink-secret', secret);
  return fetch(target, { ...init, headers, cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(15_000) });
}

export async function hasAdminSession(request: Request): Promise<boolean> {
  const token = adminSession(request);
  if (!token || token.length > 8192) return false;
  try {
    return (await adminBackend('/api/admin/session', { headers: { authorization: `Bearer ${token}` } })).ok;
  } catch { return false; }
}

export async function checkAdminAccess(request: Request): Promise<Response | null> {
  if (!await hasAdminSession(request)) return Response.json({ success: false, message: 'Sesi berakhir. Silakan masuk kembali.' }, { status: 401, headers: { 'Cache-Control': 'no-store' } });
  return null;
}

export function sameOrigin(request: Request): boolean {
  try {
    const origin = request.headers.get('origin');
    return !!origin && new URL(origin).host === (request.headers.get('host') || new URL(request.url).host);
  } catch { return false; }
}
