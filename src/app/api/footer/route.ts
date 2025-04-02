import { NextRequest, NextResponse } from "next/server";
import { writeFile } from "fs/promises";
import path from "path";
import prisma from "@/lib/prisma/prisma";

// ✅ Function to save files locally
async function saveFile(file: File) {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadsDir = path.join(process.cwd(), "public/uploads/footer");
    const filePath = path.join(uploadsDir, `${Date.now()}_${file.name}`);

    await writeFile(filePath, buffer);
    return `/uploads/footer/${path.basename(filePath)}`; // Return relative path
}

// ✅ Handle POST requests
export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const text = formData.get("text") as string;
        const textColor = formData.get("textColor") as string;
        const backgroundColor = formData.get("backgroundColor") as string;
        const facebookUrl = formData.get("facebookUrl") as string;
        const instagramUrl = formData.get("instagramUrl") as string;
        const twitterUrl = formData.get("twitterUrl") as string;
        const linkedinUrl = formData.get("linkedinUrl") as string;
        const menuId = formData.get("menuId") ? Number(formData.get("menuId")) : null; // Optional menu selection

        let backgroundImagePath = null;

        const backgroundImage = formData.get("backgroundImage") as File | null;
        if (backgroundImage && backgroundImage.size > 0) {
            backgroundImagePath = await saveFile(backgroundImage);
        }

        // Check if a footer already exists
        const existingFooter = await prisma.footer.findFirst();

        let footer;
        if (existingFooter) {
            // Update the existing footer
            footer = await prisma.footer.update({
                where: { id: existingFooter.id },
                data: {
                    text,
                    textColor,
                    backgroundColor,
                    backgroundImage: backgroundImagePath || existingFooter.backgroundImage, // Keep existing image if no new one is provided
                    facebookUrl,
                    instagramUrl,
                    twitterUrl,
                    linkedinUrl,
                    menu: menuId ? { connect: { id: menuId } } : undefined, // Connect to menu if menuId is provided
                },
            });
        } else {
            // Create a new footer
            footer = await prisma.footer.create({
                data: {
                    text,
                    textColor,
                    backgroundColor,
                    backgroundImage: backgroundImagePath,
                    facebookUrl,
                    instagramUrl,
                    twitterUrl,
                    linkedinUrl,
                    menu: menuId ? { connect: { id: menuId } } : undefined, // Connect to menu if menuId is provided
                },
            });
        }

        return NextResponse.json({ message: "Footer saved!", footer }, { status: 200 });
    } catch (error) {
        console.error("Error saving footer:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}

// ✅ Handle GET requests to fetch footer data
export async function GET() {
    try {
        const footer = await prisma.footer.findFirst({
            include: { menu: true }, // Include the associated menu
        });
        return NextResponse.json(footer);
    } catch (error) {
        console.error("Failed to fetch footer:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}