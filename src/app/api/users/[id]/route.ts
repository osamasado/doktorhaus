import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma/prisma';


export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params; // Remove await - params is not a promise
        const userId = parseInt(id);

        if (isNaN(userId)) {
            return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
        }

        // Check if request body exists
        if (!request.body) {
            return NextResponse.json(
                { error: "Request body is required" },
                { status: 400 }
            );
        }

        let userData;
        try {
            userData = await request.json();
        } catch (error) {
            return NextResponse.json(
                { message: "Invalid JSON payload", error },
                { status: 400 }
            );
        }

        if (!userData.username || !userData.email || !userData.password || !userData.role) {
            return NextResponse.json(
                { message: 'Some fields are required.' },
                { status: 400 }
            );
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userData.email)) {
            return NextResponse.json(
                { message: 'Invalid email format.' },
                { status: 400 }
            );
        }

        // Check for existing user
        const existingUser = await prisma.user.findFirst({
            where: {
                AND: [
                    {
                        OR: [
                            { username: userData.username },
                            { email: userData.email }
                        ]
                    },
                    {
                        NOT: {
                            id: userId
                        }
                    }
                ]
            }
        });

        if (existingUser) {
            return NextResponse.json(
                { message: 'Username or email already exists.' },
                { status: 400 }
            );
        }

        const hashedPassword = await bcrypt.hash(userData.password, 10);

        // Update user - added missing where clause
        const updatedUser = await prisma.user.update({
            where: { id: userId }, // This was missing in your original code
            data: {
                username: userData.username,
                firstName: userData.firstname,
                lastName: userData.lastname,
                email: userData.email,
                phone: userData.phone,
                password: hashedPassword,
                role: userData.role || 'user'
            }
        });
        const userWithoutPassword = {
            id: updatedUser.id,
            username: updatedUser.username,
            firstName: updatedUser.firstName, // Fixed property name (was firstname)
            lastName: updatedUser.lastName,    // Fixed property name (was lastname)
            email: updatedUser.email,
            phone: updatedUser.phone,
            role: updatedUser.role
        };

        return NextResponse.json(userWithoutPassword, { status: 200 });

    } catch (error) {
        console.error("Update error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const userId = parseInt(id);

        // First get the user with all related data
        const user = await prisma.user.findUnique({
            where: { id: userId },
        });

        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }


        // Delete all related database records in a transaction
        await prisma.$transaction([
            // Delete all related sessions first if they exist
            prisma.session.deleteMany({
                where: { userId: userId }
            }),

            prisma.booking.deleteMany({
                where: { userId: userId }
            }),

            prisma.user.delete({
                where: { id: userId }
            })
        ]);

        return NextResponse.json({ message: "User and all related data deleted successfully" }, { status: 200 });
    } catch (error) {
        console.error("Failed to delete user:", error);
        return NextResponse.json({ error: "Failed to delete user" }, { status: 500 });
    }
}