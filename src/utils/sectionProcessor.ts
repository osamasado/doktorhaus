// Helper function to process different section types
import {getSlides} from "@/lib/controllers/productController";
import {ImageSection, ServicesSection} from "@/lib/types/sections";

export async function processSection(section: any): Promise<Section | null> {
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
                return {
                    type: 'LONG_TEXT',
                    id: section.id,
                    title: section.title || '',
                    content: section.content.text || ''
                } as LongTextSection;
            case 'IMAGE':
                return {
                    ...section,
                    id: section.id,
                    type: section.type,
                    imageUrl: section.content.imageUrl,
                    altText: section.content.altText,
                } as ImageSection;
            case 'TEXT_IMAGE':
                return {
                    ...section,
                    id: section.id,
                    type: section.type,
                    content: section.content.text,
                    imageUrl: section.content.imageUrl,
                    altText: section.content.altText,
                    textAlignment: 'left',
                    reverse: false,
                } as TextImageSection;
            case 'IMAGE_TEXT':
                return {
                    ...section,
                    id: section.id,
                    type: section.type,
                    content: section.content.text,
                    imageUrl: section.content.imageUrl,
                    altText: section.content.altText,
                    textAlignment: 'left',
                    reverse: true,
                } as TextImageSection;
            case 'SERVICES_SECTION':
                const services = section.content.services;
                return {
                    ...section,
                    id: section.id,
                    type: section.type,
                    services: services,
                } as ServicesSection;

            default:
                console.warn(`Unknown section type: ${section.type}`);
                return null;
        }
    } catch (error) {
        console.error(`Error processing section ${section.id}:`, error);
        return null;
    }
}

export default processSection
