"use client";

import React from "react";
import { useLayout } from "@/components/providers/LayoutProvider";
import { FaFacebook, FaInstagram, FaTwitter, FaLinkedin } from "react-icons/fa";

const Footer = () => {
    const { footer } = useLayout();
    const {
        text,
        textColor,
        backgroundColor,
        backgroundImage,
        socialLinks,
        menuItems
    } = footer;

    return (
        <footer
            className="p-8"
            style={{
                color: textColor,
                backgroundColor: backgroundColor,
                backgroundImage: backgroundImage ? `url(${backgroundImage})` : "none",
                backgroundSize: "cover",
                backgroundPosition: "center",
            }}
        >
            <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                {/* Social Links - Left */}
                <div className="flex space-x-4 order-1 md:order-none">
                    {socialLinks.facebook && (
                        <a
                            href={socialLinks.facebook}
                            className="hover:opacity-75 transition-opacity"
                            aria-label="Facebook"
                        >
                            <FaFacebook className="w-6 h-6" />
                        </a>
                    )}
                    {socialLinks.instagram && (
                        <a
                            href={socialLinks.instagram}
                            className="hover:opacity-75 transition-opacity"
                            aria-label="Instagram"
                        >
                            <FaInstagram className="w-6 h-6" />
                        </a>
                    )}
                    {socialLinks.twitter && (
                        <a
                            href={socialLinks.twitter}
                            className="hover:opacity-75 transition-opacity"
                            aria-label="Twitter"
                        >
                            <FaTwitter className="w-6 h-6" />
                        </a>
                    )}
                    {socialLinks.linkedin && (
                        <a
                            href={socialLinks.linkedin}
                            className="hover:opacity-75 transition-opacity"
                            aria-label="LinkedIn"
                        >
                            <FaLinkedin className="w-6 h-6" />
                        </a>
                    )}
                </div>

                {/* Text - Center */}
                <div className="footer-text-container text-center order-2">
                    {text}
                </div>

                {/* Menu Items - Right */}
                <nav className="order-3 md:order-none">
                    <ul className="flex flex-wrap justify-center gap-4">
                        {menuItems.map((item) => (
                            <li key={item.id}>
                                <a
                                    href={item.link}
                                    className="hover:underline whitespace-nowrap"
                                >
                                    {item.label}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </footer>
    );
};

export default Footer;