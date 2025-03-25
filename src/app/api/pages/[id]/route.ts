import {NextResponse, NextRequest} from "next/server";
import prisma from "@/lib/prisma";
import {Section} from "../../../admin/types";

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
            include: { sections: true }, // Include related sections if needed
        });

        // Check if the page exists
        if (!page) {
            return NextResponse.json(
                { error: "Page not found" },
                { status: 404 }
            );
        }

        // Return the page data
        return NextResponse.json(page, { status: 200 });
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
        const id = Number(params.id);
        const { title, description, link, sections } = await request.json();

        const updatedPage = await prisma.page.update({
            where: { id },
            data: {
                title,
                description,
                link,
                sections: {
                    deleteMany: {}, // Delete existing sections
                    create: sections.map((section: Section) => ({
                        title: section.title,
                        type: section.type,
                        content: section.content ?? {}, // Default empty object if null/undefined
                        order: section.order,
                    })),
                },
            },
        });

        return NextResponse.json(updatedPage, { status: 200 });
    } catch (error) {
        console.error("Error updating page:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
    try {
        // Extract the ID from the URL parameters
        const id = Number(params.id);

        // Validate the ID
        if (isNaN(id)) {
            return NextResponse.json(
                { error: "Invalid Page ID" },
                { status: 400 }
            );
        }

        // Check if the menu exists
        const existingPage = await prisma.page.findUnique({
            where: { id },
        });

        if (!existingPage) {
            return NextResponse.json(
                { error: "Page not found" },
                { status: 404 }
            );
        }

        // Delete the current menu item
        await prisma.section.deleteMany({
            where: { pageId: id },
        });

        // Now delete the page itself
        await prisma.page.delete({
            where: { id },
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
