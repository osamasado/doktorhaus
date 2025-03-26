import React from 'react';
import { getSession } from "@/lib/session";
import AdminLayout from "@/admin-components/layouts/AdminLayout";

export default async function Layout({ children }: { children: React.ReactNode }) {
    const token = await getSession(); // Fetch session

    return (
        <AdminLayout token={token}>
            {children}
        </AdminLayout>
    );
}
