import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/menus
export async function GET() {
    try {
        const menus = await prisma.menu.findMany({
            include: { menuItems: true },
        });
        return NextResponse.json(menus);
    } catch (error) {
        return NextResponse.json(
            { message: "Failed to fetch menus" },
            { status: 500 }
        );
    }
}

// POST /api/menus
export async function POST(request: Request) {
    try {
        const { label } = await request.json(); // Removed headerId
        const newMenu = await prisma.menu.create({
            data: { label }, // Removed headerId
        });
        return NextResponse.json(newMenu, { status: 201 });
    } catch (error) {
        return NextResponse.json(
            { message: "Failed to create menu" },
            { status: 500 }
        );
    }
}