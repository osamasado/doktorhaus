// app/products/[id]/page.tsx
import type { Metadata, ResolvingMetadata } from 'next'

import { notFound } from 'next/navigation';
import {getProductById} from "@/lib/api/products";
import ImageSlider from "@/components/frontend/ImageSlider";
import RichTextRenderer from "@/components/frontend/RichTextRenderer";
import Image from 'next/image';
import ReactMarkdown from 'react-markdown';
import ProductDocumentRenderer from "@/components/frontend/ProductDocumentRenderer";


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

    console.log('Osama',  product.documents);

    const documents: Document[] = product.documents.map(docs => ({
        id: docs.id.toString(),
        productId: docs.productId.toString(),
        url: docs.url,
        size: docs.size,
        type: docs.type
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