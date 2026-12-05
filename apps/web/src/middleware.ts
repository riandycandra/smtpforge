import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const token = request.cookies.get('admin_token')?.value;
  const pathname = request.nextUrl.pathname;

  if (pathname === '/docs') {
    return NextResponse.redirect(new URL('/docs/', request.url), { status: 307 });
  }
  if (pathname.startsWith('/docs/')) {
    return NextResponse.next();
  }

  const isDashboard = pathname.startsWith('/dashboard');
  const isChangePassword = pathname === '/change-password';
  const isLogin = pathname === '/login';

  // Normalize trailing slash for matched pages if present (since skipTrailingSlashRedirect is enabled)
  if (pathname.endsWith('/') && pathname !== '/') {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = pathname.slice(0, -1);
    return NextResponse.redirect(redirectUrl, { status: 308 });
  }

  // Authenticated users should not see the login screen again.
  if (isLogin && token) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // Protect dashboard — require token
  if (isDashboard && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Protect change-password — require token
  if (isChangePassword && !token) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/docs', '/login', '/dashboard/:path*', '/change-password'],
};
