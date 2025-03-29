'use client';

import { LayoutProvider } from "@/components/providers/LayoutProvider";
import LayoutContent from "@/components/layout/LayoutContent";


export default function RootLayout({
                                       children,
                                   }: {
    children: React.ReactNode;
}) {
    return (
        <LayoutProvider>
            <LayoutContent>{children}</LayoutContent>
        </LayoutProvider>
    );
}
