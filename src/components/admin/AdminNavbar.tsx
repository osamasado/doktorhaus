// src/components/admin/AdminNavbar.tsx
'use client';

import { usePathname } from 'next/navigation';

export default function AdminNavbar() {
    const pathname = usePathname();

    // Generate breadcrumb from pathname
    const breadcrumb = pathname.split('/')
        .filter(Boolean)
        .map((segment, index, array) => {
            const isLast = index === array.length - 1;
            return {
                name: segment.charAt(0).toUpperCase() + segment.slice(1),
                link: `/${array.slice(0, index + 1).join('/')}`,
                isLast
            };
        });

    return (
        <header className="shadow-md p-4 bg-gray-800 text-white">
            <div className="container mx-auto flex justify-between items-center">
                {/* Logo */}
                <div className="text-xl font-bold w-44">Logo</div>

                {/* Breadcrumb */}
                <nav className="flex" aria-label="Breadcrumb">
                    <ol className="flex space-x-2">
                        {breadcrumb.map((crumb, index) => (
                            <li key={index} className="flex items-center">
                                {crumb.isLast ? (
                                    <span className="text-gray-500">{crumb.name}</span>
                                ) : (
                                    <a
                                        href={crumb.link}
                                        className="text-blue-500 hover:text-blue-700"
                                    >
                                        {crumb.name}
                                    </a>
                                )}
                                {!crumb.isLast && <span className="mx-2 text-gray-400">/</span>}
                            </li>
                        ))}
                    </ol>
                </nav>
            </div>
        </header>
    );
}