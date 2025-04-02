import {NextResponse} from 'next/server';
import prisma from '@/lib/prisma/prisma';
import bcrypt from 'bcryptjs';
import { createOrUpdateSession } from '@/lib/session'


export async function POST(request: Request) {
    try {
        const { email, password } = await request.json();

        // Validate input
        if (!email || !password) {
            return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
        }

        // Fetch user from database
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }

        // Set token in cookies
        await createOrUpdateSession(user.id);
        return NextResponse.json({role: user.role});
    } catch (error) {
        console.error('Error during login:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
