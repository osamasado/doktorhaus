// types/sections.ts
export type SectionType =
    'DYNAMIC_SLIDER' |
    'SIMPLE_TEXT' |
    'LONG_TEXT' |
    'IMAGE' |
    'TEXT_IMAGE' |
    'IMAGE_TEXT' |
    'SERVICES_SECTION';

interface BaseSection {
    id: string;
    type: SectionType;
    title: string;
    className?: string;
}

export interface SlideItem {
    id: string;
    image: string;
    title: string;
    description: string;
}

export interface SliderSection extends BaseSection {
    type: 'DYNAMIC_SLIDER';
    slides: SlideItem[];
    showPagination?: boolean;
    autoplay?: boolean;
    loop?: boolean;
}

export interface SimpleTextSection extends BaseSection {
    type: 'SIMPLE_TEXT';
    title: string;
    content: string;
    textAlignment?: 'left' | 'center' | 'right';
}

export interface LongTextSection extends BaseSection {
    type: 'LONG_TEXT';
    content: string;
    showReadMore?: boolean;
}

export interface ImageSectionProps {
    title?: string;
    imageUrl: string;
    altText?: string;
}

export interface ImageSection extends BaseSection {
    type: 'IMAGE';
    imageUrl: string;
    altText: string;
    caption?: string;
}

export interface TextImageSectionProps {
    title?: string;
    content: string;
    imageUrl: string;
    altText: string;
    reverse?: boolean;
}

export interface TextImageSection extends BaseSection {
    type: 'TEXT_IMAGE';
    content: string;
    imageUrl: string;
    altText: string;
    reverse?: boolean;
}

export interface Service {
    id: string;
    title: string;
    shortDescription: string;
    longDescription: string;
    imageUrl: string;
    imageAltText: string;
}

export interface ServicesSectionProps {
    title?: string;
    slides?: Service[];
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


export interface SlideItem {
    id: string;
    image: string;
    title: string;
    description: string;
}

export interface SliderSection {
    type: string;
    title: string;
    slides: SlideItem[];
}

export interface SliderSectionProps {
    title?: string;
    slides?: SlideItem[];
    autoplay?: boolean;
    autoplaySpeed?: number;
    showNavigation?: boolean;
    showPagination?: boolean;
}

export interface ImageSlideItem {
    id: string;
    title: string;
    image: string;
}

export interface ImageSliderProps {
    slides?: ImageSlideItem[];
    autoplay?: boolean;
    autoplaySpeed?: number;
    showNavigation?: boolean;
    showPagination?: boolean;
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

export interface SimpleTextSectionProps {
    title: string;
    content: string;
    textAlignment?: 'left' | 'center' | 'right';
}

export interface LongTextSectionProps {
    title: string;
    content: string;
    textAlignment?: 'left' | 'center' | 'right';
}

export type ProductUnit = {
    id: string;
    name: string;
    description?: string | null;
    status: string;
};


