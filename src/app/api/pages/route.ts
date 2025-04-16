import {NextResponse} from "next/server";
import prisma from "@/lib/prisma/prisma";
import {Section} from "@/lib/types";

// GET all pages
export async function GET() {
    try {
        const pages = await prisma.page.findMany();
        return NextResponse.json(pages);
    } catch (error) {
        return NextResponse.json({ message: 'Failed to fetch pages', error }, { status: 500 });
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

        // Create within a transaction
        const newPage = await prisma.$transaction(async (prisma) => {
            // 1. First create the page
            const page = await prisma.page.create({
                data: {
                    title,
                    description: description || null,
                    link
                }
            });

            // 2. Then create sections with their services
            await Promise.all(
                sections.map(async (section: Section) => {
                    const sectionData = {
                        title: section.title,
                        type: section.type,
                        order: section.order,
                        content: section.type === 'SERVICES_SECTION' ? {} : section.content || null,
                        pageId: page.id
                    };

                    // Create section
                    return await prisma.section.create({
                        data: {
                            ...sectionData,
                            // Only add services if this is a SERVICES_SECTION
                            ...(section.type === 'SERVICES_SECTION' && 'services' in section.content!
                                ? {
                                    services: {
                                        create: section.content.services.map((service) => ({
                                            title: service.title,
                                            shortDescription: service.shortDescription,
                                            longDescription: service.longDescription,
                                            imageUrl: service.imageUrl || null,
                                            imageAltText: service.imageAltText || null
                                        }))
                                    }
                                }
                                : null)
                        }
                    });
                })
            );

            // 3. Return the complete page with relations
            return prisma.page.findUnique({
                where: { id: page.id },
                include: {
                    sections: {
                        include: {
                            services: true
                        },
                        orderBy: {
                            order: 'asc'
                        }
                    }
                }
            });
        });

        return NextResponse.json(newPage, { status: 201 });
    } catch (error) {
        console.error("Failed to create Page:", error);
        return NextResponse.json(
            {
                message: "Failed to create Page",
                error: process.env.NODE_ENV === 'development' ? error : null
            },
            { status: 500 }
        );
    }
}