// types/sections.ts
import type { JsonValue } from '@prisma/client/runtime/library';
export type SectionType =
    | 'DYNAMIC_SLIDER'
    | 'SIMPLE_TEXT'
    | 'LONG_TEXT'
    | 'IMAGE'
    | 'TEXT_IMAGE'
    | 'IMAGE_TEXT'
    | 'SERVICES_SECTION';

export interface RawSection {
    type: string;
    id: number;
    title?: string;
    content?: JsonValue;
    showPagination?: boolean;
    autoplay?: boolean;
    loop?: boolean;
    autoplaySpeed?: number;
    showNavigation?: boolean;
    services?: Service[]; // Replace with proper service type
    className?: string;
    textAlignment?: 'left' | 'center' | 'right';
}

export interface BaseSection {
    id: string;
    type: SectionType;
    title: string;
    className?: string;
}

// Common interfaces
export interface SlideItem {
    id: string;
    image: string;
    title: string;
    description: string;
}

export interface Service {
    id: number;
    title: string;
    shortDescription: string | null;
    longDescription: string | null;
    imageUrl: string | null;
    imageAltText: string | null;
    sectionId: number;
}

// Section-specific interfaces
export interface SliderSection extends BaseSection {
    type: 'DYNAMIC_SLIDER';
    slides: SlideItem[];
    showPagination?: boolean;
    autoplay?: boolean;
    loop?: boolean;
    autoplaySpeed?: number;
    showNavigation?: boolean;
}

export interface SimpleTextSection extends BaseSection {
    type: 'SIMPLE_TEXT';
    content: string;
    textAlignment?: 'left' | 'center' | 'right';
}

export interface LongTextSection extends BaseSection {
    type: 'LONG_TEXT';
    content: string;
    showReadMore?: boolean;
    textAlignment?: 'left' | 'center' | 'right';
}

export interface ImageSection extends BaseSection {
    type: 'IMAGE';
    imageUrl: string;
    altText: string;
    caption?: string;
}

export interface TextImageSection extends BaseSection {
    type: 'TEXT_IMAGE' | 'IMAGE_TEXT';
    content: string;
    imageUrl: string;
    altText: string;
    textAlignment?: 'left' | 'center' | 'right';
    reverse?: boolean;
}

export interface ServicesSection extends BaseSection {
    type: 'SERVICES_SECTION';
    services: Service[];
}

export type Section =
    | SliderSection
    | SimpleTextSection
    | LongTextSection
    | ImageSection
    | TextImageSection
    | ServicesSection;


export interface ImageSlideItem {
    id: number;
    title: string;
    image: string;
}

export interface Document {
    id: number;
    productId: number;
    url: string;
    size?: string;
    type?: string;
}

export interface ProductDocumentRendererProps {
    documents: Document[];
}

export interface ImageSliderProps {
    slides: ImageSlideItem[];
    autoplay?: boolean;
    autoplaySpeed?: number;
    showNavigation?: boolean;
    showPagination?: boolean;
    className?: string;
}



