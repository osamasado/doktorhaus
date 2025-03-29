"use client";

import React from "react";
import {useLayout} from "@/components/providers/LayoutProvider";
import Link from "next/link"; // Import Next.js Link component
import "@/styles/frontend/header.css"

const Header = () => {
    const {header} = useLayout();
    const {sloganText, textColor, backgroundColor, logoImage, backgroundImage, menuItems} = header;

    return (
        <header
            style={{
                color: textColor,
                backgroundColor: backgroundColor,
                backgroundImage: backgroundImage ? `url(${backgroundImage})` : "none",
                backgroundSize: "cover",
                backgroundPosition: "center",
            }}
        >
            {logoImage && (
                <Link href="/">
                    <img
                        src={logoImage}
                        alt="Logo"
                        className="mr-2 cursor-pointer hover:opacity-80 transition-opacity"
                    />
                </Link>
            )}
            <div>
                <h1>{sloganText}</h1>
                <nav>
                    <ul className="flex space-x-4 list-unstyled">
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
        </header>
    );
};

export default Header;