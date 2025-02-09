"use client"; // Mark this component as a Client Component

import React, { useEffect, useState } from "react";
import Header from "@/components/sections/Header";
import Footer from "@/components/sections/Footer";

interface HeaderData {
    sloganText: string;
    textColor: string;
    backgroundColor: string;
    logoImage: string | null;
    backgroundImage: string | null;
    menuId: number | null;
}

interface FooterData {
    textColor: string;
    backgroundColor: string;
    backgroundImage: string | null;
    facebookUrl: string;
    instagramUrl: string;
    twitterUrl: string;
    linkedinUrl: string;
    menuId: number | null;
}

interface LayoutProps {
    children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    const [headerData, setHeaderData] = useState<HeaderData | null>(null);
    const [footerData, setFooterData] = useState<FooterData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);

                // Fetch header data
                const headerResponse = await fetch("/api/header");
                const headerData: HeaderData = await headerResponse.json();
                setHeaderData(headerData);

                // Fetch footer data
                const footerResponse = await fetch("/api/footer");
                const footerData: FooterData = await footerResponse.json();
                setFooterData(footerData);
            } catch (error) {
                console.error("Failed to fetch data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
                <span className="ml-2 text-lg">Loading...</span>
            </div>
        );
    }

    return (
        <div className="flex flex-col min-h-screen">
            {/* Header */}
            {headerData && <Header {...headerData} />}

            {/* Main Content */}
            <main className="flex-grow p-4 bg-gray-50">{children}</main>

            {/* Footer */}
            {footerData && <Footer {...footerData} />}
        </div>
    );
};

export default Layout;