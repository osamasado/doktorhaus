// app/api/services/[id]/route.ts
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma/prisma';

interface Service {
    id: string;
    title: string;
    shortDescription: string;
    longDescription: string;
    imageUrl?: string;
    imageAltText?: string;
}

export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    const { id } = await params || null;
    try {
        // Get all sections that might contain services
        const sections = await prisma.section.findMany(

        );

        // Flatten all services from all sections
        const allServices: Service[] = sections.flatMap(section => {
            // Type guard to ensure services exists and is an array
            if (section.content && typeof section.content === 'object' &&
                'services' in section.content &&
                Array.isArray(section.content.services)) {
                return section.content.services as Service[];
            }
            return [];
        });

        // Find the specific service
        const service = allServices.find(s => s.id === id);

        if (!service) {
            return NextResponse.json({ error: 'Service not found' }, { status: 404 });
        }

        return NextResponse.json(service);
    } catch (error) {
        console.error('Error fetching service:', error);
        return NextResponse.json(
            { error: 'Failed to fetch service' },
            { status: 500 }
        );
    }
}