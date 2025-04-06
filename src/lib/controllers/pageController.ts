// lib/api/pages.ts
import prisma from "@/lib/prisma/prisma";

export async function getPageBySlug(slug: string) {
    // Convert "home" to "/" for the root page
    const path = slug === 'home' ? '/' : `/${slug}`;

    return await prisma.page.findUnique({
        where: { link: path },
        include: {
            sections: {
                include: {
                    services: true
                },
                orderBy: {
                    order: 'asc'
                }
            }
        }
    });
}

export async function getHomePage() {
    const path = '/';

    return await prisma.page.findUnique({
        where: { link: path },
        include: {
            sections: {
                include: {
                    services: true
                },
                orderBy: {
                    order: 'asc'
                }
            }
        }
    });
}