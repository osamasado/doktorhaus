import {NextResponse} from "next/server";
import prisma from "@/lib/prisma/prisma";

export async function GET(request: Request, segmentData: { params: Promise<{ id: string }> }) {
    try {
        const params = await segmentData.params;
        const id = Number(params.id);
        // Validate the ID
        if (isNaN(id)) {
            return NextResponse.json(
                { error: "Invalid Page ID" },
                { status: 400 }
            );
        }

        // Fetch the page from the database
        const page = await prisma.page.findUnique({
            where: { id },
            // include: { sections: true }
            include: {
                sections: {
                    include: {
                        services: true // Include services for SERVICES_SECTION
                    },
                    orderBy: {
                        order: 'asc'
                    }
                }
            }
        });

        // Check if the page exists
        if (!page) {
            return NextResponse.json(
                { error: "Page not found" },
                { status: 404 }
            );
        }
        // Transform sections to include content with services
        const transformedSections = page.sections.map(section => {
            let content = section.content;

            // For SERVICES_SECTION, combine services into content
            if (section.type === 'SERVICES_SECTION') {
                content = {
                    services: section.services.map(service => ({
                        id: service.id,
                        title: service.title,
                        shortDescription: service.shortDescription,
                        longDescription: service.longDescription,
                        imageUrl: service.imageUrl,
                        imageAltText: service.imageAltText
                    }))
                };
            }

            return {
                ...section,
                content: content || null,
                // Remove services from the response since they're in content now
                // services: section.content.services
            };
        });

        return NextResponse.json({
            ...page,
            sections: transformedSections
        }, { status: 200 });

    } catch (error) {
        console.error("Error fetching page:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
    try {
        const {id} = await params;
        const pageId = Number(id);
        const { title, description, link, sections } = await request.json();

        // Use transaction for atomic updates
        const updatedPage = await prisma.$transaction(async (prisma) => {
            // 1. Update the page itself
            await prisma.page.update({
                where: { id: pageId },
                data: {
                    title,
                    description: description || null,
                    link
                }
            });

            // 2. Delete existing services first (due to foreign key constraints)
            await prisma.service.deleteMany({
                where: {
                    section: {
                        pageId: pageId
                    }
                }
            });

            // 3. Delete existing sections
            await prisma.section.deleteMany({
                where: { pageId: pageId }
            });

            // 4. Create new sections with their services
            await Promise.all(
                sections.map(async (section: any) => {
                    const sectionData = {
                        title: section.title,
                        type: section.type,
                        order: section.order,
                        content: section.type === 'SERVICES_SECTION' ? {} : section.content || null,
                        pageId: pageId
                    };

                    // Create section
                    const createdSection = await prisma.section.create({
                        data: {
                            ...sectionData,
                            // Only add services if this is a SERVICES_SECTION
                            ...(section.type === 'SERVICES_SECTION' && section.content?.services
                                ? {
                                    services: {
                                        create: section.content.services.map((service: any) => ({
                                            title: service.title,
                                            shortDescription: service.shortDescription,
                                            longDescription: service.longDescription,
                                            imageUrl: service.imageUrl || null,
                                            imageAltText: service.imageAltText || null
                                        }))
                                    }
                                }
                                : {})
                        }
                    });

                    return createdSection;
                })
            );

            // 5. Return the complete page with relations
            return prisma.page.findUnique({
                where: { id: pageId },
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

        return NextResponse.json(updatedPage, { status: 200 });
    } catch (error) {
        console.error("Error updating page:", error);
        return NextResponse.json(
            {
                message: "Failed to update page",
                error: process.env.NODE_ENV === 'development' ? error.message : null
            },
            { status: 500 }
        );
    }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
    try {
        // Extract the ID from the URL parameters
       const { id } = await params;
        const pageId = Number(id);

        // Validate the ID
        if (isNaN(pageId)) {
            return NextResponse.json(
                { error: "Invalid Page ID" },
                { status: 400 }
            );
        }

        // Check if the page exists
        const existingPage = await prisma.page.findUnique({
            where: { id: pageId },
        });

        if (!existingPage) {
            return NextResponse.json(
                { error: "Page not found" },
                { status: 404 }
            );
        }

        // Delete all section of the deleted page
        await prisma.$transaction([
            // First delete all services belonging to these sections
            prisma.service.deleteMany({
                where: {
                    section: {
                        pageId: pageId
                    }
                }
            }),
            // Then delete the sections
            prisma.section.deleteMany({
                where: { pageId: pageId }
            })
        ]);

        // Now delete the page itself
        await prisma.page.delete({
            where: { id: pageId },
        });

        return NextResponse.json(
            { message: "Page deleted successfully" },
            { status: 200 }
        );
    } catch (error) {
        console.error("Error deleting page:", error);
        return NextResponse.json(
            { error: "Failed to delete page" },
            { status: 500 }
        );
    }
}
