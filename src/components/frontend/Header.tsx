"use client";

import React, { useState } from "react";
import { useLayout } from "@/components/providers/LayoutProvider";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
// import {HeaderProps}  from "@/lib/types/layout/";

// Import icons from react-icons (you can choose different ones if you prefer)
import {
    FiHome,
    FiInfo,
    FiBriefcase,
    FiMail,
    FiUser
} from "react-icons/fi";

import { BsBuildingFill, BsInfoCircle } from "react-icons/bs";
import { GrAnnounce } from "react-icons/gr";

const iconMap = {
    home: <FiHome className="mr-2" />,
    about: <FiInfo className="mr-2" />,
    services: <FiBriefcase className="mr-2" />,
    contact: <FiMail className="mr-2" />,
    account: <FiUser className="mr-2" />,
    project: <BsBuildingFill className="mr-2" />,
    blog: <GrAnnounce className="mr-2" />,
    impressum: <BsInfoCircle className="mr-2" />,
};

const getIconForLabel = (label: string) => {
    const lowerLabel = label.toLowerCase();
    if (lowerLabel.includes('home')) return iconMap.home;
    if (lowerLabel.includes('über uns')) return iconMap.about;
    if (lowerLabel.includes('unsere dienstleistungen') || lowerLabel.includes('work')) return iconMap.services;
    if (lowerLabel.includes('kontakt')) return iconMap.contact;
    if (lowerLabel.includes('aktuelle projekte')) return iconMap.project;
    if (lowerLabel.includes('blog')) return iconMap.blog;
    if (lowerLabel.includes('datenschutz und impressum')) return iconMap.impressum;
    return <FiUser className="mr-2" />; // Default icon
};

const Header = () => {
    const { header } = useLayout();
    const pathname = usePathname();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { sloganText, textColor, backgroundColor, logoImage, backgroundImage, menuItems } = header || {};

    const toggleMobileMenu = () => {
        setMobileMenuOpen(!mobileMenuOpen);
    };

    return (
        <header
            className={`header-gradient 
        bg-[#D0E4EB] text-[#3B5061] flex flex-col md:flex-row
        items-start md:items-center justify-between relative z-10
        border-b-4 border-[#7EA0B5]
        ${backgroundColor ? '' : ''}
      `}
            style={{
                color: textColor || undefined,
                backgroundColor: backgroundColor || undefined,
                backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined,
                backgroundSize: "cover",
                backgroundPosition: "center",
            }}
        >
            {/* Logo - always on left */}
            {logoImage && (
                <Link href="/" className="hover:opacity-80 transition-opacity duration-200 mr-5">
                    <Image
                        src={logoImage}
                        width={500}
                        height={300}
                        alt="Doktorhaus GmbH"
                        className="max-h-[165px] w-auto"
                    />
                </Link>
            )}

            {/* Right side container (slogan + nav) */}
            <div className="flex-1 flex flex-col w-full md:w-auto">
                {/* Mobile top row (slogan + hamburger) */}
                <div className="md:hidden flex items-center justify-between w-full">
                    {sloganText && (
                        <h1 className="text-sm font-semibold">{sloganText}</h1>
                    )}
                    <button
                        className="p-2 rounded-md focus:outline-none"
                        onClick={toggleMobileMenu}
                        aria-label="Toggle menu"
                    >
                        <svg
                            className="w-6 h-6"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            {mobileMenuOpen ? (
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            ) : (
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                            )}
                        </svg>
                    </button>
                </div>

                {/* Desktop Slogan */}
                {sloganText && (
                    <h1 className="hidden md:block text-xl text-center font-bold mb-2">
                        {sloganText}
                    </h1>
                )}

                {/* Desktop Navigation */}
                <nav className="hidden md:block py-2 border-t-2 border-[#7EA0B5]">
                    <ul className="flex space-x-5 list-none">
                        {menuItems.map((item) => (
                            <li key={item.id} className="flex items-center">
                                <Link
                                    href={item.link}
                                    className={`
                    text-white hover:text-[#3B5061] transition-colors duration-300 px-3 py-2 rounded-md
                    ${pathname === item.link ? 'text-[#3B5061] font-bold underline' : ''}
                    flex items-center
                  `}
                                >
                                    {getIconForLabel(item.label)}
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* Mobile Navigation */}
                {mobileMenuOpen && (
                    <nav className="w-full md:hidden mt-4 py-2">
                        <ul className="flex flex-col items-center space-y-3 list-none">
                            {menuItems.map((item) => (
                                <li key={item.id} className="w-full text-center">
                                    <Link
                                        href={item.link}
                                        onClick={toggleMobileMenu}
                                        className={`
                      block w-full text-[#7EA0B5] hover:text-[#3B5061] transition-colors duration-300 px-3 py-2 rounded-md
                      ${pathname === item.link ? 'text-[#3B5061] font-bold' : ''}
                      flex items-center justify-center
                    `}
                                    >
                                        {getIconForLabel(item.label)}
                                        {item.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </nav>
                )}
            </div>
        </header>
    );
};

export default Header;