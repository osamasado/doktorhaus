"use client"; // Required for client-side interactivity

import React, {useEffect, useState} from "react";

interface MenuItem {
    id: number;
    label: string;
    url: string;
}

interface FooterProps {
    textColor: string;
    backgroundColor: string;
    backgroundImage: string | null;
    facebookUrl: string;
    instagramUrl: string;
    twitterUrl: string;
    linkedinUrl: string;
    menuId: number | null;
}

const Footer: React.FC<FooterProps> = ({
                                           textColor,
                                           backgroundColor,
                                           backgroundImage,
                                           facebookUrl,
                                           instagramUrl,
                                           twitterUrl,
                                           linkedinUrl,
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
                {/* Navigation Menu */}
                <div className="flex items-center">
                    <nav>
                        {loading ? (
                            <div
                                className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500"></div>
                        ) : (
                            <ul className="flex space-x-4">
                                {menuItems.map((item) => (
                                    <li key={item.id}>
                                        <a href={item.url} className="hover:underline">
                                            {item.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </nav>
                </div>
                <div className="flex space-x-4">
                    {facebookUrl && (
                        <a href={facebookUrl} className="hover:underline">
                            Facebook
                        </a>
                    )}
                    {instagramUrl && (
                        <a href={instagramUrl} className="hover:underline">
                            Instagram
                        </a>
                    )}
                    {twitterUrl && (
                        <a href={twitterUrl} className="hover:underline">
                            Twitter
                        </a>
                    )}
                    {linkedinUrl && (
                        <a href={linkedinUrl} className="hover:underline">
                            LinkedIn
                        </a>
                    )}
                </div>
            </div>
        </footer>
    );
};

export default Footer;