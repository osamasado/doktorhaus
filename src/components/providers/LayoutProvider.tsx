'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { getLayoutData } from '@/lib/controllers/layoutController';
import { LayoutData } from '@/lib/types/layout';

const LayoutContext = createContext<LayoutData | undefined>(undefined);

export function LayoutProvider({ children }: { children: React.ReactNode }) {
    const [layoutData, setLayoutData] = useState<Omit<LayoutData, 'isLoading'>>();
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setIsLoading(true);
                const data = await getLayoutData();
                setLayoutData({
                    header: data?.header || { menuItems: [] },
                    footer: {
                        ...data?.footer,
                        socialLinks: data?.footer?.socialLinks || {},
                        menuItems: data?.footer?.menuItems || [],
                        contactInfo: data?.footer?.contactInfo || {
                            phone: "+1 234 567 890",
                            email: "info@doktorhaus-gmbh.de"
                        },
                    }
                });
            } catch (error) {
                console.error('Failed to fetch layout data:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, []);

    const value = layoutData ? { ...layoutData, isLoading } : {
        header: { menuItems: [] },
        footer: {
            socialLinks: {},
            menuItems: [],
            contactInfo: {},
        },
        isLoading
    };

    return (
        <LayoutContext.Provider value={value}>
            {children}
        </LayoutContext.Provider>
    );
}

export const useLayout = () => {
    const context = useContext(LayoutContext);
    if (context === undefined) {
        throw new Error('useLayout must be used within a LayoutProvider');
    }
    return context;
};