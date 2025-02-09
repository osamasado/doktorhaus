import { NextResponse, NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
    const url = request.nextUrl.clone();
    const token = request.cookies.get('authToken')?.value; // Get the token from cookies
    // console.log(url);
    // If token is missing and the user is accessing admin pages, redirect to login
    if (!token && url.pathname.startsWith('/admin')) {
        url.pathname = '/login';
        return NextResponse.redirect(url);
    }

    let userId: string | null = null;

    // Validate token if it exists
    if (token) {
        // console.log(token);
        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
        const validateRes = await fetch(`${siteUrl}/api/auth/validate`, {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${token}`, // Pass the token for validation
            },
        });

        if (validateRes.ok) {
            const validateData = await validateRes.json();
            userId = validateData.userId; // Extract userId from response
        } else {
            url.pathname = "/login";
            return NextResponse.redirect(url);
        }
    }

    const response = NextResponse.next();
    if (userId) {
        response.headers.set("x-user-id", userId);
    }

    return response;
}

// Apply middleware only to admin routes
export const config = {
    matcher: ["/admin/:path*", "/api/products/:path*"], // Use matcher to apply only to admin routes
};
