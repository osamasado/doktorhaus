import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma/prisma';


interface ErrorResponse {
    message: string;
    error?: string;
}

export async function PUT(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = await params;
        const userId = parseInt(id);

        if (isNaN(userId)) {
            return NextResponse.json(
                { message: 'User ID is required.' },
                { status: 400 }
            );
        }

        const userData = await req.json();
        if (!userData.username || !userData.email || !userData.password || !userData.role) {
            return NextResponse.json({ message: 'Some fields are required.' }, { status: 400 });
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userData.email)) {
            return NextResponse.json<ErrorResponse>(
                { message: 'Invalid email format.' },
                { status: 400 }
            );

        }

        // Check for existing user
        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [
                    { username: userData.username },
                    { email: userData.email }
                ],
                NOT: {
                    id: userId
                }
            }
        });

        if (existingUser) {
            return NextResponse.json<ErrorResponse>(
                { message: 'Username or email already exists.' },
                { status: 400 }
            );
        }

        const hashedPassword = await bcrypt.hash(userData.password, 10); // Hashing the password

        const updatedUser = await prisma.user.update({
            where: { id:userId },
            data: {
                username: userData.username,
                firstName: userData.firstname,
                lastName: userData.lastname,
                email: userData.email,
                phone: userData.phone,
                password: hashedPassword,
                role: userData.role || 'user' // Default to 'user' if not provided
            },
        });

        return NextResponse.json(updatedUser, { status: 200 });
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { message: 'Something went wrong.', error: error.message },
            { status: 500 }
        );
    }
}
export async function DELETE(request: Request, { params }: { params: { id: string } }) : Promise<NextResponse<ErrorResponse | { message: string }>> {
    try {
        const userId = parseInt(await params.id, 10);

        if (isNaN(userId)) {
            return NextResponse.json<ErrorResponse>({ error: 'Invalid user ID' }, { status: 400 });
        }

        // Delete the user from the database
        await prisma.user.delete({
            where: { id: userId },
        });

        return NextResponse.json({ message: 'User deleted successfully' }, { status: 200 });
    } catch (error: unknown) {
        console.error('Error deleting user:', error);
        if (error instanceof Error) {
            return NextResponse.json<ErrorResponse>(
                { error: 'Failed to delete user', message: error.message },
                { status: 500 }
            );
        }
        return NextResponse.json<ErrorResponse>(
            { error: 'Failed to delete user' },
            { status: 500 }
        );
    }
}