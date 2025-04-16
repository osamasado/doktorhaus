import {NextResponse} from "next/server";
import prisma from "@/lib/prisma/prisma";

// PUT /api/menus
export async function PUT(request: Request) {
    try {
        const {id, label} = await request.json();
        const updatedMenu = await prisma.menu.update({
            where: {id},
            data: {label}, // Removed headerId
        });
        return NextResponse.json(updatedMenu);
    } catch (error) {
        return NextResponse.json(
            {message: "Failed to update menu",error},
            {status: 500}
        );
    }
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const {id} = await params;
        const menuId = Number(id);

        // Validate the ID
        if (isNaN(menuId)) {
            return NextResponse.json(
                { error: "Invalid menu item ID" },
                { status: 400 }
            );
        }

        // Check if the menu exists
        const existingMenu = await prisma.menu.findUnique({
            where: { id: menuId},
        });

        if (!existingMenu) {
            return NextResponse.json(
                { error: "Menu item not found" },
                { status: 404 }
            );
        }

        // Delete the current menu item
        await prisma.menuItem.deleteMany({
            where: { menuId: menuId },
        });

        // Now delete the menu itself
        await prisma.menu.delete({
            where: { id: menuId },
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
