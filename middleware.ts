import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
// ↑ jose is a JWT library that works in Next.js middleware
// jsonwebtoken doesn't work in middleware — it needs Node.js APIs
// jose works in the Edge Runtime which middleware uses

// routes that require login
const protectedRoutes = ['/dashboard'];
// ↑ add any new protected pages here later

// routes only non-logged-in users should see
const authRoutes = ['/'];
// ↑ logged in users visiting login page get redirected to dashboard

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // ↑ the current URL path — e.g. '/dashboard' or '/'

  // get token from localStorage is not possible in middleware
  // middleware runs on server — no access to browser localStorage
  // solution: we move token to a cookie
  const token = request.cookies.get('token')?.value;
  //                              ↑ read cookie named 'token'

  const isProtectedRoute = protectedRoutes.includes(pathname);
  const isAuthRoute      = authRoutes.includes(pathname);

  // Case 1 — trying to access protected page without token
  if (isProtectedRoute && !token) {
    return NextResponse.redirect(new URL('/', request.url));
    // ↑ server redirects before sending any page content
  }

  // Case 2 — already logged in, trying to visit login page
  if (isAuthRoute && token) {
    try {
      // verify token is valid before redirecting
      await jwtVerify(
        token,
        new TextEncoder().encode(process.env.JWT_SECRET!)
      );
      return NextResponse.redirect(new URL('/dashboard', request.url));
      // ↑ already logged in — send to dashboard
    } catch {
      // token is invalid or expired — let them see login page
      // also clear the bad cookie
      const response = NextResponse.next();
      response.cookies.delete('token');
      return response;
    }
  }

  // Case 3 — everything is fine, proceed normally
  return NextResponse.next();
}

// tells Next.js which routes this middleware applies to
export const config = {
  matcher: ['/', '/dashboard']
  // ↑ only run middleware on these paths
  //   not on /api routes, _next/static, favicon etc
};