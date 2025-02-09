import {NextResponse, NextRequest} from "next/server";
import prisma from "@/lib/prisma";

// PUT /api/menus
export async function PUT(request: Request) {
    try {
        const {id, label} = await request.json(); // Removed headerId
        const updatedMenu = await prisma.menu.update({
            where: {id},
            data: {label}, // Removed headerId
        });
        return NextResponse.json(updatedMenu);
    } catch (error) {
        return NextResponse.json(
            {message: "Failed to update menu"},
            {status: 500}
        );
    }
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
    try {
        // Extract the ID from the URL parameters
        const id = Number(await params.id);

        // Validate the ID
        if (isNaN(id)) {
            return NextResponse.json(
                { error: "Invalid menu item ID" },
                { status: 400 }
            );
        }

        // Check if the menu exists
        const existingMenu = await prisma.menu.findUnique({
            where: { id },
        });

        if (!existingMenu) {
            return NextResponse.json(
                { error: "Menu item not found" },
                { status: 404 }
            );
        }

        // Delete the current menu item
        await prisma.menuItem.deleteMany({
            where: { menuId: id },
        });

        // Now delete the menu itself
        await prisma.menu.delete({
            where: { id },
        });

        return NextResponse.json(
            { message: "Menu deleted successfully" },
            { status: 200 }
        );
    } catch (error) {
        console.error("Error deleting menu:", error);
        return NextResponse.json(
            { error: "Failed to delete menu" },
            { status: 500 }
        );
    }
}
