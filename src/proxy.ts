import { NextResponse, type NextRequest } from 'next/server';
import { hasAdminSession } from './lib/admin-access';

export async function proxy(request: NextRequest) {
  const login = request.nextUrl.pathname.replace(/\/$/, '') === '/admin/login';
  const authenticated = await hasAdminSession(request);
  const response = login
    ? authenticated ? NextResponse.redirect(new URL('/admin', request.url)) : NextResponse.next()
    : authenticated ? NextResponse.next() : NextResponse.redirect(new URL('/admin/login', request.url));
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}
export const config = { matcher: ['/admin/:path*'] };
