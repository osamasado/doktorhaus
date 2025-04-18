"use client";

import React from "react";
import { useLayout } from "@/components/providers/LayoutProvider";
import { FaFacebook, FaInstagram, FaTwitter, FaLinkedin, FaPhone, FaEnvelope } from "react-icons/fa";
import Link from "next/link";

const Footer = () => {
    const { footer } = useLayout();
    const {
        text,
        textColor,
        backgroundColor,
        backgroundImage,
        socialLinks,
        menuItems,
        contactInfo
    } = footer || {};

    return (
        <footer
            className={` header-gradient
                p-4 border-t-4 border-[#7EA0B5] relative
                ${backgroundColor ? '' : 'bg-[#D0E4EB]'}
                ${textColor ? '' : 'text-[#3B5061]'}
            `}
            style={{
                color: textColor || undefined,
                backgroundColor: backgroundColor || undefined,
                backgroundImage: backgroundImage ? `url(${backgroundImage})` : undefined,
                backgroundSize: "cover",
                backgroundPosition: "center",
            }}
        >
            <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                {/* Social Links - Left */}
                <div className="flex space-x-6 order-1 md:order-none">
                    {socialLinks.facebook && (
                        <Link
                            href={socialLinks.facebook}
                            className="hover:opacity-75 transition-opacity duration-200 text-white"
                            aria-label="Facebook"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <FaFacebook className="w-6 h-6 hover:text-[#3B5061]" />
                        </Link>
                    )}
                    {socialLinks.instagram && (
                        <Link
                            href={socialLinks.instagram}
                            className="hover:opacity-75 transition-opacity duration-200 text-white"
                            aria-label="Instagram"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <FaInstagram className="w-6 h-6 hover:text-[#3B5061]" />
                        </Link>
                    )}
                    {socialLinks.twitter && (
                        <Link
                            href={socialLinks.twitter}
                            className="hover:opacity-75 transition-opacity duration-200 text-white"
                            aria-label="Twitter"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <FaTwitter className="w-6 h-6 hover:text-[#3B5061]" />
                        </Link>
                    )}
                    {socialLinks.linkedin && (
                        <Link
                            href={socialLinks.linkedin}
                            className="hover:opacity-75 transition-opacity duration-200 text-white"
                            aria-label="LinkedIn"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <FaLinkedin className="w-6 h-6 hover:text-[#3B5061]" />
                        </Link>
                    )}
                </div>

                {/* Text - Center */}
                <div className="text-center order-2 text-sm md:text-base">
                    {text}
                </div>

                {/* Navigation Menu - Right */}
                <nav className="order-3 md:order-none">
                    <ul className="flex flex-wrap justify-center gap-4 md:gap-6 list-none">
                        {menuItems.map((item) => (
                            <li key={item.id}>
                                <Link
                                    href={item.link}
                                    className="hover:underline whitespace-nowrap transition-colors duration-200 hover:text-[#3B5061]"
                                >
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>

            {/* Contact Info - Bottom right corner */}
            <div className="flex justify-end space-x-4 text-xs md:text-sm">
                {contactInfo?.phone && (
                    <div className="flex items-center">
                        <FaPhone className="w-3 h-3 mr-1" />
                        <Link
                            href={`tel:${contactInfo.phone.replace(/\s/g, '')}`}
                            className="hover:underline whitespace-nowrap text-white"
                        >
                            {contactInfo.phone}
                        </Link>
                    </div>
                )}
                {contactInfo?.email && (
                    <div className="flex items-center">
                        <FaEnvelope className="w-3 h-3 mr-1" />
                        <Link
                            href={`mailto:${contactInfo.email}`}
                            className="hover:underline whitespace-nowrap text-white"
                        >
                            {contactInfo.email}
                        </Link>
                    </div>
                )}
            </div>
        </footer>
    );
};

export default Footer;