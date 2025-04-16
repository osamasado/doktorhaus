// utils/sectionProcessor.ts
import { getSlides } from "@/lib/controllers/productController";
import type { JsonValue } from '@prisma/client/runtime/library';
import type {
    Section,
    SliderSection,
    SimpleTextSection,
    LongTextSection,
    ImageSection,
    TextImageSection,
    ServicesSection,
    RawSection,
    Service
} from "@/lib/types/sections";

// Helper to safely extract content values
function getContentValue(content: JsonValue | undefined, key: string): string {
    if (!content || typeof content !== 'object') return '';
    const contentObj = content as Record<string, unknown>;
    return contentObj[key] ? String(contentObj[key]) : '';
}

export async function processSection(rawSection: RawSection): Promise<Section | null> {
    try {
        // Base properties common to all sections
        const baseSection = {
            id: String(rawSection.id),
            title: rawSection.title || '',
            className: rawSection.className || ''
        };

        switch (rawSection.type) {
            case 'DYNAMIC_SLIDER': {
                const slides = await getSlides();

                return {
                    ...baseSection,
                    type: 'DYNAMIC_SLIDER',
                    slides,
                    showPagination: rawSection.showPagination ?? true,
                    autoplay: rawSection.autoplay ?? false,
                    loop: rawSection.loop ?? false,
                    autoplaySpeed: rawSection.autoplaySpeed ?? 3000,
                    showNavigation: rawSection.showNavigation ?? true
                } satisfies SliderSection;
            }

            case 'SIMPLE_TEXT': {
                return {
                    ...baseSection,
                    type: 'SIMPLE_TEXT',
                    content: getContentValue(rawSection.content, 'text')
                } satisfies SimpleTextSection;
            }

            case 'LONG_TEXT': {
                return {
                    ...baseSection,
                    type: 'LONG_TEXT',
                    content: getContentValue(rawSection.content, 'text')
                } satisfies LongTextSection;
            }

            case 'IMAGE': {
                return {
                    ...baseSection,
                    type: 'IMAGE',
                    imageUrl: getContentValue(rawSection.content, 'imageUrl'),
                    altText: getContentValue(rawSection.content, 'altText')
                } satisfies ImageSection;
            }

            case 'TEXT_IMAGE': {
                return {
                    ...baseSection,
                    type: 'TEXT_IMAGE',
                    content: getContentValue(rawSection.content, 'text'),
                    imageUrl: getContentValue(rawSection.content, 'imageUrl'),
                    altText: getContentValue(rawSection.content, 'altText'),
                    textAlignment: rawSection.textAlignment || 'left',
                    reverse: false
                } satisfies TextImageSection;
            }

            case 'IMAGE_TEXT': {
                return {
                    ...baseSection,
                    type: 'IMAGE_TEXT',
                    content: getContentValue(rawSection.content, 'text'),
                    imageUrl: getContentValue(rawSection.content, 'imageUrl'),
                    altText: getContentValue(rawSection.content, 'altText'),
                    textAlignment: rawSection.textAlignment || 'left',
                    reverse: true
                } satisfies TextImageSection;
            }

            case 'SERVICES_SECTION': {
                // Validate and transform services if needed
                const services: Service[] = (rawSection.services || []).map(service => ({
                    id: service.id,
                    title: service.title || '',
                    shortDescription: service.shortDescription || '',
                    longDescription: service.longDescription || '',
                    imageUrl: service.imageUrl || '',
                    imageAltText: service.imageAltText || '',
                    sectionId: service.sectionId
                }));

                return {
                    ...baseSection,
                    type: 'SERVICES_SECTION',
                    services
                } satisfies ServicesSection;
            }

            default: {
                console.warn(`Unknown section type: ${rawSection.type}`);
                return null;
            }
        }
    } catch (error) {
        console.error(`Error processing section ${rawSection.id}:`, error);
        return null;
    }
}

export default processSection;