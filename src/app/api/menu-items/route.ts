import { NextResponse } from "next/server";
import prisma from "@/lib/prisma/prisma";

// POST /api/menu-items
export async function POST(request: Request) {
    try {
        const { label, link, parentId, menuId } = await request.json();
        const newMenuItem = await prisma.menuItem.create({
            data: { label, link, parentId, menuId },
        });
        return NextResponse.json(newMenuItem, { status: 201 });
    } catch (error) {
        return NextResponse.json(
            { message: "Failed to create menu item",error },
            { status: 500 }
        );
    }
}

export async function GET() {
    try {
        const menus = await prisma.menuItem.findMany();
        return NextResponse.json(menus);
    } catch (error) {
        return NextResponse.json(
            { message: "Failed to fetch menu items", error },
            { status: 500 }
        );
    }
}