import prisma from "@/lib/prisma/prisma";
import {SlideItem} from "@/lib/types/sections";
import { stat } from 'fs/promises';
import { join } from 'path';


export async function getSlides(): Promise<SlideItem[]> {
    try {
        const products = await prisma.product.findMany({
            select: {
                id: true,
                title: true,
                shortDescription: true,
                sliderImage: true,
            }
        });

        const slides: SlideItem[] = products.map(product => ({
            id: product.id.toString(),
            title: product.title,
            description: product.shortDescription || '',
            image: product.sliderImage || '/public/default/slider/default-slide.jpg'
        }));

        return slides;
    } catch (error) {
        console.error('Failed to fetch slides:', error);
        throw new Error('Failed to fetch slides');
    }
}

export async function getProductById(id: string) {
    try {
        const product = await prisma.product.findUnique({
            where: {id: Number(id)},
            include: { images: true, documents: true, units: true },
        });
        if (!product) {
            throw new Error('Product not found');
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
        console.error('Error in getProductById:', error);
        throw error; // Re-throw the error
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