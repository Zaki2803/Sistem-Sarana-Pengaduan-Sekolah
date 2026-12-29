import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  if (!pathname.startsWith('/user') && !pathname.startsWith('/admin')) return NextResponse.next();
  const token = request.cookies.get('token')?.value;
  if (!token) return NextResponse.redirect(new URL('/login', request.url));
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'change-this-to-a-random-string-of-at-least-32-characters');
    const { payload } = await jwtVerify(token, secret);
    if (pathname.startsWith('/admin') && payload.role !== 'admin') return NextResponse.redirect(new URL('/user/dashboard', request.url));
    if (pathname.startsWith('/user') && payload.role !== 'user') return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    return NextResponse.next();
  } catch { return NextResponse.redirect(new URL('/login', request.url)); }
}

export const config = { matcher: ['/user/:path*', '/admin/:path*'] };
