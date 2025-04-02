'use server';

import { notFound } from "next/navigation";
import { getHomePage } from "@/lib/controllers/pageController";
import SectionRenderer from "@/components/frontend/SectionRenderer";
import { getSlides } from "@/lib/controllers/productController";
import { Section, SectionType } from '@/types/sections';
import prisma from "@/lib/prisma/prisma";

// Generate static paths at build time
export async function generateStaticParams() {
    const pages = await prisma.page.findMany({
        select: { link: true }
    });

    return pages.map((page) => ({
        slug: page.link === '/' ? 'home' : page.link.slice(1)
    }));
}

const HomePage = async () => {
    const page = await getHomePage();

    if (!page) {
        return notFound();
    }

    return (
        <div className="text-center">
            {page.sections?.map(async (section, index) => {
                if (!section) return null;

                // Process section data based on type
                const processedSection = await processSection(section);
                if (!processedSection) return null;

                return (
                    <section
                        key={section.id || `section-${index}`}
                        className={`mb-12 section-${section.type}`}
                    >
                        <SectionRenderer
                            section={processedSection}
                        />
                    </section>
                );
            })}
        </div>
    );
};

// Helper function to process different section types
async function processSection(section: any): Promise<Section | null> {
    try {
        switch (section.type) {
            case 'DYNAMIC_SLIDER':
                const slides = await getSlides();
                return {
                    type: 'DYNAMIC_SLIDER',
                    id: section.id,
                    title: section.title || '',
                    slides: slides,
                    showPagination: section.showPagination ?? true
                } as SliderSection;

            case 'SIMPLE_TEXT':
                // console.log(' section.content.text',  section.content.text);
                return {
                    type: 'SIMPLE_TEXT',
                    id: section.id,
                    title: section.title || '',
                    content: section.content.text || ''
                } as SimpleTextSection;

            // Add cases for other section types
            case 'LONG_TEXT':
                console.log(' section.content.text',  section.content.text);
                return {
                    type: 'LONG_TEXT',
                    id: section.id,
                    title: section.title || '',
                    content: section.content.text || ''
                } as LongTextSection;
            case 'IMAGE':
            case 'TEXT_IMAGE':
            case 'IMAGE_TEXT':
            case 'SERVICES_SECTION':
                // Process these types similarly
                return {
                    ...section,
                    id: section.id,
                    type: section.type
                } as Section;

            default:
                console.warn(`Unknown section type: ${section.type}`);
                return null;
        }
    } catch (error) {
        console.error(`Error processing section ${section.id}:`, error);
        return null;
    }
}

export default HomePage;