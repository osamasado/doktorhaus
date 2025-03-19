"use client"; // Required for client-side interactivity

import React, { useEffect, useState } from "react";

interface MenuItem {
    id: number;
    label: string;
    link: string;
}

interface HeaderProps {
    sloganText: string;
    textColor: string;
    backgroundColor: string;
    logoImage: string | null;
    backgroundImage: string | null;
    menuId: number | null; // ID of the menu to display
}

const Header: React.FC<HeaderProps> = ({
                                           sloganText,
                                           textColor,
                                           backgroundColor,
                                           logoImage,
                                           backgroundImage,
                                           menuId,
                                       }) => {
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [loading, setLoading] = useState(true); // Loading state for menu items

    // Fetch menu items when menuId changes
    useEffect(() => {
        const fetchMenuItems = async () => {
            if (menuId) {
                try {
                    setLoading(true);
                    const id = menuId;
                    const response = await fetch(`/api/menus/${id}/items`);
                    if (!response.ok) {
                        throw new Error("Failed to fetch menu items");
                    }
                    const data = await response.json();
                    setMenuItems(data);
                } catch (error) {
                    console.error("Failed to fetch menu items:", error);
                } finally {
                    setLoading(false);
                }
            }
        };

        fetchMenuItems();
    }, [menuId]);

    return (
        <header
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
                <div className="flex items-center">
                    {logoImage && <img src={logoImage} alt="Logo" className="h-10 mr-2" />}
                    <span className="text-lg font-semibold">{sloganText}</span>
                </div>

                {/* Navigation Menu */}
                <nav>
                    {loading ? (
                        <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500"></div>
                    ) : (
                        <ul className="flex space-x-4">
                            {menuItems.map((item) => (
                                <li key={item.id}>
                                    <a href={item.link} className="hover:underline">
                                        {item.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    )}
                </nav>
            </div>
        </header>
    );
};

export default Header;