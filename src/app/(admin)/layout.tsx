// src/app/(admin)/layout.tsx
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import AdminNavbar from '@/components/admin/AdminNavbar';
import AdminSidebar from '@/components/admin/AdminSidebar';

interface AdminLayoutProps {
    children: React.ReactNode;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
    const cook = await cookies();
    const authToken = cook.get('authToken')?.value;
    const userRole = cook.get('userRole')?.value;
    if (!authToken || !userRole) {
        redirect('/login');
    }

    return (
        <div className="min-h-screen flex flex-col">
            <AdminNavbar />
            <div className="flex flex-1">
                <AdminSidebar isLoggedIn={!!authToken} userRole={userRole} />
                <main className="flex-1 p-6 bg-white">
                    {children}
                </main>
            </div>
        </div>
    );
}
