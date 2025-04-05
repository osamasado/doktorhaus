import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma/prisma';
import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
    // Retrieve the token from the Authorization header
    const authHeader = request.headers.get('Authorization'); // Get Authorization header
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return NextResponse.json({ error: 'Unauthorized: Missing or malformed token' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1]; // Extract token from "Bearer <token>"
    if (!token) {
        return NextResponse.json({ error: 'Unauthorized: Token not found' }, { status: 401 });
    }

    try {
        // Validate token in the database
        const session = await prisma.session.findUnique({
            where: { token },
            include: { user: true }
        });

        // Check if session exists and is not expired
        if (!session || session.expiresAt < new Date()) {
            return NextResponse.json({ error: 'Unauthorized: Token expired or invalid' }, { status: 401 });
        }

        // Token is valid
        return NextResponse.json({ success: true, userId: session.userId, userRole: session.user.role, message: 'Token is valid' });
    } catch (error) {
        console.error('Error validating token:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
