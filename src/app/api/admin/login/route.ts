import { NextResponse } from 'next/server';
import { ADMIN_COOKIE, SESSION_SECONDS, adminConfigured, createAdminSession, sameOrigin, verifyAdminCredentials } from '@/lib/admin-access';

// Per-instance backstop; production can also enforce limits at the ingress.
let attempts = 0;
let windowEnds = 0;
export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ message: 'Permintaan tidak diizinkan.' }, { status: 403 });
  if (!adminConfigured()) return NextResponse.json({ message: 'Akun admin belum dikonfigurasi. Hubungi pengelola aplikasi.' }, { status: 503 });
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
  if (!verifyAdminCredentials(data?.email, data?.password)) {
    attempts++;
    return NextResponse.json({ message: 'Email atau kata sandi tidak sesuai.' }, { status: 401 });
  }
  attempts = 0;
  const response = NextResponse.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
  response.cookies.set(ADMIN_COOKIE, createAdminSession(), { httpOnly: true, secure: new URL(request.url).protocol === 'https:' || !!process.env.VERCEL, sameSite: 'lax', path: '/', maxAge: SESSION_SECONDS });
  return response;
}
