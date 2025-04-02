// app/products/[id]/page.tsx
import type { Metadata, ResolvingMetadata } from 'next'

import { notFound } from 'next/navigation';
import {getProductById} from "@/lib/controllers/productController";
import ImageSlider from "@/components/frontend/ImageSlider";
import RichTextRenderer from "@/components/frontend/RichTextRenderer";
import ProductDocumentRenderer from "@/components/frontend/ProductDocumentRenderer";
import React from "react";
import ProductUnitsSection from "@/components/frontend/ProductUnitsSection";

interface ProductPageParams {
    params: Promise<{ id: string }>;
}

// Generate metadata
export async function generateMetadata({ params }: ProductPageParams, parent: ResolvingMetadata) : Promise<Metadata> {
    const { id } = await params;

    const product = await getProductById(id);

    return {
        title: product?.title || 'Default Title',
        description: product?.shortDescription || 'Default Description',
    };
}

export default async function Page({ params }: ProductPageParams) {
    // Get the slug from params (automatically decoded by Next.js)
    // Safely get the slug with fallback
    const { id } = await params || null;

    // Fetch the product data
    const product = await getProductById(id);


    if (!product) {
        return notFound();
    }
    const slides: ImageSlideItem[] = product.images.map(image => ({
        id: image.id.toString(),
        title: product.title,
        image: image.url || '/public/default/slider/default-slide.jpg'
    }));


    const documents: Document[] = product.documents.map(docs => ({
        id: docs.id.toString(),
        productId: docs.productId.toString(),
        url: docs.url,
        size: docs.size,
        type: docs.type
    }));

    const units: ProductUnit[] = product.units.map(unit => ({
        id: unit.id.toString(),
        name: unit.name,
        description: unit.description,
        status: unit.status
    }));


    return (
        <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">{product.title}</h1>
            {/*{product.shortDescription && (*/}
            {/*    <p className="text-lg mb-8">{product.shortDescription}</p>*/}
            {/*)}*/}

            { (slides.length > 0) && (
                <section className="mb-12">
                    <ImageSlider slides={slides} ></ImageSlider>
                </section>
            )}

            <section className="bg-gray-50">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <RichTextRenderer content={product.description} />
                </div>
            </section>

            { (units.length > 0) && (
                <div className="container py-4">
                    <ProductUnitsSection units={units}></ProductUnitsSection>
                </div>
            )}

            { (documents.length > 0) && (
                <section className="mb-12">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                        <ProductDocumentRenderer documents={documents} ></ProductDocumentRenderer>
                    </div>
                </section>
            )}
        </div>
    );
}