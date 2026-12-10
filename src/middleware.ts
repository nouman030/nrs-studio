import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Dashboard routes require a signed-in user. Sign-in / sign-up / unauthorized
// pages have to stay reachable for signed-out visitors.
const isProtectedRoute = createRouteMatcher(['/agency(.*)', '/subaccount(.*)']);
const isAuthRoute = createRouteMatcher([
  '/agency/sign-in(.*)',
  '/agency/sign-up(.*)',
  '/agency/unauthorized',
]);

export default clerkMiddleware(async (auth, req: NextRequest) => {
  const url = req.nextUrl;
  const searchParams = url.searchParams.toString();
  const pathWithSearchParams = `${url.pathname}${
    searchParams.length > 0 ? `?${searchParams}` : ''
  }`;

  // Resolve custom funnel subdomains (e.g. client.example.com) safely. Only
  // strip a domain when NEXT_PUBLIC_DOMAIN is configured and the host actually
  // ends with it, so localhost and preview hosts are never rewritten.
  const rootDomain = process.env.NEXT_PUBLIC_DOMAIN?.trim().toLowerCase();
  const hostname = (req.headers.get('host') || '').split(':')[0].toLowerCase();
  const isRootHost =
    !!rootDomain &&
    (hostname === rootDomain || hostname === `www.${rootDomain}`);
  const customSubDomain =
    rootDomain && !isRootHost && hostname.endsWith(`.${rootDomain}`)
      ? hostname.slice(0, -(rootDomain.length + 1))
      : null;

  if (customSubDomain) {
    return NextResponse.rewrite(
      new URL(`/${customSubDomain}${pathWithSearchParams}`, req.url)
    );
  }

  if (url.pathname === '/sign-in') {
    return NextResponse.redirect(new URL(`/agency/sign-in`, req.url));
  }
  if (url.pathname === '/sign-up') {
    return NextResponse.redirect(new URL(`/agency/sign-up`, req.url));
  }

  if (url.pathname === '/' || (url.pathname === '/site' && isRootHost)) {
    return NextResponse.rewrite(new URL('/site', req.url));
  }

  if (isProtectedRoute(req) && !isAuthRoute(req)) {
    const { userId, redirectToSignIn } = await auth();
    if (!userId) {
      const isServerAction =
        Boolean(req.headers.get('next-action')) ||
        (req.method === 'POST' && Boolean(req.headers.get('next-router-state-tree')));
      if (isServerAction) {
        return new NextResponse('Unauthorized', { status: 401 });
      }
      return redirectToSignIn({ returnBackUrl: req.url });
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ['/((?!.+\\.[\\w]+$|_next).*)', '/', '/(api|trpc)(.*)'],
};
