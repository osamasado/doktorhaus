'use client';

import { Section } from '@/types/sections';
import dynamic from 'next/dynamic';

const componentMap: Record<Section['type'], React.ComponentType<Section>> = {
    DYNAMIC_SLIDER: dynamic(() => import('./SliderSection'), {
        ssr: false,
        loading: () => <div>Loading slider...</div>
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