import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma/prisma';
import crypto from 'crypto';
import nodemailer from 'nodemailer';

// Configure Nodemailer
const transporter = nodemailer.createTransport({
    service: 'gmail', // Use your email provider
    auth: {
        user: process.env.EMAIL_USERNAME, // Your email
        pass: process.env.EMAIL_PASSWORD, // Your email password
    },
});

export async function POST(request: Request) {
    try {
        const { email } = await request.json();

        // Validate input
        if (!email) {
            return NextResponse.json({ error: 'Email is required' }, { status: 400 });
        }

        // Fetch user from database
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) {
            return NextResponse.json({ error: 'User not found' }, { status: 401 });
        }

        // Generate a reset token
        const resetToken = crypto.randomBytes(32).toString('hex');
        const tokenExpiration = new Date(Date.now() + 3600 * 1000); // 1 hour expiry

        // Save the token and expiration in the database
        await prisma.user.update({
            where: { email },
            data: {
                passwordResetToken: resetToken,
                tokenExpiration,
            },
        });

        // Reset link
        const resetUrl = `${process.env.NEXT_PUBLIC_SITE_URL}/reset-password?token=${resetToken}&email=${encodeURIComponent(
            email
        )}`;

        // Send email
        const mailOptions = {
            from: process.env.EMAIL_USERNAME,
            to: email,
            subject: 'Password Reset Request',
            html: `
                <p>You requested a password reset.</p>
                <p>Click the link below to reset your password:</p>
                <a href="${resetUrl}">${resetUrl}</a>
                <p>This link will expire in 1 hour.</p>
            `,
        };

        await transporter.sendMail(mailOptions);

        return NextResponse.json({ message: 'Password reset link sent successfully' }, { status: 200 });

    } catch (error) {
        console.error('Error during reset password:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
