// app/(admin)/admin/bookings/[id]/page.tsx
import { notFound } from 'next/navigation';
import React from 'react';
import { FaCalendarAlt, FaUser, FaHome, FaHistory } from 'react-icons/fa';
import { getBookingDetails } from "@/lib/controllers/bookingController";

interface BookingDetailsPageProps {
    params: Promise<{ id: string }>;
}

export default async function BookingDetailsPage({ params }: BookingDetailsPageProps) {
    const { id } = await params;
    const bookingId = parseInt(id);

    if (isNaN(bookingId)) {
        return <div className="p-4 text-red-500">Invalid booking ID</div>;
    }

    const booking = await getBookingDetails(bookingId);

    if (!booking) {
        return notFound();
    }

    // Format history as timeline steps
    const statusHistory = [
        {
            status: booking.status,
            date: booking.updatedAt,
            isCurrent: true,
        },
        ...booking.history.map(h => ({
            status: h.previousStatus,
            date: h.changedAt,
            isCurrent: false,
        })),
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    const statusBadge = (status: string) => {
        const colorMap: Record<string, string> = {
            PENDING: 'bg-yellow-500',
            CONFIRMED: 'bg-green-500',
            CANCELLED: 'bg-red-500',
            COMPLETED: 'bg-blue-500',
        };
        return (
            <span className={`${colorMap[status]} text-white text-xs font-medium px-2.5 py-0.5 rounded-full`}>
                {status}
            </span>
        );
    };

    return (
        <div className="container mx-auto py-4 px-4">
            <div className="mb-4">
                <h2 className="text-2xl font-bold">Booking Details</h2>
            </div>

            <div className="flex flex-col md:flex-row gap-4 mb-4">
                <div className="w-full md:w-1/2">
                    <div className="bg-white rounded-lg shadow">
                        <div className="p-4">
                            <h3 className="text-lg font-semibold mb-4">Booking Information</h3>
                            <div className="divide-y">
                                <div className="py-3 flex items-center">
                                    <FaCalendarAlt className="mr-2 text-gray-500" />
                                    <span className="font-medium">Date:</span>
                                    <span className="ml-1">{new Date(booking.date).toLocaleDateString()}</span>
                                </div>
                                <div className="py-3 flex items-center">
                                    <FaUser className="mr-2 text-gray-500" />
                                    <span className="font-medium">User:</span>
                                    <span className="ml-1">{booking.user.firstName} {booking.user.lastName}</span>
                                </div>
                                <div className="py-3 flex items-center">
                                    <FaHome className="mr-2 text-gray-500" />
                                    <span className="font-medium">Unit:</span>
                                    <span className="ml-1">{booking.unit.name} ({booking.unit.product.title})</span>
                                </div>
                                <div className="py-3 flex items-center">
                                    <span className="font-medium">Status:</span>
                                    <span className="ml-1">{statusBadge(booking.status)}</span>
                                </div>
                                <div className="py-3">
                                    <span className="font-medium">Notes:</span>
                                    <span className="ml-1">{booking.notes || 'No notes'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="w-full md:w-1/2">
                    <div className="bg-white rounded-lg shadow">
                        <div className="p-4">
                            <h3 className="text-lg font-semibold mb-4 flex items-center">
                                <FaHistory className="mr-2 text-gray-500" />
                                Booking History
                            </h3>
                            <div className="space-y-4">
                                {statusHistory.map((entry, index) => (
                                    <div key={index} className={`relative pl-6 ${entry.isCurrent ? 'border-l-2 border-blue-500' : 'border-l-2 border-gray-200'}`}>
                                        <div className="absolute w-3 h-3 bg-blue-500 rounded-full -left-1.5 top-1.5"></div>
                                        <div className="p-2">
                                            <div className="flex justify-between items-center">
                                                <span>
                                                    {entry.isCurrent ? 'Current' : 'Changed to'} {statusBadge(entry.status)}
                                                </span>
                                                <span className="text-sm text-gray-500">
                                                    {new Date(entry.date).toLocaleString()}
                                                </span>
                                            </div>
                                            {entry.isCurrent && index === 0 && (
                                                <div className="mt-1">
                                                    <span className="text-sm text-gray-500">
                                                        Created on {new Date(booking.createdAt).toLocaleString()}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}