import { NextResponse } from "next/server";
import prisma from "@/lib/prisma"; // Make sure prisma client is initialized

// GET all pages
export async function GET() {
    try {
        // const pages = await prisma.page.findMany({
        //     include: { sections: true },
        // });
        const pages = await prisma.page.findMany();
        return NextResponse.json(pages);
    } catch (error) {
        return NextResponse.json({ error: 'Failed to fetch pages' }, { status: 500 });
    }
}

// POST /api/page
export async function POST(request: Request) {
    try {
        const { title, description, link, sections } = await request.json();
        const newPage = await prisma.page.create({
            data: {
                title,
                description,
                link,
                sections: {
                    create: sections.map((section: any) => ({
                        title: section.title,
                        type: section.type,
                        content: section.content,
                        order: section.order,
                    })),
                },
            },
        });
        return NextResponse.json(newPage, { status: 201 });
    } catch (error) {
        return NextResponse.json(
            { message: "Failed to create Page" },
            { status: 500 }
        );
    }
}