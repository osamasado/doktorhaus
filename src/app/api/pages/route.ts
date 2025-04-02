import { NextResponse } from "next/server";
import prisma from "@/lib/prisma/prisma";
import {Section} from "@/lib/types"; // Make sure prisma client is initialized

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

        // Validate required fields
        if (!title || !link) {
            return NextResponse.json(
                { error: "Title and link are required" },
                { status: 400 }
            );
        }

        // Process sections
        const processedSections = sections.map((section: Section) => {
            return {
                title: section.title,
                type: section.type,
                content: section.content ? JSON.parse(JSON.stringify(section.content)) : null,
                order: section.order,
            };
        });

        const newPage = await prisma.page.create({
            data: {
                title,
                description: description || null,
                link,
                sections: {
                    create: processedSections,
                },
            },
            include: {
                sections: true
            }
        });
        return NextResponse.json(newPage, { status: 201 });
    } catch (error) {
        return NextResponse.json(
            { message: "Failed to create Page" },
            { status: 500 }
        );
    }
}

export async function handler(
    req: NextApiRequest,
    res: NextApiResponse
) {
    const { link } = req.query;
    console.log('Link ', link);
    try {
        const page = await prisma.page.findUnique({
            where: {
                link: link as string,
            },
            include: {
                sections: true,
            },
        });

        if (!page) {
            return res.status(404).json({ error: "Page not found" });
        }

        return res.status(200).json(page);
    } catch (error) {
        console.error("Error fetching page:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}