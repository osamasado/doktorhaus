'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { getLayoutData } from '@/lib/controllers/layoutController';

interface LayoutData {
    header: any;
    footer: any;
    isLoading: boolean;
}

const LayoutContext = createContext<LayoutData | undefined>(undefined);

export function LayoutProvider({ children }: { children: React.ReactNode }) {
    const [layoutData, setLayoutData] = useState<Omit<LayoutData, 'isLoading'>>();
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setIsLoading(true);
                const data = await getLayoutData();
                setLayoutData(data);
            } catch (error) {
                console.error('Failed to fetch layout data:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, []);

    const value = layoutData ? { ...layoutData, isLoading } : {
        header: null,
        footer: null,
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