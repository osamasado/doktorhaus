import {NextResponse} from 'next/server';
import prisma from '@/lib/prisma/prisma';
import crypto from 'crypto';
import {Resend} from 'resend';

export async function POST(request: Request) {
    try {
        const {email} = await request.json();

        // Validate input
        if (!email) {
            return NextResponse.json({error: 'Email is required'}, {status: 400});
        }

        // Fetch user from database
        const user = await prisma.user.findUnique({where: {email}});

        if (!user) {
            return NextResponse.json({error: 'User not found'}, {status: 401});
        }

        // Generate a reset token
        const resetToken = crypto.randomBytes(32).toString('hex');
        const tokenExpiration = new Date(Date.now() + 3600 * 1000); // 1 hour expiry

        // Save the token and expiration in the database
        await prisma.user.update({
            where: {email},
            data: {
                passwordResetToken: resetToken,
                tokenExpiration,
            },
        });

        const resend = new Resend(process.env.RESEND_API_KEY);

        // Reset link
        const resetUrl = `${process.env.SITE_URL}/reset-password?token=${resetToken}&email=${encodeURIComponent(
            email
        )}`;

        const from = (process.env.EMAIL_INFO || 'info@doktorhaus-gmbh.de').toLowerCase();
        const to = email.toLowerCase();

        // Send email using Resend
        if(from && to) {
            try {
                const {data, error} = await resend.emails.send({
                    from:  `Doktorhaus-gmbh <${from}>`, // Must be a verified domain in Resend
                    to: to,
                    subject: 'Password Reset Request',
                    html: `
                  <p>You requested a password reset.</p>
                  <p>Click the link below to reset your password:</p>
                  <a href="${resetUrl}">${resetUrl}</a>
                  <p>This link will expire in 1 hour.</p>
                `,
                });

                if (error) {
                    console.error('Error sending email:', error);
                    return NextResponse.json({ error: 'Failed to send email' }, {status: 500});
                }

                console.log('Email sent successfully:', data);
            } catch (err) {
                console.error('Error sending email:', err);
                return NextResponse.json({ error: 'Failed to send email' }, {status: 500});
            }

            return NextResponse.json({message: 'Password reset link sent successfully'}, {status: 200});
        } else {
            return NextResponse.json({message: 'Either From or To Mails is not Found'}, {status: 200});
        }

    } catch (error) {
        console.error('Error during reset password:', error);
        return NextResponse.json({error: 'Internal server error'}, {status: 500});
    }
}
