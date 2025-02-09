'use client'; // Ensure this is client-side code

import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Nav, Breadcrumb } from 'react-bootstrap';
import { FaTachometerAlt, FaUsers, FaBox, FaCog, FaAngleLeft, FaAngleRight, FaSignOutAlt, FaList } from 'react-icons/fa'; // Arrow Icons
// import { TbLayoutBottombarCollapseFilled } from "react-icons/tb";
import { TfiLayoutMediaOverlayAlt } from "react-icons/tfi";

import { usePathname, useRouter } from 'next/navigation'; // Use this for path in App Router

import styles from '@/styles/admin.module.css';

interface AdminLayoutProps {
    children: React.ReactNode;
    token: string | null;
}

export default function AdminLayout({ children, token }: AdminLayoutProps) {
    const [isCollapsed, setIsCollapsed] = useState(false); // Sidebar collapse state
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

    // Toggle sidebar collapse
    const toggleSidebar = () => setIsCollapsed((prevState) => !prevState);

    // Handle logout
    const handleLogout = async () => {
        try {
            const response = await fetch('/api/auth/logout', {
                method: 'POST',
                credentials: 'include', // Include cookies in the request
            });

            console.log(response.ok);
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
        <Container fluid>
            <Row>
                {/* Sidebar */}
                <Col
                    xs={isCollapsed ? 1 : 2} // Sidebar takes 1 column when collapsed and 2 when expanded
                    className={`${styles.sidebar} ${isCollapsed ? styles.collapsed : ''} bg-dark text-white vh-100`} // Apply collapsed class when needed
                    style={{ transition: 'width 0.3s' }}
                >
                    {/* Logo in Sidebar */}
                    <div className={styles.logo}>
                        {/* You can replace this with an actual logo image */}
                        <span>Logo</span>
                    </div>

                    <Nav className="flex-column p-3">
                        {/* Sidebar Links */}
                        <Nav.Link href="/admin" className={`text-white d-flex align-items-center ${styles.navLink}`}>
                            <FaTachometerAlt className="me-2" />
                            {!isCollapsed && <span>Dashboard</span>} {/* Only show text when expanded */}
                        </Nav.Link>
                        {/* New Link for Menu Management */}
                        <Nav.Link href="/admin/menu" className={`text-white d-flex align-items-center ${styles.navLink}`}>
                            <FaList className="me-2" /> {/* Use an appropriate icon, e.g., FaList for menus */}
                            {!isCollapsed && <span>Menus</span>}
                        </Nav.Link>
                        {/* New Link for Header Management */}
                        <Nav.Link href="/admin/header" className={`text-white d-flex align-items-center ${styles.navLink}`}>
                            <TfiLayoutMediaOverlayAlt className="me-2 rotate-180" /> {/* Choose an appropriate icon */}
                            {!isCollapsed && <span>Header</span>}
                        </Nav.Link>
                        {/* New Link for Footer Management */}
                        <Nav.Link href="/admin/footer" className={`text-white d-flex align-items-center ${styles.navLink}`}>
                            <TfiLayoutMediaOverlayAlt className="me-2" /> {/* Choose an appropriate icon */}
                            {!isCollapsed && <span>Footer</span>}
                        </Nav.Link>
                        {/* New Link for Product Management */}
                        <Nav.Link href="/admin/products" className={`text-white d-flex align-items-center ${styles.navLink}`}>
                            <FaBox className="me-2" />
                            {!isCollapsed && <span>Products</span>}
                        </Nav.Link>
                        {/* New Link for Users Management */}
                        <Nav.Link href="/admin/users" className={`text-white d-flex align-items-center ${styles.navLink}`}>
                            <FaUsers className="me-2" />
                            {!isCollapsed && <span>Users</span>}
                        </Nav.Link>
                        <Nav.Link href="/admin/settings" className={`text-white d-flex align-items-center ${styles.navLink}`}>
                            <FaCog className="me-2" />
                            {!isCollapsed && <span>Settings</span>}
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
                                {!isCollapsed && <span>Logout</span>}
                            </Nav.Link>
                        )}
                    </Nav>
                </Col>

                {/* Content Area */}
                <Col xs={isCollapsed ? 11 : 10} className={`content p-4 ${isCollapsed ? styles.collapsed : styles.content}`}>
                    {/* Banner for Breadcrumb */}
                    <div className="mb-3">
                        {breadcrumb.length > 0 && (
                            <Breadcrumb className={styles.breadcrumbCustom}>
                                {breadcrumb.map((crumb, index) => (
                                    <Breadcrumb.Item
                                        key={index}
                                        href={crumb.isLast ? undefined : crumb.link}
                                        active={crumb.isLast}
                                        className={`${crumb.isLast ? styles.breadcrumbItemCustomActive : styles.breadcrumbItemCustom}`}
                                    >
                                        {crumb.name}
                                    </Breadcrumb.Item>
                                ))}
                            </Breadcrumb>
                        )}
                    </div>

                    {children}
                </Col>
            </Row>
        </Container>
    );
}
