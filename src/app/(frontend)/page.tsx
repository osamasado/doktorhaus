'use server';

import { notFound } from "next/navigation";
import { getHomePage } from "@/lib/controllers/pageController";
import SectionRenderer from "@/components/frontend/SectionRenderer";
import prisma from "@/lib/prisma/prisma";
import { processSection } from '@/utils/sectionProcessor';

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
                    <SectionRenderer section={processedSection} />
                );
            })}
        </div>
    );
};


export default HomePage;