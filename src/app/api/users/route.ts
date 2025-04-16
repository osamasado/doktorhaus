import {NextResponse} from 'next/server';
import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma/prisma';

// GET all users
export async function GET() {
    try {
        const users = await prisma.user.findMany();
        return NextResponse.json(users);
    } catch (error) {
        return NextResponse.json({message: 'Failed to fetch users', error}, {status: 500});
    }
}

// POST a new user
export async function POST(req: Request) {
    try {
        const userData = await req.json();

        if (!userData.username || !userData.email || !userData.password || !userData.role) {
            return NextResponse.json({message: 'Some fields are required.'}, {status: 400});
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userData.email)) {
            return NextResponse.json(
                {message: 'Invalid email format.'},
                {status: 400}
            );
        }
        // Check for existing user
        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [
                    {username: userData.username},
                    {email: userData.email}
                ]
            }
        });

        if (existingUser) {
            return NextResponse.json(
                {message: 'Username or email already exists.'},
                {status: 400}
            );
        }

        const hashedPassword = await bcrypt.hash(userData.password, 10); // Hashing the password

        // Create new user
        const user = await prisma.user.create({
            data: {
                username: userData.username,
                firstName: userData.firstname,
                lastName: userData.lastname,
                email: userData.email,
                phone: userData.phone,
                password: hashedPassword,
                role: userData.role || 'user' // Default to 'user' if not provided
            }
        });

        // const user = await prisma.user.upsert({
        //     where: {
        //         email: userData.email
        //     },
        //     update: {
        //         firstName: userData.firstname,
        //         lastName: userData.lastname,
        //         phone: userData.phone,
        //         password: hashedPassword,
        //         role: userData.role || 'user'
        //     },
        //     create: {
        //         username: userData.username,
        //         firstName: userData.firstname,
        //         lastName: userData.lastname,
        //         email: userData.email,
        //         phone: userData.phone,
        //         password: hashedPassword,
        //         role: userData.role || 'user'
        //     }
        // });

        // Return user without password
        const userWithoutPassword = {
            id: user.id,
            username: user.username,
            firstName: userData.firstname,
            lastName: userData.lastname,
            email: userData.email,
            phone: userData.phone,
            role: userData.role
        };

        return NextResponse.json(userWithoutPassword, {status: 201});
    } catch (error) {
        console.error(error);
        return NextResponse.json({message: 'Something went wrong.'}, {status: 500});
    }
}

