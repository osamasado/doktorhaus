import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma/prisma'; // Import Prisma client

export async function POST(req: NextRequest) {
    try {
        // Log the raw body to check what's being received
        const body = await req.json();
        console.log('Received body:', body);

        const { username, firstName, lastName, email, password, role } = body;

        // Validate the required fields
        if (!username || !email || !password) {
            return NextResponse.json({ message: 'All fields are required.' }, { status: 400 });
        }

        // If there is an issue with the body, log the error
        if (!body) {
            console.error('Request body is empty or invalid.');
            return NextResponse.json({ message: 'Invalid request body.' }, { status: 400 });
        }

        // Check if the user already exists
        const existingUser = await prisma.user.findUnique({
            where: { email },
        });

        if (existingUser) {
            return NextResponse.json({ message: 'User already exists.' }, { status: 409 });
        }

        // Logic to handle registration (e.g., saving user to the database)
        console.log('User data:', { username,  firstName, lastName, email, password, role });

        // Create a new user and hash the password before storing
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create the user in the database
        const user = await prisma.user.create({
            data: {
                username,
                firstName,
                lastName,
                email,
                password: hashedPassword,
                role, // Add the role here
            }
        });

        // Return success response after handling logic
        return NextResponse.json({ message: 'User registered successfully.', user }, { status: 201 });
    } catch (error) {
        // Log the full error for debugging
        console.error('Error in POST /api/auth/register:', error);

        // Return error response
        return NextResponse.json({ message: 'Something went wrong.' }, { status: 500 });
    }
}