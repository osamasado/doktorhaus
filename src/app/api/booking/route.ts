import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma/prisma';

export async function POST(request: Request) {
    try {

        const bookingData = await request.json();
        console.log('bookingData:', bookingData)

        //Check unit availability
        const unit = await prisma.unit.findUnique({
            where: { id: bookingData.unitId },
        });

        if (!unit || unit.status !== 'AVAILABLE') {
            throw new Error('Unit is not available for booking');
        }

        // Create booking and update unit status
        const [booking] = await prisma.$transaction([
            prisma.booking.create({
                data: {
                    unitId: bookingData.unitId,
                    userId: bookingData.userId,
                    // date: new Date(date),
                    notes: bookingData.notes,
                    status: 'PENDING',
                },
            }),
            prisma.unit.update({
                where: { id: bookingData.unitId },
                data: { status: 'BOOKED' },
            }),
        ]);

        return NextResponse.json(booking, { status: 201 });
    } catch (error) {
        return NextResponse.json(
            { error: error.message },
            { status: 400 }
        );
    }
}