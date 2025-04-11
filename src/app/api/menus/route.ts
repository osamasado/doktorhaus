import { NextResponse } from "next/server";
import prisma from "@/lib/prisma/prisma";

// GET /api/menus
export async function GET() {
    try {
        const menus = await prisma.menu.findMany({
            include: { menuItems: true },
        });
        return NextResponse.json(menus);
    } catch (error) {
        return NextResponse.json(
            { message: "Failed to fetch menus", error },
            { status: 500 }
        );
    }
}

// POST /api/menus
export async function POST(request: Request) {
    try {
        const { label } = await request.json();
        const newMenu = await prisma.menu.create({
            data: { label },
        });
        return NextResponse.json(newMenu, { status: 201 });
    } catch (error) {
        return NextResponse.json(
            { message: "Failed to create menu", error },
            { status: 500 }
        );
    }
}