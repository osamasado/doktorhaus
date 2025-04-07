'use client';

import { useLayout } from "@/components/providers/LayoutProvider";
import { Header, Footer } from "@/components/frontend";
import { usePathname } from 'next/navigation';

export default function LayoutContent({ children }: { children: React.ReactNode }) {
    const { header, footer, isLoading } = useLayout();
    const pathname = usePathname();

    return (
        <div className="flex flex-col min-h-screen">
            {/* Skeleton for Header */}
            {isLoading ? (
                <div className="h-20 bg-gray-200 animate-pulse"></div>
            ) : (
                header && <Header {...header} />
            )}

            <main key={pathname} className="flex-grow bg-gray-50">
                {children}
            </main>

            {/* Skeleton for Footer */}
            {isLoading ? (
                <div className="h-32 bg-gray-200 animate-pulse"></div>
            ) : (
                footer && <Footer {...footer} />
            )}
        </div>
    );
}