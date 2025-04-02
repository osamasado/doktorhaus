import { NextRequest, NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import path from "path";
import prisma from "@/lib/prisma/prisma";

// ✅ Function to save files locally
async function saveFile(file: File) {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadsDir = path.join(process.cwd(), "public/uploads/header");
    const filePath = path.join(uploadsDir, `${Date.now()}_${file.name}`);

    await writeFile(filePath, buffer);
    return `/uploads/header/${path.basename(filePath)}`; // Return relative path
}

// ✅ Handle POST requests
export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();

        const sloganText = formData.get("sloganText") as string;
        const textColor = formData.get("textColor") as string;
        const backgroundColor = formData.get("backgroundColor") as string;
        const menuId = formData.get("menuId") ? Number(formData.get("menuId")) : null;

        let logoImagePath = null;
        let backgroundImagePath = null;

        const logoImage = formData.get("logoImage") as File | null;
        if (logoImage && logoImage.size > 0) {
            logoImagePath = await saveFile(logoImage);
        }

        const backgroundImage = formData.get("backgroundImage") as File | null;
        if (backgroundImage && backgroundImage.size > 0) {
            backgroundImagePath = await saveFile(backgroundImage);
        }

        // Check if a header already exists
        const existingHeader = await prisma.header.findFirst();

        let header;
        if (existingHeader) {
            // Update the existing header
            header = await prisma.header.update({
                where: { id: existingHeader.id },
                data: {
                    sloganText,
                    textColor,
                    backgroundColor,
                    logoImage: logoImagePath || existingHeader.logoImage, // Keep existing image if no new one is provided
                    backgroundImage: backgroundImagePath || existingHeader.backgroundImage, // Keep existing image if no new one is provided
                    menu: menuId ? { connect: { id: menuId } } : undefined,
                },
            });
        } else {
            // Create a new header
            header = await prisma.header.create({
                data: {
                    sloganText,
                    textColor,
                    backgroundColor,
                    logoImage: logoImagePath,
                    backgroundImage: backgroundImagePath,
                    menu: menuId ? { connect: { id: menuId } } : undefined,
                },
            });
        }

        return NextResponse.json({ message: "Header saved!", header }, { status: 200 });
    } catch (error) {
        console.error("Error saving header:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

export async function GET() {
    try {
        const header = await prisma.header.findFirst(); // Fetch the first header (or customize as needed)
        return NextResponse.json(header);
    } catch (error) {
        console.error("Failed to fetch header:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}