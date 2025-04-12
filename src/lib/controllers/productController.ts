import { NextResponse } from 'next/server'
import prisma from "@/lib/prisma/prisma";
import SlideItem from "@types";
import { stat } from 'fs/promises';
import { join } from 'path';

export async function getSlides() {
    try {
        const products = await prisma.product.findMany({
            select: {
                id: true,
                title: true,
                shortDescription: true,
                sliderImage: true, // Assuming this is your image field
            }
        });
        // Transform products into SlideItem array
        const slides: SlideItem[] = products.map(product => ({
            id: product.id.toString(),
            title: product.title,
            description: product.shortDescription || '', // Fallback for optional description
            image: product.sliderImage || '/public/default/slider/default-slide.jpg' // Fallback for missing image
        }));
        return slides
    } catch (error) {
        return NextResponse.json({ message: 'Failed to fetch products', error }, { status: 500 });
    }
}

export async function getProductById(id: string) {
    try {
        const product = await prisma.product.findUnique({
            where: {id: Number(id)},
            include: { images: true, documents: true, units: true },
        });
        if (!product) {
            return NextResponse.json(
                { error: 'Not found' },
                { status: 404 }
            );
        }

        // Enhance documents with file info
        const documentsWithMeta = await Promise.all(
            product.documents.map(async (doc) => {
                const filePath = join(process.cwd(), 'public', doc.url);
                try {
                    const stats = await stat(filePath);
                    return {
                        ...doc,
                        size: formatFileSize(stats.size),
                        type: getFileType(doc.url)
                    };
                } catch (error) {
                    console.error(`Error reading file ${doc.url}:`, error);
                    return {
                        ...doc,
                        size: 'Unknown',
                        type: 'FILE'
                    };
                }
            })
        );

        return({
            ...product,
            documents: documentsWithMeta
        });

    } catch (error) {
        return NextResponse.json(
            { message: 'Internal server error', error },
            { status: 500 }
        );
    }
}

function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function getFileType(filename: string): string {
    const extension = filename.split('.').pop()?.toLowerCase() || '';
    const typeMap: Record<string, string> = {
        pdf: 'PDF',
        doc: 'Word',
        docx: 'Word',
        xls: 'Excel',
        xlsx: 'Excel',
        jpg: 'Image',
        jpeg: 'Image',
        png: 'Image',
        // Add more mappings as needed
    };
    return typeMap[extension] || extension.toUpperCase();
}