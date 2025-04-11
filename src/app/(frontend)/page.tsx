'use server';

import { notFound } from "next/navigation";
import {getHomePage, getPageBySlug} from "@/lib/controllers/pageController";
import SectionRenderer from "@/components/frontend/SectionRenderer";
import prisma from "@/lib/prisma/prisma";
import { processSection } from '@/utils/sectionProcessor';

// Generate metadata
export async function generateMetadata() : Promise<Metadata> {

    const page = await getHomePage();

    return {
        title: page?.title || 'Default Title',
        description: page?.description || 'Default Description',
    };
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
                    <SectionRenderer section={processedSection} />
                );
            })}
        </div>
    );
};


export default HomePage;