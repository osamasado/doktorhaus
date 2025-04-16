import { cookies } from 'next/headers';
import prisma from '@/lib/prisma/prisma';
import crypto from 'crypto';

export async function createOrUpdateSession(userId: number) {
    const cookieStore = await cookies();
    let token = cookieStore.get('authToken')?.value;
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 1 day

    const user = await prisma.user.findUnique({
        where: { id: userId },
    });

    if (token) {
        // Check if the token exists and is valid in the database
        const existingSession = await prisma.session.findUnique({
            where: {
                token,
                userId,
                expiresAt: { gt: new Date() } // Check if session is still valid
            },
        });

        if (existingSession && existingSession.expiresAt > new Date()) {
            // Update session expiration time
            await prisma.session.update({
                where: { token },
                data: { expiresAt },
            });

            // Update the cookie expiration
            cookieStore.set('authToken', token, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                // expires: expiresAt,
                sameSite: 'lax',
                path: '/',
            });

            cookieStore.set('userRole', user?.role ?? 'guest', {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                path: '/',
            });

            return;
        }
    }

    // If no valid session exists, create a new one
    token = crypto.randomBytes(32).toString('hex');

    // Create a new session in the database
    await prisma.session.create({
        data: {
            userId,
            token,
            expiresAt,
        },
    });

    // Store the new session token in cookies
    cookieStore.set('authToken', token, {
        httpOnly: true,
        secure: true,
        expires: expiresAt,
        sameSite: 'lax',
        path: '/',
    });

    cookieStore.set('userRole',user?.role ?? 'guest', {
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
        path: '/',
    });
}

export async function deleteSession() {
    const cookieStore = await cookies();
    const token = cookieStore.get('authToken')?.value;

    // Delete the session token from cookies
    cookieStore.delete('authToken');
    cookieStore.delete('userRole');

    if (token) {
        // Remove the session from the database
        await prisma.session.delete({ where: { token } });
    }
}
