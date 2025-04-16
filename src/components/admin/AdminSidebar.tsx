// src/components/admin/AdminSidebar.tsx
'use client';

import { useRouter } from 'next/navigation';
import { usePathname } from 'next/navigation';
import { Nav } from 'react-bootstrap';
import {
    FaTachometerAlt,
    FaUsers,
    FaBox,
    FaSignOutAlt,
    FaList,
    FaPager,
    FaRegCalendarAlt
} from 'react-icons/fa';
import { TfiLayoutMediaOverlayAlt } from 'react-icons/tfi';
import styles from '@/styles/admin/admin.module.css';

interface NavItem {
    id: number;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    text: string;
    iconClass?: string;
    roles?: string[]; // Add roles that can access this link
}

// Define all possible navigation links
const allNavLinks: NavItem[] = [
    { id: 1, href: "/admin", icon: FaTachometerAlt, text: "Dashboard", roles: ['admin', 'super-admin'] },
    { id: 2, href: "/admin/menu", icon: FaList, text: "Menus", roles: ['super-admin'] },
    { id: 3, href: "/admin/header", icon: TfiLayoutMediaOverlayAlt, text: "Header", iconClass: "rotate-180", roles: ['super-admin'] },
    { id: 4, href: "/admin/footer", icon: TfiLayoutMediaOverlayAlt, text: "Footer", roles: ['super-admin'] },
    { id: 5, href: "/admin/products", icon: FaBox, text: "Products", roles: ['admin', 'super-admin'] },
    { id: 6, href: "/admin/booking", icon: FaRegCalendarAlt, text: "Booking", roles: ['admin', 'super-admin'] },
    { id: 7, href: "/admin/pages", icon: FaPager, text: "Pages", roles: ['admin', 'super-admin'] },
    { id: 8, href: "/admin/users", icon: FaUsers, text: "Users", roles: ['super-admin', 'admin'] }, // Only super-admin can access users
];

interface AdminSidebarProps {
    isLoggedIn: boolean;
    userRole: string;
}

export default function AdminSidebar({ isLoggedIn, userRole }: AdminSidebarProps) {
    const router = useRouter();
    const pathname = usePathname();
    // Filter links based on user role
    const filteredNavLinks = allNavLinks.filter(link =>
        !link.roles || link.roles.includes(userRole)
    );

    const handleLogout = async () => {
        try {
            const response = await fetch('/api/auth/logout', {
                method: 'POST',
                credentials: 'include',
            });

            if (response.ok) {
                router.push('/');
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
                {filteredNavLinks.map((link) => (
                    <Nav.Link
                        key={link.id}
                        href={link.href}
                        className={`text-white d-flex align-items-center ${styles.navLink} ${
                            pathname === link.href ? styles.active : ''
                        }`}
                    >
                        <link.icon className={`me-2 ${link.iconClass || ''}`} />
                        <span>{link.text}</span>
                    </Nav.Link>
                ))}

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