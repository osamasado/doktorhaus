'use client'; // Ensure this is client-side code

import React, { useState, useEffect } from 'react';
import { FaTachometerAlt, FaUsers, FaBox, FaCog, FaSignOutAlt, FaList, FaPager } from 'react-icons/fa'; // Arrow Icons
import { TfiLayoutMediaOverlayAlt } from 'react-icons/tfi';
import { usePathname, useRouter } from 'next/navigation'; // Use this for path in App Router
import styles from '../../styles/admin.module.css';
import { Container, Row, Col, Nav, Breadcrumb } from 'react-bootstrap';

interface AdminLayoutProps {
    children: React.ReactNode;
    token: string | null;
}

export default function AdminLayout({ children, token }: AdminLayoutProps) {
    const [breadcrumb, setBreadcrumb] = useState<any[]>([]); // State for breadcrumb
    const [isLoggedIn] = useState(!!token); // Check if the user is logged in
    const pathname = usePathname(); // Get current path using usePathname from next/navigation
    const router = useRouter();

    // Set the breadcrumb from pathname
    useEffect(() => {
        const path = pathname.split('/').filter(Boolean); // Split path and filter out empty strings
        const breadcrumbItems = path.map((segment, index) => {
            const isLast = index === path.length - 1;
            return {
                name: segment.charAt(0).toUpperCase() + segment.slice(1), // Capitalize the first letter for breadcrumb
                link: `/${path.slice(0, index + 1).join('/')}`, // Generate link for each segment
                isLast,
            };
        });
        setBreadcrumb(breadcrumbItems); // Set breadcrumb state when path changes
    }, [pathname]); // Re-run when pathname changes

    // Handle logout
    const handleLogout = async () => {
        try {
            const response = await fetch('/api/auth/logout', {
                method: 'POST',
                credentials: 'include', // Include cookies in the request
            });

            if (response.ok) {
                // Redirect to login page after successful logout
                await router.push('/login');
            } else {
                console.error('Failed to log out:', await response.json());
            }
        } catch (error) {
            console.error('Error during logout:', error);
        }
    };

    return (
        <div className="min-h-screen flex flex-col">
            {/* Header */}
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

            {/* Main Content Area */}
            <div className="flex flex-1">
                {/* Sidebar */}
                <div className="bg-gray-800 text-white w-44">
                    {/* Sidebar Links */}
                    <Nav className="flex-column p-3">
                        {/* Sidebar Links */}
                        <Nav.Link href="/admin" className={`text-white d-flex align-items-center ${styles.navLink}`}>
                            <FaTachometerAlt className="me-2" />
                            <span>Dashboard</span>
                        </Nav.Link>
                        {/* New Link for Menu Management */}
                        <Nav.Link href="/admin/menu" className={`text-white d-flex align-items-center ${styles.navLink}`}>
                            <FaList className="me-2" /> {/* Use an appropriate icon, e.g., FaList for menus */}
                            <span>Menus</span>
                        </Nav.Link>
                        {/* New Link for Header Management */}
                        <Nav.Link href="/admin/header" className={`text-white d-flex align-items-center ${styles.navLink}`}>
                            <TfiLayoutMediaOverlayAlt className="me-2 rotate-180" /> {/* Choose an appropriate icon */}
                            <span>Header</span>
                        </Nav.Link>
                        {/* New Link for Footer Management */}
                        <Nav.Link href="/admin/footer" className={`text-white d-flex align-items-center ${styles.navLink}`}>
                            <TfiLayoutMediaOverlayAlt className="me-2" /> {/* Choose an appropriate icon */}
                            <span>Footer</span>
                        </Nav.Link>
                        {/* New Link for Product Management */}
                        <Nav.Link href="/admin/products" className={`text-white d-flex align-items-center ${styles.navLink}`}>
                            <FaBox className="me-2" />
                            <span>Products</span>
                        </Nav.Link>
                        {/* New Link for Pages Management */}
                        <Nav.Link href="/admin/pages" className={`text-white d-flex align-items-center ${styles.navLink}`}>
                            <FaPager className="me-2" />
                            <span>Pages</span>
                        </Nav.Link>
                        {/* New Link for Users Management */}
                        <Nav.Link href="/admin/users" className={`text-white d-flex align-items-center ${styles.navLink}`}>
                            <FaUsers className="me-2" />
                            <span>Users</span>
                        </Nav.Link>
                        <Nav.Link href="/admin/settings" className={`text-white d-flex align-items-center ${styles.navLink}`}>
                            <FaCog className="me-2" />
                            <span>Settings</span>
                        </Nav.Link>


                        {/* Divider */}
                        <hr className="text-white my-3" />

                        {/* Logout Button */}
                        {isLoggedIn && (
                            <Nav.Link
                                onClick={handleLogout}
                                className={`text-white d-flex align-items-center ${styles.navLink}`}
                                style={{ cursor: 'pointer' }}
                            >
                                <FaSignOutAlt className="me-2" />
                                <span>Logout</span>
                            </Nav.Link>
                        )}
                    </Nav>
                </div>

                {/* Content Area */}
                <div className="flex-1 p-6 bg-white">
                    {children}
                </div>
            </div>
        </div>
    );
}