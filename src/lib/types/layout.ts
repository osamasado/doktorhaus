// types/layout.ts
export interface SocialLinks {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    linkedin?: string;
}

export interface MenuItem {
    id: string;
    label: string;
    link: string;
}
export interface HeaderProps {
    sloganText?: string;
    textColor?: string;
    backgroundColor?: string;
    logoImage?: string;
    backgroundImage?: string;
    menuItems: MenuItem[];
}

export interface ContactInfo {
    phone?: string;
    email?: string;
}

export interface HeaderData {
    sloganText?: string;
    textColor?: string;
    backgroundColor?: string;
    logoImage?: string;
    backgroundImage?: string;
    menuItems: MenuItem[];
}

export interface FooterData {
    text?: string;
    textColor?: string;
    backgroundColor?: string;
    backgroundImage?: string;
    socialLinks: SocialLinks;
    menuItems: MenuItem[];
    contactInfo: ContactInfo;
}

export interface LayoutData {
    header: HeaderData;
    footer: FooterData;
    isLoading: boolean;
}