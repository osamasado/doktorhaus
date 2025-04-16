// app/api/send-email/route.ts
import {NextResponse} from 'next/server';
import {Resend} from 'resend';
import {BookingEmail} from "@/components/frontend/BookinEmail";
import {AdminNotificationEmail} from "@/components/frontend/AdminNotificationEmail"; // You'll need to create this

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
    try {
        const mailData = await request.json();

        const { to, firstName, lastName, unitName, projectTitle, notes } = mailData;

        if (!to || !firstName || !unitName) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }
        const from = process.env.EMAIL_INFO || 'info@doktorhaus-gmbh.de';
        const adminEmail = process.env.EMAIL_ADMIN || 'admin@doktorhaus-gmbh.de'; // Make sure to add this to your .env

        // Send email to customer
        const customerEmailPromise = resend.emails.send({
            from: `Doktorhaus-gmbh <${from}>`,
            to: [to],
            subject: `Buchung Einreichen für ${projectTitle || 'Project'} / ${unitName}`,
            react: BookingEmail({
                firstName,
                lastName,
                unitName,
                projectTitle,
                notes
            }),
        });

        // Send notification to admin
        const adminEmailPromise = resend.emails.send({
            from: `Doktorhaus-gmbh <${from}>`,
            to: [adminEmail],
            subject: `Neue Buchung eingegangen für ${unitName}`,
            react: AdminNotificationEmail({
                firstName,
                lastName,
                unitName,
                projectTitle,
                notes,
                customerEmail: to
            }),
        });


        // Wait for both emails to be sent
        const [customerResult, adminResult] = await Promise.all([
            customerEmailPromise,
            adminEmailPromise
        ]);

        if (customerResult.error || adminResult.error) {
            return NextResponse.json(
                { error: `Error : ${ customerResult.error || adminResult.error}` },
                { status: 400 }
            );

        }

        console.log('Emails sent successfully:', {
            customer: customerResult.data,
            admin: adminResult.data
        });

        return NextResponse.json({
            customer: customerResult.data,
            admin: adminResult.data
        });
    } catch (error) {
        console.error('Failed to send email:', error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : 'Failed to send email' },
            { status: 500 }
        );
    }
}