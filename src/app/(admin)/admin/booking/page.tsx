"use client";

import React, {useState, useEffect, useMemo} from "react";
import {Button, Modal, Form, Table, Alert, Badge, Pagination} from "react-bootstrap";
import {BsPencilSquare, BsTrash, BsPlus, BsCheckCircle, BsXCircle, BsClockHistory} from "react-icons/bs";
import {FaSpinner} from "react-icons/fa";
import { useRouter } from 'next/navigation';

type Booking = {
    id: number;
    unitId: number;
    unit: {
        id: number;
        name: string;
        status: 'AVAILABLE' | 'BOOKED';
        product: {
            id: number;
            title: string;
        };
    };
    userId: number;
    user: {
        id: number;
        firstName: string;
        lastName: string;
        email: string;
    };
    status: BookingStatus;
    date: string;
    notes: string | null;
    withPark: boolean;
    withGarage: boolean;
    createdAt: string;
    updatedAt: string;
};

enum BookingStatus {
    PENDING = 'Pending',
    CONFIRMED = 'Confirmed',
    CANCELLED = 'Canceled',
    COMPLETED = 'Completed'
};


export default function BookingsPage() {
    const router = useRouter();

    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [showModal, setShowModal] = useState<boolean>(false);
    const [isEditMode, setIsEditMode] = useState<boolean>(false);
    const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
    const [saveError, setSaveError] = useState<string>('');
    const [fetchError, setFetchError] = useState<string>('');
    const [users, setUsers] = useState<{ id: number, firstName: string, lastName: string, email: string }[]>([]);
    const [units, setUnits] = useState<{ id: number, name: string, productTitle: string, status: string }[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10); // You can adjust this number
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [bookingToDelete, setBookingToDelete] = useState<number | null>(null);
    const [filters, setFilters] = useState({
        status: '',
        unitName: '',
        userName: '',
        dateFrom: '',
        dateTo: ''
    });



    // Add this filteredBookings calculation
    const filteredBookings = useMemo(() => {
        return bookings.filter(booking => {
            // Status filter
            if (filters.status && booking.status !== filters.status) {
                return false;
            }

            // Unit name filter
            if (filters.unitName &&
                !booking.unit?.name.toLowerCase().includes(filters.unitName.toLowerCase())) {
                return false;
            }

            // User name filter (searches first OR last name)
            if (filters.userName) {
                const searchTerm = filters.userName.toLowerCase();
                const firstName = booking.user?.firstName?.toLowerCase() || '';
                const lastName = booking.user?.lastName?.toLowerCase() || '';

                if (!firstName.includes(searchTerm) && !lastName.includes(searchTerm)) {
                    return false;
                }
            }

            // Date range filter (timezone corrected)
            if (filters.dateFrom || filters.dateTo) {
                const bookingDate = new Date(booking.date);
                bookingDate.setHours(0, 0, 0, 0);

                if (filters.dateFrom) {
                    const fromDate = new Date(filters.dateFrom);
                    fromDate.setHours(0, 0, 0, 0);
                    if (bookingDate < fromDate) return false;
                }

                if (filters.dateTo) {
                    const toDate = new Date(filters.dateTo);
                    toDate.setHours(23, 59, 59, 999);
                    if (bookingDate > toDate) return false;
                }
            }

            return true;
        });
    }, [bookings, filters]);

    // Calculate pagination data
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredBookings.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredBookings.length / itemsPerPage);

    const availableUnits = useMemo(() => {
        return units.filter(unit => {
            // Unit is marked as available
            const isUnitAvailable = unit.status === 'AVAILABLE';

            // No active bookings for this unit
            const hasActiveBooking = bookings.some(booking =>
                booking.unitId === unit.id &&
                (booking.status == BookingStatus.PENDING || booking.status == BookingStatus.CONFIRMED)
            );

            return isUnitAvailable && !hasActiveBooking;
        });
    }, [units, bookings]);

    // Fetch bookings, users, and units from the API
    // Fetch all data
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);

                // Fetch all data in parallel
                const [bookingsResponse, unitsResponse, usersResponse] = await Promise.all([
                    fetch("/api/booking"),
                    fetch("/api/units"),
                    fetch("/api/users")
                ]);

                // Check if all responses are OK
                if (!bookingsResponse.ok) {
                    setFetchError('Failed to fetch bookings');
                }
                if (!unitsResponse.ok){
                    setFetchError('Failed to fetch units');
                }
                if (!usersResponse.ok) {
                    setFetchError('Failed to fetch users');
                }

                // Parse all responses
                const [bookingsData, unitsData, usersData] = await Promise.all([
                    bookingsResponse.json(),
                    unitsResponse.json(),
                    usersResponse.json()
                ]);

                // Update state
                setBookings(bookingsData);
                setUnits(unitsData);
                setUsers(usersData);
                // setUsers(usersData.map(user => ({
                //     id: user.id,
                //     name: `${user.firstName} ${user.lastName} (${user.email})`
                // })));

            } catch (error) {
                console.error("Error in fetchData:", error);
                setSaveError('Failed to load data. Please try again later.');
            } finally {
                setLoading(false);
            }
        };

        fetchData().catch(error => {
            console.error("Unhandled error in fetchData:", error);
            setSaveError('An unexpected error occurred.');
        });
    }, []);

    // Handle saving a booking (create or update)
    const handleSaveBooking = async (event: React.FormEvent) => {
        event.preventDefault();

        if (!selectedBooking?.unitId || !selectedBooking?.userId || !selectedBooking?.date) {
            setSaveError("Please fill all required fields");
            return;
        }

        const bookingData = {
            unitId: selectedBooking?.unitId,
            userId: selectedBooking?.userId,
            status: selectedBooking?.status,
            date: selectedBooking?.date,
            notes: selectedBooking?.notes,
            withPark: selectedBooking?.withPark || false,
            withGarage: selectedBooking?.withGarage || false
        };

        const method = isEditMode ? "PUT" : "POST";
        const url = isEditMode
            ? `/api/booking/${selectedBooking?.id}`
            : "/api/booking";

        try {
            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(bookingData)
            });

            if (!response.ok) {
                const errorData = await response.json();
                setSaveError(errorData.message || "Failed to save booking.");
                return;
            }

            const parsedResponse = await response.json();
            const savedBooking = parsedResponse[0];
            if (isEditMode) {
                setBookings(prev => prev.map(b => b.id === savedBooking.id ? savedBooking : b));
            } else {
                setBookings(prev => [...prev, savedBooking]);
            }

            setShowModal(false);
            resetForm();
        } catch (error) {
            console.error("Error saving booking:", error);
            setSaveError("Failed to save booking.");
        }
    };

    // Handle deleting a booking
    const handleDeleteClick = (id: number) => {
        setBookingToDelete(id);
        setShowDeleteConfirm(true);
    };

    const handleConfirmDelete = async () => {
        if (!bookingToDelete) return;

        try {
            const response = await fetch(`/api/booking/${bookingToDelete}`, {
                method: "DELETE"
            });

            if (response.ok) {
                // Update bookings list
                setBookings(prev => prev.filter(booking => booking.id !== bookingToDelete));

                // Find the deleted booking to get its unit
                const deletedBooking = bookings.find(b => b.id === bookingToDelete);

                if (deletedBooking) {
                    // Update units to mark as available
                    setUnits(prev => prev.map(unit =>
                        unit.id === deletedBooking.unitId
                            ? { ...unit, status: 'AVAILABLE' }
                            : unit
                    ));
                }
            }
        } catch (error) {
            console.error("Error deleting booking:", error);
            setSaveError("Failed to delete booking.");
        } finally {
            setShowDeleteConfirm(false);
            setBookingToDelete(null);
        }
    };

    // Handle status change
    const handleStatusChange = (status: BookingStatus) => {
        setSelectedBooking(prev => ({
            ...prev!,
            status
        }));
    };

    // Reset the form and modal state
    const resetForm = () => {
        setSelectedBooking({
            id: 0,
            unitId: 0,
            unit: {id: 0, name: '', status: 'AVAILABLE', product: {id: 0, title: ''}},
            userId: 0,
            user: {id: 0, firstName: '', lastName: '', email: ''},
            status: BookingStatus.PENDING,
            date: new Date().toISOString(),
            notes: null,
            withPark: false,
            withGarage: false,
            createdAt: '',
            updatedAt: ''
        });
        setSaveError("");
    };

    // Open modal for adding a new booking
    const handleAddBooking = () => {
        resetForm();
        setIsEditMode(false);
        setShowModal(true);
    };

    // Open modal for editing an existing booking
    const handleEditBooking = (booking: Booking) => {
        setSelectedBooking(booking);
        setIsEditMode(true);
        setShowModal(true);
    };

    // Pagination controls
    const renderPagination = () => {
        const items = [];

        // Previous button
        items.push(
            <Pagination.Prev
                key="prev"
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
            />
        );

        // Page numbers
        for (let number = 1; number <= totalPages; number++) {
            items.push(
                <Pagination.Item
                    key={number}
                    active={number === currentPage}
                    onClick={() => setCurrentPage(number)}
                >
                    {number}
                </Pagination.Item>
            );
        }

        // Next button
        items.push(
            <Pagination.Next
                key="next"
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
            />
        );

        return items;
    };


    const formatDate = (dateString: string) => {
        const date = new Date(dateString);

        // Get day, month, and year
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-indexed
        const year = date.getFullYear();

        return `${day}.${month}.${year}`;
    };

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <FaSpinner className="animate-spin text-4xl text-blue-500"/>
            <span className="ml-2 text-lg">Loading...</span>
        </div>
    );


    if (loading) return (
        <div className="text-center text-red-500">
            <h2>Something went wrong!</h2>
            <p>{fetchError}</p>
        </div>
    );

    return (
        <div>
            <Button
                variant="success"
                className="mb-3"
                onClick={handleAddBooking}
            >
                <BsPlus/> Add New Booking
            </Button>

            {saveError && <Alert variant="danger">{saveError}</Alert>}

            <div className="mb-4 p-3 border rounded bg-light">
                <h5>Filter Bookings</h5>
                <div className="row g-3">
                    <div className="col-md-3">
                        <Form.Group>
                            <Form.Label>Status</Form.Label>
                            <Form.Select
                                value={filters.status}
                                onChange={(e) => setFilters({...filters, status: e.target.value})}
                            >
                                <option value="">All Statuses</option>
                                <option value="PENDING">Pending</option>
                                <option value="CONFIRMED">Confirmed</option>
                                <option value="CANCELLED">Cancelled</option>
                                <option value="COMPLETED">Completed</option>
                            </Form.Select>
                        </Form.Group>
                    </div>

                    <div className="col-md-3">
                        <Form.Group>
                            <Form.Label>Unit Name</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Filter by unit"
                                value={filters.unitName}
                                onChange={(e) => setFilters({...filters, unitName: e.target.value})}
                            />
                        </Form.Group>
                    </div>

                    <div className="col-md-3">
                        <Form.Group>
                            <Form.Label>User Name</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Filter by user"
                                value={filters.userName}
                                onChange={(e) => setFilters({...filters, userName: e.target.value})}
                            />
                        </Form.Group>
                    </div>

                    <div className="col-md-3">
                        <Form.Group>
                            <Form.Label>Date Range</Form.Label>
                            <div className="d-flex gap-2">
                                <Form.Control
                                    type="date"
                                    value={filters.dateFrom}
                                    onChange={(e) => setFilters({...filters, dateFrom: e.target.value})}
                                />
                                <Form.Control
                                    type="date"
                                    value={filters.dateTo}
                                    onChange={(e) => setFilters({...filters, dateTo: e.target.value})}
                                />
                            </div>
                        </Form.Group>
                    </div>

                    <div className="col-12">
                        <Button
                            variant="outline-secondary"
                            onClick={() => setFilters({
                                status: '',
                                unitName: '',
                                userName: '',
                                dateFrom: '',
                                dateTo: ''
                            })}
                        >
                            Clear Filters
                        </Button>
                    </div>
                </div>
            </div>

            <div className="table-responsive">
                <Table striped bordered hover>
                    <thead>
                    <tr>
                        <th>#</th>
                        <th>ID</th>
                        <th>Unit</th>
                        <th>Product</th>
                        <th>User</th>
                        <th>User E-Mail</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Parking</th>
                        <th>Garage</th>
                        <th>Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {currentItems.map((booking,index) => (
                        <tr key={index + 1}>
                            <td>{index + 1}</td>
                            <td>{booking.id}</td>
                            <td>{booking.unit?.name}</td>
                            <td>{booking.unit?.product?.title}</td>
                            <td>{booking.user?.firstName + ' ' + booking.user?.lastName}</td>
                            <td>{booking.user?.email}</td>
                            <td>{formatDate(booking.date)}</td>
                            <td>
                                <Badge bg={
                                    booking.status == BookingStatus.PENDING ? 'warning' :
                                        booking.status == BookingStatus.CONFIRMED ? 'success' :
                                            booking.status == BookingStatus.CANCELLED ? 'danger' : 'primary'
                                }>
                                    {booking.status}
                                </Badge>
                            </td>
                            <td>{booking.withPark ? <BsCheckCircle className="text-success"/> :
                                <BsXCircle className="text-danger"/>}</td>
                            <td>{booking.withGarage ? <BsCheckCircle className="text-success"/> :
                                <BsXCircle className="text-danger"/>}</td>
                            <td>
                                <Button
                                    variant="outline-primary"
                                    size="sm"
                                    className="me-2"
                                    onClick={() => handleEditBooking(booking)}
                                    title="Edit Booking"
                                >
                                    <BsPencilSquare/>
                                </Button>
                                <Button
                                    variant="outline-danger"
                                    size="sm"
                                    onClick={() => handleDeleteClick(booking.id)}
                                    title="Delete Booking"
                                >
                                    <BsTrash/>
                                </Button>

                                <Button
                                    variant="outline-info"
                                    size="sm"
                                    className="me-2"
                                    title="View History"
                                    onClick={() => router.push(`/admin/booking/${booking.id}`)}
                                >
                                    <BsClockHistory />
                                </Button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </Table>
            </div>

            {/* Pagination controls */}
            {bookings.length > itemsPerPage && (
                <div className="d-flex justify-content-center mt-4">
                    <Pagination>
                        {renderPagination()}
                    </Pagination>
                </div>
            )}

            {/* Modal for Adding/Editing Bookings */}
            <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>{isEditMode ? "Edit Booking" : "Add Booking"}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form>
                        <Form.Group controlId="formUnit" className="mb-3">
                            <Form.Label>Unit *</Form.Label>
                            <Form.Select
                                value={selectedBooking?.unitId || ""}
                                onChange={(e) => setSelectedBooking({
                                    ...selectedBooking!,
                                    unitId: parseInt(e.target.value)
                                })}
                                // disabled={isEditMode}  // Keep disabled in edit mode
                                required
                            >
                                <option value="">Select an available unit</option>

                                {/* Show the current unit first if in edit mode */}
                                {isEditMode && selectedBooking?.unit && (
                                    <option
                                        key={selectedBooking.unit.id}
                                        value={selectedBooking.unit.id}
                                    >
                                        {selectedBooking.unit.name} ({selectedBooking.unit.product.title}) - Current
                                    </option>
                                )}

                                {/* Show available units */}
                                {availableUnits
                                    .filter(unit => !isEditMode || unit.id !== selectedBooking?.unitId)
                                    .map(unit => (
                                        <option key={unit.id} value={unit.id}>
                                            {unit.name} ({unit.productTitle})
                                        </option>
                                    ))
                                }

                                {/* Show message if no available units */}
                                {availableUnits.length === 0 && !isEditMode && (
                                    <option disabled value="">
                                        No available units found
                                    </option>
                                )}
                            </Form.Select>

                            {isEditMode && (
                                <Form.Text className="text-muted">
                                    Note: Cannot change unit for existing booking
                                </Form.Text>
                            )}
                        </Form.Group>

                        <Form.Group controlId="formUser" className="mb-3">
                            <Form.Label>User</Form.Label>
                            <Form.Select
                                value={selectedBooking?.userId || ""}
                                onChange={(e) => setSelectedBooking({
                                    ...selectedBooking!,
                                    userId: parseInt(e.target.value)
                                })}
                                disabled={isEditMode}
                            >
                                <option value="">Select a user</option>
                                {users.map(user => (
                                    <option key={user.id} value={user.id}>
                                        {user.firstName}  {user.lastName} {user.email}
                                    </option>
                                ))}
                            </Form.Select>
                        </Form.Group>

                        <Form.Group controlId="formDate" className="mb-3">
                            <Form.Label>Date</Form.Label>
                            <Form.Control
                                type="date"  // Changed from datetime-local to date
                                value={selectedBooking?.date ?
                                    new Date(selectedBooking.date).toISOString().split('T')[0] :
                                    ""}
                                onChange={(e) => setSelectedBooking({
                                    ...selectedBooking!,
                                    date: e.target.value
                                })}
                            />
                        </Form.Group>

                        <Form.Group controlId="formNotes" className="mb-3">
                            <Form.Label>Notes</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={3}
                                value={selectedBooking?.notes || ""}
                                onChange={(e) => setSelectedBooking({
                                    ...selectedBooking!,
                                    notes: e.target.value
                                })}
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Options</Form.Label>
                            <div>
                                <Form.Check
                                    type="checkbox"
                                    id="withPark"
                                    label="Includes Parking"
                                    checked={selectedBooking?.withPark || false}
                                    onChange={(e) => setSelectedBooking({
                                        ...selectedBooking!,
                                        withPark: e.target.checked
                                    })}
                                    className="mb-2"
                                />
                                <Form.Check
                                    type="checkbox"
                                    id="withGarage"
                                    label="Includes Garage"
                                    checked={selectedBooking?.withGarage || false}
                                    onChange={(e) => setSelectedBooking({
                                        ...selectedBooking!,
                                        withGarage: e.target.checked
                                    })}
                                />
                            </div>
                        </Form.Group>

                        <Form.Group controlId="formStatus" className="mb-3">
                            <Form.Label>Status</Form.Label>
                            <div className="d-flex gap-2">
                                <Button
                                    variant={selectedBooking?.status == BookingStatus.PENDING ? 'warning' : 'outline-warning'}
                                    onClick={() => handleStatusChange(BookingStatus.PENDING)}
                                >
                                    Pending
                                </Button>
                                <Button
                                    variant={selectedBooking?.status == BookingStatus.CONFIRMED ? 'success' : 'outline-success'}
                                    onClick={() => handleStatusChange(BookingStatus.CONFIRMED)}
                                >
                                    Confirm
                                </Button>
                                <Button
                                    variant={selectedBooking?.status == BookingStatus.CANCELLED ? 'danger' : 'outline-danger'}
                                    onClick={() => handleStatusChange(BookingStatus.CANCELLED)}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    variant={selectedBooking?.status == BookingStatus.COMPLETED ? 'primary' : 'outline-primary'}
                                    onClick={() => handleStatusChange(BookingStatus.COMPLETED)}
                                >
                                    Complete
                                </Button>
                            </div>
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowModal(false)}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={handleSaveBooking}>
                        {isEditMode ? "Save Changes" : "Add Booking"}
                    </Button>
                </Modal.Footer>
            </Modal>
            {showDeleteConfirm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg max-w-md w-full">
                        <h3 className="text-lg font-bold mb-4">Confirm Deletion</h3>
                        <p className="mb-6">Are you sure you want to delete this booking?</p>
                        <div className="flex justify-end space-x-3">
                            <button
                                className="px-4 py-2 border rounded hover:bg-gray-100"
                                onClick={() => setShowDeleteConfirm(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                                onClick={handleConfirmDelete}
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}