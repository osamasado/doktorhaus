// app/[slug]/page.tsx
import type { Metadata } from 'next'

import { notFound } from 'next/navigation';
import { getPageBySlug } from '@/lib/controllers/pageController';
import {SectionRendererComponent } from "@/components/frontend/SectionRenderer";
import processSection from "@/utils/sectionProcessor";

interface PageParams {
    params: Promise<{ slug: string }>;
}

// Generate metadata
export async function generateMetadata({ params }: PageParams) : Promise<Metadata> {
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
            {page.sections?.map(async (section, index) => {
                if (!section) return null;

                // Process section data based on type
                const processedSection = await processSection(section);
                if (!processedSection) return null;

                return (
                    <SectionRendererComponent
                        key={`section-${index}-${section.id || section.type}`}
                        section={processedSection}
                    />
                );
            })}
        </div>
    );
}