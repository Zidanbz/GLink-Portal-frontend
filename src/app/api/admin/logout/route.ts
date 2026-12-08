import { NextResponse } from 'next/server';
import { ADMIN_COOKIE, sameOrigin } from '@/lib/admin-access';

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ message: 'Permintaan tidak diizinkan.' }, { status: 403 });
  const response = NextResponse.json({ success: true }, { headers: { 'Cache-Control': 'no-store' } });
  response.cookies.set(ADMIN_COOKIE, '', { httpOnly: true, secure: new URL(request.url).protocol === 'https:' || !!process.env.VERCEL, sameSite: 'lax', path: '/', maxAge: 0 });
  return response;
}
