'use client';

import { Section } from '@/types/sections';
import dynamic from 'next/dynamic';

const componentMap: Record<Section['type'], React.ComponentType<Section>> = {
    DYNAMIC_SLIDER: dynamic(() => import('./SliderSection'), {
        ssr: false,
        loading: () => <div className="text-center">
            <div className="animate-pulse space-y-4">
                {/* Title placeholder */}
                <div className="h-10 bg-gray-200 rounded w-1/2 mx-auto"></div>

                {/* Description placeholder */}
                <div className="h-5 bg-gray-200 rounded w-3/4 mx-auto"></div>

                {/* Sections placeholder */}
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="space-y-2">
                        <div className="h-7 bg-gray-200 rounded w-1/3 mx-auto"></div>
                        <div className="h-20 bg-gray-200 rounded w-full"></div>
                    </div>
                ))}
            </div>
        </div>
    }),
    SIMPLE_TEXT: dynamic(() => import('./SimpleTextSection')),
    LONG_TEXT: dynamic(() => import('./LongTextSection')),
    SERVICES_SECTION: dynamic(() => import('./ServicesSection')),
    IMAGE: dynamic(() => import('./ImageSection')),
    TEXT_IMAGE: dynamic(() => import('./TextImageSection')),
    IMAGE_TEXT: dynamic(() => import('./TextImageSection')),
};

export default function SectionRenderer({ section }: { section: Section }) {
    const Component = componentMap[section.type];
    if (!Component) {
        console.warn(`No component found for section type: ${section.type}`);
        return null;
    }

    return <Component {...section} />;
}