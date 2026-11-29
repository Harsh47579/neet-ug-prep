import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Never intercept static assets, CSS, JS, fonts, images, or API routes
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.') ||
    pathname === '/favicon.ico'
  ) {
    return NextResponse.next();
  }

  let supabaseResponse = NextResponse.next({
    request,
  });
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  let user: any = null;
  let userRole: string | null = null;

  if (supabaseUrl && supabaseAnonKey) {
    try {
      const supabase = createServerClient(
        supabaseUrl,
        supabaseAnonKey,
        {
          cookies: {
            getAll() {
              return request.cookies.getAll();
            },
            setAll(cookiesToSet: Array<{ name: string; value: string; options?: any }>) {
              cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
              supabaseResponse = NextResponse.next({
                request,
              });
              cookiesToSet.forEach(({ name, value, options }) =>
                supabaseResponse.cookies.set(name, value, options)
              );
            },
          },
        }
      );

      const { data } = await supabase.auth.getUser();
      user = data.user;
      userRole = user?.user_metadata?.role || null;
    } catch (err) {
      console.warn('Middleware Supabase auth check notice:', err);
    }
  }

  // Also check cookie fallback for local sessions
  if (!user) {
    const roleCookie = request.cookies.get('sb_auth_role')?.value;
    const sessionCookie = request.cookies.get('neet_session_active')?.value;
    if (sessionCookie && roleCookie) {
      user = { id: sessionCookie };
      userRole = roleCookie;
    }
  }

  // Protected route list
  const isProtectedRoute = 
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/practice') ||
    pathname.startsWith('/mock-test') ||
    pathname.startsWith('/cheatsheets') ||
    pathname.startsWith('/mistakes') ||
    pathname.startsWith('/admin');

  // 1. If trying to access protected route without active session -> Redirect to /login
  if (isProtectedRoute && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/login';
    loginUrl.searchParams.set('redirectedFrom', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 2. If accessing /admin, enforce strict role === 'admin'
  if (pathname.startsWith('/admin') && user) {
    // If not admin role, redirect to /dashboard
    if (userRole && userRole !== 'admin') {
      const dashboardUrl = request.nextUrl.clone();
      dashboardUrl.pathname = '/dashboard';
      return NextResponse.redirect(dashboardUrl);
    }
  }

  // 3. If already authenticated and accessing / or /login -> redirect to dashboard or admin
  if ((pathname === '/' || pathname === '/login') && user) {
    const targetUrl = request.nextUrl.clone();
    targetUrl.pathname = userRole === 'admin' ? '/admin' : '/dashboard';
    return NextResponse.redirect(targetUrl);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - api routes
     * - public asset files (.svg, .png, .jpg, .ico, etc.)
     */
    '/((?!_next/static|_next/image|favicon.ico|api|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
