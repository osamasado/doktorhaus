// components/frontend/SectionRenderer.tsx
import dynamic from 'next/dynamic';
import type {
    Section,
    SliderSection,
    SimpleTextSection,
    LongTextSection,
    ImageSection,
    TextImageSection,
    ServicesSection,
} from '@/lib/types/sections';

// Create a union of all section types
type AnySection =
    | SliderSection
    | SimpleTextSection
    | LongTextSection
    | ImageSection
    | TextImageSection
    | ServicesSection;

// Helper function to assert the correct props type
function renderSectionComponent(section: AnySection) {
    switch (section.type) {
        case 'DYNAMIC_SLIDER': {
            const Component = dynamic(() => import('./SliderSectionComponent'));
            return <Component {...section} />;
        }
        case 'SIMPLE_TEXT': {
            const Component = dynamic(() => import('./SimpleTextSectionComponent'));
            return <Component {...section} />;
        }
        case 'LONG_TEXT': {
            const Component = dynamic(() => import('./LongTextSectionComponent'));
            return <Component {...section} />;
        }
        case 'IMAGE': {
            const Component = dynamic(() => import('./ImageSectionComponent'));
            return <Component {...section} />;
        }
        case 'TEXT_IMAGE':
        case 'IMAGE_TEXT': {
            const Component = dynamic(() => import('./TextImageSectionComponent'));
            return <Component {...section} />;
        }
        case 'SERVICES_SECTION': {
            const Component = dynamic(() => import('./ServicesSectionComponent'));
            return <Component {...section} />;
        }
        default: {
            return null;
        }
    }
}

interface SectionRendererProps {
    section: Section;
}

export const SectionRendererComponent: React.FC<SectionRendererProps> = ({ section }) => {
    return renderSectionComponent(section as AnySection);
};