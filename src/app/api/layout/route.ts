import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma/prisma';

export async function GET() {
    try {
        // Fetch all necessary data in parallel
        const [headerData, footerData, headerMenu, footerMenu] = await Promise.all([
            prisma.header.findFirst(),
            prisma.footer.findFirst(),
            prisma.menu.findUnique({
                where: { id: 1 }, // Header menu ID
                include: { menuItems: true }
            }),
            prisma.menu.findUnique({
                where: { id: 2 }, // Footer menu ID
                include: { menuItems: true }
            })
        ]);

        if (!headerData || !footerData) {
            return new NextResponse(
                JSON.stringify({ error: 'Layout data not found' }),
                { status: 404, headers: { 'Content-Type': 'application/json' } }
            );
        }

        // Transform the data into the required format
        const response = {
            header: {
                sloganText: headerData.sloganText,
                textColor: headerData.textColor,
                backgroundColor: headerData.backgroundColor,
                logoImage: headerData.logoImage,
                backgroundImage: headerData.backgroundImage,
                menuItems: headerMenu?.menuItems.map(item => ({
                    id: item.id,
                    label: item.label,
                    link: item.link
                })) || []
            },
            footer: {
                text: footerData.text,
                textColor: footerData.textColor,
                backgroundColor: footerData.backgroundColor,
                backgroundImage: footerData.backgroundImage,
                socialLinks: {
                    facebook: footerData.facebookUrl,
                    instagram: footerData.instagramUrl,
                    twitter: footerData.twitterUrl,
                    linkedin: footerData.linkedinUrl
                },
                menuItems: footerMenu?.menuItems.map(item => ({
                    id: item.id,
                    label: item.label,
                    link: item.link
                })) || []
            }
        };

        return new NextResponse(JSON.stringify(response), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        // Proper server-side error logging
        if (error instanceof Error) {
            // This will log to server logs (terminal)
            console.error('[LAYOUT_API_ERROR]', error.message);
        }

        return new NextResponse(
            JSON.stringify({ error: 'Failed to fetch layout data' }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
        );
    }
}

// Add revalidation if needed
export const revalidate = 3600; // Revalidate every hour