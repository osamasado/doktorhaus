import { NextResponse } from 'next/server';
import prisma from "@/lib/prisma/prisma";

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
    try {
        // Extract the ID from the URL parameters
        const { id } = await params;
        const bookingId = Number(id);

        // Validate the ID
        if (isNaN(bookingId)) {
            return NextResponse.json(
                { error: "Invalid Booking ID" },
                { status: 400 }
            );
        }

        // Check if the booking exists
        const existingBooking = await prisma.booking.findUnique({
            where: { id: bookingId },
        });

        if (!existingBooking) {
            return NextResponse.json(
                { error: "Booking not found" },
                { status: 404 }
            );
        }
        await prisma.$transaction([
            prisma.booking.delete({
                where: { id: bookingId }
            }),
            prisma.unit.update({
                where: { id: existingBooking.unitId },
                data: { status: 'AVAILABLE' }
            })
        ]);

        return NextResponse.json(
            { message: "Booking deleted successfully" },
            { status: 200 }
        );
    } catch (error) {
        console.error("Error deleting booking:", error);
        return NextResponse.json(
            { error: "Failed to delete booking" },
            { status: 500 }
        );
    }
}

export async function PUT(
    request: Request,
    { params }: { params: { id: string } }
) {
    const { id } = await params;
    const bookingId = parseInt(id);
    try {

        const updateData = await request.json();

        // Validate booking ID
        if (isNaN(bookingId)) {
            return NextResponse.json(
                { error: 'Invalid booking ID' },
                { status: 400 }
            );
        }

        // Check if booking exists
        const existingBooking = await prisma.booking.findUnique({
            where: { id: bookingId },
        });

        if (!existingBooking) {
            return NextResponse.json(
                { error: 'Booking not found' },
                { status: 404 }
            );
        }

        // Prepare the update transaction
        const updates = [];

        const newStatus = updateData.status;
        // Main booking update
        updates.push(
            prisma.booking.update({
                where: { id: bookingId },
                data: {
                    unitId: updateData.unitId,
                    userId: updateData.userId,
                    notes: updateData.notes,
                    date: updateData.date,
                    withPark: updateData.withPark,
                    withGarage: updateData.withGarage,
                    status: newStatus,
                },
                include: {
                    unit: {
                        include: {
                            product: true,
                        },
                    },
                    user: true,
                },
            })
        );

        // If status is being changed to CANCELLED/COMPLETED, mark unit as AVAILABLE
        if (updateData.status === 'CANCELLED') {
            updates.push(
                prisma.unit.update({
                    where: { id: existingBooking.unitId },
                    data: { status: 'AVAILABLE' },
                })
            );
        }
        // If status is being changed from CANCELLED/COMPLETED back to PENDING/CONFIRMED
        else if (
            ['CANCELLED'].includes(existingBooking.status) &&
            ['PENDING', 'CONFIRMED', 'COMPLETED'].includes(updateData.status)
        ) {
            updates.push(
                prisma.unit.update({
                    where: { id: existingBooking.unitId },
                    data: { status: 'BOOKED' },
                })
            );
        }

        updates.push(
            prisma.bookingHistory.create({
                data: {
                    bookingId,
                    previousStatus: existingBooking.status,
                    newStatus: newStatus,
                },
            })
        );

        // Execute transaction
        const [updatedBooking, updatedUnit] = await prisma.$transaction(updates);

        return NextResponse.json([updatedBooking, updatedUnit], { status: 200 });

    } catch (error) {
        console.error('Error updating booking:', error);
        return NextResponse.json(
            { error: 'Failed to update booking' },
            { status: 500 }
        );
    }
}

export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = await params;
        const bookingId = parseInt(id);
        if (isNaN(bookingId)) {
            return NextResponse.json(
                { error: 'Invalid booking ID' },
                { status: 400 }
            );
        }

        // Fetch booking with all related data
        const booking = await prisma.booking.findUnique({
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

        if (!booking) {
            return NextResponse.json(
                { error: 'Booking not found' },
                { status: 404 }
            );
        }

        return NextResponse.json(booking);
    } catch (error) {
        console.error('Error fetching booking:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}