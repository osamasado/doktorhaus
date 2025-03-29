"use client";

import React from "react";
import { useLayout } from "@/components/providers/LayoutProvider";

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
            className="p-4"
            style={{
                color: textColor,
                backgroundColor: backgroundColor,
                backgroundImage: backgroundImage ? `url(${backgroundImage})` : "none",
                backgroundSize: "cover",
                backgroundPosition: "center",
            }}
        >
            <div className="container mx-auto flex justify-between items-center">
                <h6>{text}</h6>
                <div className="flex items-center">
                    <nav>
                        <ul className="flex space-x-4">
                            {menuItems.map((item) => (
                                <li key={item.id}>
                                    <a href={item.link} className="hover:underline">
                                        {item.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </nav>
                </div>
                <div className="flex space-x-4">
                    {socialLinks.facebook && (
                        <a href={socialLinks.facebook} className="hover:underline">
                            Facebook
                        </a>
                    )}
                    {socialLinks.instagram && (
                        <a href={socialLinks.instagram} className="hover:underline">
                            Instagram
                        </a>
                    )}
                    {socialLinks.twitter && (
                        <a href={socialLinks.twitter} className="hover:underline">
                            Twitter
                        </a>
                    )}
                    {socialLinks.linkedin && (
                        <a href={socialLinks.linkedin} className="hover:underline">
                            LinkedIn
                        </a>
                    )}
                </div>
            </div>
        </footer>
    );
};

export default Footer;