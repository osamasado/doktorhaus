'use client';

import { useLayout } from "@/components/providers/LayoutProvider";
import { Header, Footer } from "@/components/frontend";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { usePathname } from 'next/navigation';

export default function LayoutContent({ children }: { children: React.ReactNode }) {
    const { header, footer, isLoading } = useLayout();
    const pathname = usePathname();

    if (isLoading) {
        return (
            <div className="flex flex-col min-h-screen">
                <div className="flex-grow flex items-center justify-center">
                    <LoadingSpinner />
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col min-h-screen">
            {header && <Header {...header} />}
            <main key={pathname} className="flex-grow bg-gray-50">
                {children}
            </main>
            {footer && <Footer {...footer} />}
        </div>
    );
}