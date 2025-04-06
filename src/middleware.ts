import { NextResponse, NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
    const url = request.nextUrl.clone();
    const token = request.cookies.get('authToken')?.value;
    const userRole = request.cookies.get('userRole')?.value;
    const siteUrl = process.env.SITE_URL || 'http://localhost:3000';

    // Redirect to login if no token for admin paths
    if ((!token || !userRole) && url.pathname.startsWith('/admin')) {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    if (!token) {
        return NextResponse.next();
    }

    try {
        // Validate token
        const validateRes = await fetch(`${siteUrl}/api/auth/validate`, {
            method: 'GET',
            headers: { Authorization: `Bearer ${token}` },
        });

        if (!validateRes.ok) {
            return NextResponse.redirect(new URL('/login', request.url));
        }

        const { userId, userRole } = await validateRes.json();
        const response = NextResponse.next();

        if (userId) {
            response.headers.set("x-user-id", userId);
        }

        // Redirect based on role for admin paths
        if (url.pathname.startsWith('/admin')) {
            if (userRole !== 'admin' && userRole !== 'super-admin') {
                return NextResponse.redirect(new URL('/', request.url));
            }
        }

        return response;

    } catch (error) {
        console.error('Middleware error:', error);
        return NextResponse.redirect(new URL('/login', request.url));
    }
}

export const config = {
    matcher: ["/admin/:path*", "/api/products/:path*"],
};