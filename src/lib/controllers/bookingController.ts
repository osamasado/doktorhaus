import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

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
            throw new Error('Unit not available');
        }

        // Check for overlapping bookings
        const overlapping = await prisma.booking.findFirst({
            where: {
                unitId,
                NOT: { status: 'CANCELLED' },
            },
        });

        if (overlapping) {
            throw new Error('Date conflict with existing booking');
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