import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';

export async function PUT(req: NextRequest, context: { params: { id: string } }) {
    try {
        const { id } = context.params; // Extract the ID from the context params
        const { username, email, password, role } = await req.json();

        if (!id) {
            return NextResponse.json({ message: 'User ID is required.' }, { status: 400 });
        }

        // Prepare data for update
        const updateData: any = { username, email, role };

        if (password) {
            updateData.password = await bcrypt.hash(password, 10);
        }

        const updatedUser = await prisma.user.update({
            where: { id: parseInt(id) },
            data: updateData,
        });

        return NextResponse.json(updatedUser, { status: 200 });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: 'Something went wrong.' }, { status: 500 });
    }
}
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
    try {
        const userId = parseInt(await params.id, 10);

        if (isNaN(userId)) {
            return NextResponse.json({ error: 'Invalid user ID' }, { status: 400 });
        }

        // Delete the user from the database
        await prisma.user.delete({
            where: { id: userId },
        });

        return NextResponse.json({ message: 'User deleted successfully' }, { status: 200 });
    } catch (error) {
        console.error('Error deleting user:', error);
        return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 });
    }
}