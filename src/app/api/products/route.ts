import { NextResponse } from "next/server";
import prisma from "@/lib/prisma/prisma";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";

// GET all Products
export async function GET() {
    try {
        const products = await prisma.product.findMany({
            include: {
                images: true,
                documents: true,
                units: true
            }
        });

        // Ensure we always return an array, even if empty
        return NextResponse.json(products || []);
    } catch (error) {
        console.error('Error fetching products:', error);
        return NextResponse.json(
            { error: 'Failed to fetch products' },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    try {
        const formData = await request.formData();

        const userId = request.headers.get("x-user-id"); // Get user ID from middleware

        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Extract product data from formData
        const title = formData.get("title") as string;
        const description = formData.get("description") as string;
        const shortDescription = formData.get("shortDescription") as string;
        const productStatus = formData.get("productStatus") as string;
        const withGarage = formData.get("withGarage") === "true"; // Convert to boolean
        const withPark = formData.get("withPark") === "true";     // Convert to boolean
        const sliderImage = formData.get("sliderImage") as File;
        const images = formData.getAll("images") as File[];
        const documents = formData.getAll("documents") as File[];

        // Create the product in the database first to generate an ID
        const product = await prisma.product.create({
            data: {
                title,
                description,
                shortDescription,
                productStatus,
                withGarage,
                withPark,
                sliderImage: null, // Temporarily set to null
                images: {
                    create: [], // Temporarily empty
                },
                documents: {
                    create: [], // Temporarily empty
                },
                createdAt: new Date(),
                createdBy: parseInt(userId), // ✅ Store user ID
            },
        });

        // Create a folder for the product using its ID
        const productFolder = join(process.cwd(), "public", "uploads", "products", `product-${product.id}`);
        await mkdir(productFolder, { recursive: true });

        // Save slider image
        let sliderImagePath = null;
        if (sliderImage) {
            const sliderImageBuffer = await sliderImage.arrayBuffer();
            sliderImagePath = join(productFolder, sliderImage.name);
            await writeFile(sliderImagePath, Buffer.from(sliderImageBuffer));
        }

        // Save product images
        const imagePaths = [];
        for (const image of images) {
            const imageBuffer = await image.arrayBuffer();
            const imagePath = join(productFolder, image.name);
            await writeFile(imagePath, Buffer.from(imageBuffer));
            imagePaths.push(imagePath);
        }

        // Save product documents
        const documentPaths = [];
        for (const document of documents) {
            const documentBuffer = await document.arrayBuffer();
            const documentPath = join(productFolder, document.name);
            await writeFile(documentPath, Buffer.from(documentBuffer));
            documentPaths.push(documentPath);
        }

        // Update the product with file paths
        const updatedProduct = await prisma.product.update({
            where: { id: product.id },
            data: {
                sliderImage: sliderImagePath ? `/uploads/products/product-${product.id}/${sliderImage.name}` : null,
                images: {
                    create: imagePaths.map((path) => ({ url: `/uploads/products/product-${product.id}/${path.split("\\").pop()}` })),
                },
                documents: {
                    create: documentPaths.map((path) => ({ url: `/uploads/products/product-${product.id}/${path.split("\\").pop()}` })),
                },
            },
        });

        return NextResponse.json(updatedProduct, { status: 201 });
    } catch (error) {
        console.error("Failed to create product:", error);
        return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
    }
}