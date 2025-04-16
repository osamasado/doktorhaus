// app/api/products/[id]/route.ts
import {NextResponse} from 'next/server';
import {join} from 'path';
import {mkdir,readdir, rmdir , writeFile, unlink} from 'fs/promises';
import prisma from '@/lib/prisma/prisma';
import {existsSync} from 'fs';

interface ProductFile {
    id: number;
    productId: number;
    url: string;
}

interface UpdateData {
    title: string;
    description: string;
    shortDescription?: string;
    productStatus: string;
    withGarage: boolean;
    withPark: boolean;
    sliderImage: string | null;
    images?: {
        deleteMany: Record<string, never>; // or Prisma.Prisma.ProductImageDeleteManyArgs
        create: Array<{ url: string }>;
    };
    documents?: {
        deleteMany: Record<string, never>; // or Prisma.Prisma.ProductDocumentDeleteManyArgs
        create: Array<{ url: string }>;
    };
}

export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const {id} = await params;
        const productId = parseInt(id);
        const userId = request.headers.get("x-user-id");

        if (!userId) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // First get the product with all related data
        const product = await prisma.product.findUnique({
            where: { id: productId },
            include: {
                images: true,
                documents: true,
                units: true // Include if you have units
            }
        });

        if (!product) {
            return NextResponse.json({ error: "Product not found" }, { status: 404 });
        }

        // Delete all related files from the filesystem
        const productFolder = join(process.cwd(), "public", "uploads", "products", `product-${product.id}`);

        // Delete all files in the folder
        if (existsSync(productFolder)) {
            // Delete all files in the directory
            const files = await readdir(productFolder);
            await Promise.all(files.map(file =>
                unlink(join(productFolder, file))
            ));

            // Remove the directory itself
            await rmdir(productFolder);
        }

        // Delete all related database records in a transaction
        await prisma.$transaction([
            // Delete all related units first if they exist
            prisma.unit.deleteMany({
                where: { productId: productId }
            }),

            // Then delete the product which will cascade delete images/documents
            // if you have proper relations set up
            // prisma.product.delete({
            //     where: { id: productId }
            // })

            // If you don't have cascade delete, explicitly delete them:
            prisma.productImage.deleteMany({
                where: { productId: productId }
            }),
            prisma.productDocument.deleteMany({
                where: { productId: productId }
            }),
            prisma.product.delete({
                where: { id: productId }
            })
        ]);

        return NextResponse.json({ message: "Product and all related data deleted successfully" }, { status: 200 });
    } catch (error) {
        console.error("Failed to delete product:", error);
        return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
    }
}

export async function PUT(request: Request, {params}: { params: Promise<{ id: string }> }) {
    try {
        const {id} = await params;
        const productId = parseInt(id);
        if (isNaN(productId)) {
            return NextResponse.json({error: "Invalid product ID"}, {status: 400});
        }

        // Verify product exists
        const existingProduct = await prisma.product.findUnique({
            where: {id: productId},
            include: {images: true, documents: true}
        });

        if (!existingProduct) {
            return NextResponse.json({error: "Product not found"}, {status: 404});
        }

        const formData = await request.formData();
        const userId = request.headers.get("x-user-id");

        if (!userId) {
            return NextResponse.json({error: "Unauthorized"}, {status: 401});
        }

        // Extract form data
        const title = formData.get("title")?.toString();
        const description = formData.get("description")?.toString();
        const shortDescription = formData.get("shortDescription")?.toString();
        const productStatus = formData.get("productStatus")?.toString();
        const withGarage = formData.get("withGarage") === "true"; // Convert to boolean
        const withPark = formData.get("withPark") === "true";     // Convert to boolean
        const sliderImage = formData.get("sliderImage") as File | null;
        const images = formData.getAll("images") as File[];
        const documents = formData.getAll("documents") as File[];

        // Validate required fields
        if (!title || !description || !productStatus) {
            return NextResponse.json(
                {error: "Missing required fields"},
                {status: 400}
            );
        }

        // Setup product folder
        const productFolder = join(
            process.cwd(),
            "public/uploads/products",
            `product-${productId}`
        );
        await mkdir(productFolder, {recursive: true});


        // Helper function to process files
        const processFiles = async (files: File[], existingFiles: ProductFile[], type: 'images' | 'documents') => {
            const newPaths: string[] = [];

            // Delete existing files from disk
            if (files.length > 0 && (type === 'images' || type === 'documents')) {
                for (const file of existingFiles) {
                    const filePath = join(process.cwd(), 'public', file.url);
                    if (existsSync(filePath)) {
                        await unlink(filePath);
                    }
                }

                // Save new files
                for (const file of files) {
                    if (file.size > 0) { // Check if file is not empty
                        const buffer = await file.arrayBuffer();
                        const fileName = `${Date.now()}-${file.name}`;
                        const filePath = join(productFolder, fileName);
                        await writeFile(filePath, Buffer.from(buffer));
                        newPaths.push(`/uploads/products/product-${productId}/${fileName}`);
                    }
                }
            }

            return newPaths;
        };

        // Process slider image
        let sliderImageUrl = existingProduct.sliderImage;
        if (sliderImage && sliderImage.size > 0) {
            // Delete existing slider image
            if (sliderImageUrl) {
                const oldPath = join(process.cwd(), 'public', sliderImageUrl);
                if (existsSync(oldPath)) await unlink(oldPath);
            }

            const buffer = await sliderImage.arrayBuffer();
            const fileName = `slider-${Date.now()}-${sliderImage.name}`;
            const filePath = join(productFolder, fileName);
            await writeFile(filePath, Buffer.from(buffer));
            sliderImageUrl = `/uploads/products/product-${productId}/${fileName}`;
        }

        // Process images and documents
        const imageUrls = await processFiles(images, existingProduct.images as ProductFile[], 'images');
        const documentUrls = await processFiles(documents, existingProduct.documents as ProductFile[], 'documents');

        // Prepare the update data object
        const updateData: UpdateData = {
            title,
            description,
            shortDescription,
            productStatus,
            withGarage,
            withPark,
            sliderImage: sliderImageUrl,
        };
        // Only update images if there are new image URLs
        if (imageUrls.length > 0) {
            updateData.images = {
                deleteMany: {},
                create: imageUrls.map(url => ({url})),
            };
        }
        // Only update documents if there are new document URLs
        if (documentUrls.length > 0) {
            updateData.documents = {
                deleteMany: {},
                create: documentUrls.map(url => ({url})),
            };
        }
        // Update product in database
        const updatedProduct = await prisma.product.update({
            where: {id: productId},
            data: updateData,
            include: {
                images: true,
                documents: true,
                units: true,
            },
        });

        return NextResponse.json(updatedProduct, {status: 200});

    } catch (error) {
        console.error("Update error:", error);
        return NextResponse.json(
            {error: "Internal server error"},
            {status: 500}
        );
    }
}