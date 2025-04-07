import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma/prisma';

export async function GET() {
    try {
        const bookings = await prisma.booking.findMany({
            include: {
                unit: {
                    include: {
                        product: true, // 👈 include product through unit
                    },
                },
                user: true,
            },
            orderBy: {
                date: 'desc', // or 'asc' for ascending order
            },
        });

        // Ensure we always return an array, even if empty
        return NextResponse.json(bookings || []);
    } catch (error) {
        console.error('Error fetching bookings:', error);
        return NextResponse.json(
            { error: 'Failed to fetch bookings' },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    try {

        const bookingData = await request.json();
        //Check unit availability
        const unit = await prisma.unit.findUnique({
            where: { id: bookingData.unitId },
        });

        if (!unit || unit.status !== 'AVAILABLE') {
            return NextResponse.json(
                { error: 'Die ausgewählte Einheit wurde inzwischen gebucht. Bitte wählen Sie eine andere.' },
                { status: 400 } // Return 400 Bad Request
            );
        }

        // Create booking and update unit status
        const [booking , updatedUnit] = await prisma.$transaction([
            prisma.booking.create({
                data: {
                    unitId: bookingData.unitId,
                    userId: bookingData.userId,
                    notes: bookingData.notes,
                    date: bookingData.date,
                    withPark: bookingData.withPark,
                    withGarage: bookingData.withGarage,
                    status:  bookingData.status || 'PENDING',
                },
                include: {
                    unit: {
                        include: {
                            product: true,
                        },
                    },
                    user: true,
                },
            }),
            prisma.unit.update({
                where: { id: bookingData.unitId },
                data: { status: 'BOOKED' },
            }),
        ]);


        return NextResponse.json([booking , updatedUnit], { status: 201 });
    } catch (error) {
        return NextResponse.json(
            { error: error.message },
            { status: 400 }
        );
    }
}