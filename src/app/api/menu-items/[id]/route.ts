import { NextResponse } from 'next/server';
import prisma from "@/lib/prisma/prisma";

// PUT /api/menu-items/:id
export async function PUT(request: Request) {
    try {
        const { id, label, link, parentId } = await request.json();

        // Check if the menu item exists
        const existingItem = await prisma.menuItem.findUnique({
            where: { id },
        });

        if (!existingItem) {
            return NextResponse.json(
                { message: "Menu item not found" },
                { status: 404 }
            );
        }

        // Prevent circular references
        if (parentId === id) {
            return NextResponse.json(
                { error: "A menu item cannot be its own parent" },
                { status: 400 }
            );
        }

        // Update the menu item
        const updatedItem = await prisma.menuItem.update({
            where: { id },
            data: { label, link, parentId: parentId || null },
        });

        return NextResponse.json(updatedItem);
    } catch (error) {
        return NextResponse.json(
            { message: "Failed to update menu item", error },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const {id} = await params;
        const menuItemId = parseInt(id);

        // Validate the ID
        if (isNaN(menuItemId)) {
            return NextResponse.json(
                { error: "Invalid menu item ID" },
                { status: 400 }
            );
        }

        // Check if the menu item exists
        const existingItem = await prisma.menuItem.findUnique({
            where: { id: menuItemId },
        });

        if (!existingItem) {
            return NextResponse.json(
                { message: "Menu item not found" },
                { status: 404 }
            );
        }

        // Delete the menu item and its children recursively
        const deleteMenuItem = async (itemId: number) => {
            // Find all children of the current menu item
            const children = await prisma.menuItem.findMany({
                where: { parentId: itemId },
            });

            // Recursively delete children
            for (const child of children) {
                await deleteMenuItem(child.id);
            }

            // Delete the current menu item
            await prisma.menuItem.delete({
                where: { id: itemId },
            });
        };

        await deleteMenuItem(menuItemId);

        return NextResponse.json(
            { message: "Menu item deleted successfully" },
            { status: 200 }
        );
    } catch (error) {
        console.error("Error deleting menu item:", error);
        return NextResponse.json(
            { message: "Failed to delete menu item" },
            { status: 500 }
        );
    }
}
