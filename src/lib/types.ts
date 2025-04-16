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

export interface Page {
    id: number;
    title: string;
    description: string | null;
    sections: Section[];
    link: string;
}

export type Section = {
    id: number;
    title: string;
    type: string;
    content: SectionContent;
    order: number;
    services: Service[];
};

export interface Service {
    id: number;
    title: string;
    shortDescription: string;
    longDescription: string;
    imageUrl: string;
    imageAltText: string;
}

export interface ServiceSectionContent {
    services: Service[];
}

export interface Header {
    sloganText: string;
    textColor: string;
    backgroundColor: string;
    logoImage: string | null;
    backgroundImage: string | null;
    menuId: number | null;
}

export interface Footer {
    text: string;
    textColor: string;
    backgroundColor: string;
    backgroundImage: string | null;
    facebookUrl: string;
    instagramUrl: string;
    twitterUrl: string;
    linkedinUrl: string;
    menuId: number | null;
}

export interface MenuOption {
    id: number;
    label: string;
}

export interface PageContent {
    id: number;
    title: string;
    description: string | null;
    sections: Section[];
    link: string;
}

export type Unit = {
    id?: number;
    name: string;
    description?: string | null;
    status: 'AVAILABLE' | 'BOOKED';
    productId: number;
    createdAt?: string;
    updatedAt?: string;
};

export type UnitFormData = Omit<Unit, 'id' | 'createdAt' | 'updatedAt'>;

export type ProductUnit = {
    id: number;
    name: string;
    description: string | null;
    status: string;
};