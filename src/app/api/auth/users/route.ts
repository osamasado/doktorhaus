import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';

// GET all users
export async function GET() {
    try {
        const users = await prisma.user.findMany();
        return NextResponse.json(users);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 });
    }
}

// POST a new user
export async function POST(req: NextRequest) {
    try {
        const { username, email, password, role } = await req.json();

        if (!username || !email || !password || !role) {
            return NextResponse.json({ message: 'All fields are required.' }, { status: 400 });
        }

        const hashedPassword = await bcrypt.hash(password, 10); // Hashing the password

        const newUser = await prisma.user.create({
            data: {
                username,
                email,
                password: hashedPassword,
                role,
            },
        });

        return NextResponse.json(newUser, { status: 201 });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: 'Something went wrong.' }, { status: 500 });
    }
}

