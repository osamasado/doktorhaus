// app/[slug]/page.tsx
import type { Metadata, ResolvingMetadata } from 'next'

import { notFound } from 'next/navigation';
import { getPageBySlug } from '@/lib/controllers/pageController';

interface PageParams {
    params: Promise<{ slug: string }>;
}

// Generate metadata
export async function generateMetadata({ params }: PageParams, parent: ResolvingMetadata) : Promise<Metadata> {
    const { slug } = await params || 'home';

    const page = await getPageBySlug(slug);

    return {
        title: page?.title || 'Default Title',
        description: page?.description || 'Default Description',
    };
}

export default async function Page({ params }: PageParams) {
    // Get the slug from params (automatically decoded by Next.js)
    // Safely get the slug with fallback
    const { slug } = await params || 'home';

    // Fetch the page data
    const page = await getPageBySlug(slug);


    if (!page) {
        return notFound();
    }

    return (
        <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">{page.title}</h1>
            {page.description && (
                <p className="text-lg mb-8">{page.description}</p>
            )}

            {page.sections?.map((section) => (
                <section key={section.id} className="mb-12">
                    <h2 className="text-2xl font-semibold mb-4">{section.title}</h2>
                    <div
                        className="prose max-w-none"
                        dangerouslySetInnerHTML={{ __html: section.content }}
                    />
                </section>
            ))}
        </div>
    );
}