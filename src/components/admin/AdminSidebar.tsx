// src/components/admin/AdminSidebar.tsx
'use client';

import { useRouter } from 'next/navigation';
import { Nav } from 'react-bootstrap';
import {
    FaTachometerAlt,
    FaUsers,
    FaBox,
    FaCog,
    FaSignOutAlt,
    FaList,
    FaPager
} from 'react-icons/fa';
import { TfiLayoutMediaOverlayAlt } from 'react-icons/tfi';
import styles from '@/styles/admin/admin.module.css';

interface AdminSidebarProps {
    isLoggedIn: boolean;
}

export default function AdminSidebar({ isLoggedIn }: AdminSidebarProps) {
    const router = useRouter();

    const handleLogout = async () => {
        try {
            const response = await fetch('/api/auth/logout', {
                method: 'POST',
                credentials: 'include',
            });

            if (response.ok) {
                router.push('/login');
            } else {
                console.error('Failed to log out:', await response.json());
            }
        } catch (error) {
            console.error('Error during logout:', error);
        }
    };

    return (
        <div className="bg-gray-800 text-white w-44">
            <Nav className="flex-column p-3">
                <Nav.Link href="/admin" className={`text-white d-flex align-items-center ${styles.navLink}`}>
                    <FaTachometerAlt className="me-2" />
                    <span>Dashboard</span>
                </Nav.Link>

                <Nav.Link href="/admin/menu" className={`text-white d-flex align-items-center ${styles.navLink}`}>
                    <FaList className="me-2" />
                    <span>Menus</span>
                </Nav.Link>

                <Nav.Link href="/admin/header" className={`text-white d-flex align-items-center ${styles.navLink}`}>
                    <TfiLayoutMediaOverlayAlt className="me-2 rotate-180" />
                    <span>Header</span>
                </Nav.Link>

                <Nav.Link href="/admin/footer" className={`text-white d-flex align-items-center ${styles.navLink}`}>
                    <TfiLayoutMediaOverlayAlt className="me-2" />
                    <span>Footer</span>
                </Nav.Link>

                <Nav.Link href="/admin/products" className={`text-white d-flex align-items-center ${styles.navLink}`}>
                    <FaBox className="me-2" />
                    <span>Products</span>
                </Nav.Link>

                <Nav.Link href="/admin/pages" className={`text-white d-flex align-items-center ${styles.navLink}`}>
                    <FaPager className="me-2" />
                    <span>Pages</span>
                </Nav.Link>

                <Nav.Link href="/admin/users" className={`text-white d-flex align-items-center ${styles.navLink}`}>
                    <FaUsers className="me-2" />
                    <span>Users</span>
                </Nav.Link>

                <Nav.Link href="/admin/settings" className={`text-white d-flex align-items-center ${styles.navLink}`}>
                    <FaCog className="me-2" />
                    <span>Settings</span>
                </Nav.Link>

                <hr className="text-white my-3" />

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
    );
}