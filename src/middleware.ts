import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { Role } from '@prisma/client';

const protectedPaths = [
  { path: '/attendance', roles: [Role.TEACHER] },
  { path: '/meals', roles: [Role.TEACHER, Role.PARENT] },
  { path: '/leaves', roles: [Role.TEACHER, Role.PARENT] },
];

export async function middleware(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  const { pathname } = request.nextUrl;

  if (pathname === '/login') {
    if (token) {
      const url = new URL('/', request.url);
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  const protectedRoute = protectedPaths.find((p) => pathname.startsWith(p.path));
  
  if (protectedRoute) {
    if (!token) {
      const url = new URL('/login', request.url);
      url.searchParams.set('callbackUrl', encodeURI(request.url));
      return NextResponse.redirect(url);
    }

    if (!protectedRoute.roles.includes(token.role)) {
      const url = new URL('/403', request.url);
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/attendance/:path*',
    '/meals/:path*',
    '/leaves/:path*',
    '/login',
  ],
};
