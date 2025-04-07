import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma/prisma';

export async function createBooking(
    unitId: number,
    userId: number,
    date: Date,
    notes?: string
) {
    try {
        // Check unit availability
        const unit = await prisma.unit.findUnique({ where: { id: unitId } });
        if (!unit || unit.status !== 'AVAILABLE') {
            return NextResponse.json(
                { error: 'Unit not available' },
                { status: 400 }
            );
        }

        // Check for overlapping bookings
        const overlapping = await prisma.booking.findFirst({
            where: {
                unitId,
                NOT: { status: 'CANCELLED' },
            },
        });

        if (overlapping) {
            return NextResponse.json(
                { error: 'Date conflict with existing booking' },
                { status: 400 }
            );
        }

        // Create booking in transaction
        const [booking] = await prisma.$transaction([
            prisma.booking.create({
                data: {
                    unitId,
                    userId,
                    date,
                    notes,
                    status: 'PENDING',
                },
            }),
            prisma.unit.update({
                where: { id: unitId },
                data: { status: 'BOOKED' },
            }),
        ]);

        return booking;
    } catch (error) {
        console.error('Booking error:', error);
        throw error;
    }
}

export async function getBookingDetails(bookingId: number) {
    return await prisma.booking.findUnique({
        where: { id: bookingId },
        include: {
            unit: {
                include: {
                    product: true,
                },
            },
            user: true,
            history: {
                orderBy: { changedAt: 'desc' },
            },
        },
    });
}