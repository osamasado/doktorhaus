import { NextResponse } from "next/server";
import prisma from "@/lib/prisma/prisma";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    // Validate menuId
    if (!id || isNaN(parseInt(id))) {
        return NextResponse.json(
            { error: "Invalid menuId" },
            { status: 400 }
        );
    }

    try {
        // Fetch menu items for the given menuId
        const menuItems = await prisma.menuItem.findMany({
            where: { menuId: parseInt(id) },
        });

        // Return the menu items
        return NextResponse.json(menuItems);
    } catch (error) {
        console.error("Failed to fetch menu items:", error);
        return NextResponse.json(
            { error: "Internal Server Error" },
            { status: 500 }
        );
    }
}