export enum SectionType {
    SIMPLE_TEXT = "Simple Text",
    LONG_TEXT = "Long Text",
    IMAGE = "Image",
    TEXT_IMAGE = "Text(left) Image(right)",
    IMAGE_TEXT = "Image(left) Text(right)",
    DYNAMIC_SLIDER = "Dynamic Slider",
    SERVICES_SECTION = "Services",
}

// Define interfaces for each section type's content
export interface TextSectionContent {
    text: string;
}

export interface ImageSectionContent {
    imageUrl: string;
    altText: string;
}

export interface TextImageSectionContent {
    text: string;
    imageUrl: string;
    altText: string;
}

export interface ImageTextSectionContent {
    text: string;
    imageUrl: string;
    altText: string;
}

export interface VideoSectionContent {
    url: string;
    thumbnail: string;
}

export interface DynamicSliderSectionContent {
    type: string;
    dataSource: string;
}

// Union type for all possible content types
export type SectionContent =
    | TextSectionContent
    | ImageSectionContent
    | VideoSectionContent
    | TextImageSectionContent
    | ImageTextSectionContent
    | DynamicSliderSectionContent
    | ServiceSectionContent;

export type Section = {
    id: string;
    title: string;
    type: string;
    content: SectionContent;
    order: number;
};

export type FormData = {
    title: string;
    description: string;
    link: string;
    sections: Section[];
    sectionType: keyof typeof SectionType | null;
    sectionTitle: string;
    sectionOrder: number;
    dynamicSliderType: string;
    dynamicSliderSource: string;
};

export interface Service {
    id: string;
    title: string;
    shortDescription: string;
    longDescription: string;
    imageUrl: string;
    imageAltText: string;
}

export interface ServiceSectionContent {
    services: Service[];
}