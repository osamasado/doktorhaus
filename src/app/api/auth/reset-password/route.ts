import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma/prisma';
import bcrypt from 'bcryptjs';

export async function POST(req: NextRequest) {
    const body = await req.json();

    console.log(body);

    const { email, token, newPassword } = body;

    if (!email || !token || !newPassword) {
        return NextResponse.json({ error: 'Invalid input data.' }, { status: 400 });
    }

    try {
        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user || user.passwordResetToken !== token || new Date() > user.tokenExpiration!) {
            return NextResponse.json({ error: 'Invalid or expired token.' }, { status: 400 });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        await prisma.user.update({
            where: { email },
            data: {
                password: hashedPassword,
                passwordResetToken: null,
                tokenExpiration: null,
            },
        });

        return NextResponse.json({ message: 'Your password was reset successfully.' }, { status: 200 });
    } catch (error) {
        console.error('Error in POST /api/auth/reset-password:', error);
        return NextResponse.json({ message: 'Something went wrong.' }, { status: 500 });
    }
}