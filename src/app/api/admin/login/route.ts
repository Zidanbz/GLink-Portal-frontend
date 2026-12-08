import { NextResponse } from 'next/server';
import { ADMIN_COOKIE, SESSION_SECONDS, adminBackend, sameOrigin } from '@/lib/admin-access';

// Per-instance backstop; production can also enforce limits at the ingress.
let attempts = 0;
let windowEnds = 0;
export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ message: 'Permintaan tidak diizinkan.' }, { status: 403 });
  if (!process.env.FIREBASE_WEB_API_KEY) return NextResponse.json({ message: 'Akun admin belum dikonfigurasi. Hubungi pengelola aplikasi.' }, { status: 503 });
  const now = Date.now();
  if (now > windowEnds) { attempts = 0; windowEnds = now + 60_000; }
  if (attempts >= 5) return NextResponse.json({ message: 'Terlalu banyak percobaan. Coba lagi dalam satu menit.' }, { status: 429, headers: { 'Retry-After': String(Math.max(1, Math.ceil((windowEnds - now) / 1000))) } });
  if (Number(request.headers.get('content-length')) > 4096) return NextResponse.json({ message: 'Data login terlalu besar.' }, { status: 413 });
  let data;
  try {
    const body = await request.text();
    if (Buffer.byteLength(body) > 4096) return NextResponse.json({ message: 'Data login terlalu besar.' }, { status: 413 });
    data = JSON.parse(body);
  } catch { return NextResponse.json({ message: 'Data login tidak valid.' }, { status: 400 }); }
  if (typeof data?.email !== 'string' || data.email.length > 254 || typeof data.password !== 'string' || !data.password || data.password.length > 1024) return NextResponse.json({ message: 'Email atau kata sandi tidak valid.' }, { status: 400 });
  attempts++;
  try {
    const login = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(process.env.FIREBASE_WEB_API_KEY!)}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: data.email.trim(), password: data.password, returnSecureToken: true }),
      cache: 'no-store', signal: AbortSignal.timeout(15_000),
    });
    if (!login.ok) return NextResponse.json({ message: 'Login gagal. Periksa akun Firebase dan kata sandi.' }, { status: login.status === 429 ? 429 : 401 });
    const { idToken } = await login.json();
    const sessionResponse = await adminBackend('/api/admin/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ idToken }) });
    if (!sessionResponse.ok) return NextResponse.json({ message: 'Akun tidak memiliki akses admin atau sesi tidak valid.' }, { status: sessionResponse.status === 403 ? 403 : 401 });
    const { session } = await sessionResponse.json();
    if (typeof session !== 'string' || !session || session.length > 3800) throw new Error('Invalid session');
    attempts = 0;
    const response = NextResponse.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
    response.cookies.set(ADMIN_COOKIE, session, { httpOnly: true, secure: new URL(request.url).protocol === 'https:' || !!process.env.VERCEL, sameSite: 'lax', path: '/', maxAge: SESSION_SECONDS });
    return response;
  } catch { return NextResponse.json({ message: 'Layanan login belum dapat dihubungi.' }, { status: 502 }); }
}
