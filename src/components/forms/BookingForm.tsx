"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Form, Button, Card, Container, Row, Col, Modal, Spinner } from 'react-bootstrap';
import { useRouter } from 'next/navigation';
import { getUserByMail } from "@/lib/controllers/userController";

interface BookingFormProps {
    unit: {
        id: number;
        name: string;
        description: string | null;
        product?: {
            id: number;
            title: string;
            withGarage: boolean;
            withPark: boolean;
        };
    };
    onSuccess?: () => void;
}

interface FormData {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    date: string;
    notes: string;
    withGarage: boolean;
    withPark: boolean;
}

interface Terms {
    termsAccepted: boolean;
    privacyAccepted: boolean;
    riskInformationAccepted: boolean;
    cancellationAccepted: boolean;
}

const BookingForm: React.FC<BookingFormProps> = ({ unit, onSuccess }) => {
    const router = useRouter();
    const [formData, setFormData] = useState<FormData>({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        date: '',
        notes: '',
        withGarage: false,
        withPark: false,
    });

    const [terms, setTerms] = useState<Terms>({
        termsAccepted: false,
        privacyAccepted: false,
        riskInformationAccepted: false,
        cancellationAccepted: false,
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [timeLeft, setTimeLeft] = useState(900); // 15 minutes in seconds
    const [showErrorModal, setShowErrorModal] = useState(false);

    // Memoized formatTime function
    const formatTime = useCallback((seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
    }, []);

    // Timer logic
    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(prevTime => {
                if (prevTime <= 1) {
                    clearInterval(timer);
                    router.back();
                    return 0;
                }
                return prevTime - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [router]);

    // Memoized change handlers
    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, type, checked, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    }, []);

    const handleTermsChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, checked } = e.target;
        setTerms(prev => ({ ...prev, [name]: checked }));
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');
        setShowErrorModal(false);

        const allTermsAccepted = Object.values(terms).every(term => term);

        if (!allTermsAccepted) {
            setError('Damit Sie Ihre Buchung eingereichen können, müssen die allgemeine Geschäftsbedingungen akzeptiert werden.');
            setShowErrorModal(true);
            setIsSubmitting(false);
            return;
        }

        try {
            let userData;
            const user = await getUserByMail(formData.email);

            if (!user) {
                const userResponse = await fetch('/api/users', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        email: formData.email,
                        username: formData.email,
                        firstname: formData.firstName,
                        lastname: formData.lastName,
                        phone: formData.phone,
                        role: 'user',
                        password: formData.email,
                    }),
                });

                if (!userResponse.ok) {
                    throw new Error('Failed to save user information');
                }

                userData = await userResponse.json();
            } else {
                userData = user;
            }

            const bookingResponse = await fetch('/api/booking', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    unitId: unit.id,
                    userId: userData.id,
                    notes: formData.notes,
                    withPark: formData.withPark,
                    withGarage: formData.withGarage,
                }),
            });

            if (!bookingResponse.ok) {
                const result = await bookingResponse.json();
                throw new Error(result.error || 'Failed to create booking');
            }

            // Fire and forget email sending
            fetch('/api/send-email', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    to: formData.email,
                    firstName: formData.firstName,
                    lastName: formData.lastName,
                    unitName: unit.name,
                    projectTitle: unit.product?.title || '',
                    notes: formData.notes
                }),
            }).catch(console.error); // Log any email sending errors

            setShowSuccessModal(true);
            onSuccess?.();
        } catch (err) {
            let errorMessage = 'Failed to complete booking';
            if (err instanceof Error) {
                errorMessage = err.message;
            }
            setError(errorMessage);
            setShowErrorModal(true);
        } finally {
            setIsSubmitting(false);
        }
    };

    // Memoized form sections to prevent unnecessary re-renders
    const renderUnitInfo = useCallback(() => (
        <Card className="mb-4">
            <Card.Header as="h5">Einheit Details</Card.Header>
            <Card.Body>
                <Row>
                    <Col md={6}>
                        <Form.Group className="mb-3">
                            <Form.Label>Projekt</Form.Label>
                            <Form.Control plaintext readOnly defaultValue={unit.product?.title} />
                        </Form.Group>
                    </Col>
                    <Col md={6}>
                        <Form.Group className="mb-3">
                            <Form.Label>Einheitsnummer</Form.Label>
                            <Form.Control plaintext readOnly defaultValue={unit.name} />
                        </Form.Group>
                    </Col>
                </Row>
                <Form.Group className="mb-3">
                    <Form.Label>Beschreibung</Form.Label>
                    <Form.Control
                        as="textarea"
                        plaintext
                        readOnly
                        defaultValue={unit.description || ''}
                        rows={3}
                    />
                </Form.Group>
            </Card.Body>
        </Card>
    ), [unit]);

    const renderUserInfo = useCallback(() => (
        <Card className="mb-4">
            <Card.Header as="h5">Kunde Eingaben</Card.Header>
            <Card.Body>
                <Row>
                    <Col md={6}>
                        <Form.Group className="mb-3">
                            <Form.Label>Vorname</Form.Label>
                            <Form.Control
                                type="text"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleChange}
                                required
                            />
                        </Form.Group>
                    </Col>
                    <Col md={6}>
                        <Form.Group className="mb-3">
                            <Form.Label>Nachname</Form.Label>
                            <Form.Control
                                type="text"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleChange}
                                required
                            />
                        </Form.Group>
                    </Col>
                </Row>
                <Row>
                    <Col md={6}>
                        <Form.Group className="mb-3">
                            <Form.Label>Email-Adresse</Form.Label>
                            <Form.Control
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </Form.Group>
                    </Col>
                    <Col md={6}>
                        <Form.Group className="mb-3">
                            <Form.Label>Telefon</Form.Label>
                            <Form.Control
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                required
                            />
                        </Form.Group>
                    </Col>
                </Row>
            </Card.Body>
        </Card>
    ), [formData, handleChange]);

    const renderBookingDetails = useCallback(() => (
        <Card className="mb-4">
            <Card.Header as="h5">Buchung Notizen</Card.Header>
            <Card.Body>
                <Form.Group className="mb-3">
                    <Form.Label>Notizen</Form.Label>
                    <Form.Control
                        as="textarea"
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        rows={3}
                    />
                </Form.Group>

                {(unit.product?.withGarage || unit.product?.withPark) && (
                    <Form.Group className="mb-3">
                        <Form.Label>Booking Options</Form.Label>
                        <div>
                            {unit.product?.withPark && (
                                <Form.Check
                                    type="checkbox"
                                    id="withPark"
                                    name="withPark"
                                    label="Mit Parkplatz"
                                    checked={formData.withPark}
                                    onChange={handleChange}
                                    className="mb-2"
                                />
                            )}
                            {unit.product?.withGarage && (
                                <Form.Check
                                    type="checkbox"
                                    id="withGarage"
                                    name="withGarage"
                                    label="Mit Garage"
                                    checked={formData.withGarage}
                                    onChange={handleChange}
                                />
                            )}
                        </div>
                    </Form.Group>
                )}
            </Card.Body>
        </Card>
    ), [formData, handleChange, unit.product]);

    const renderTerms = useCallback(() => (
        <Card className="mb-4">
            <Card.Header as="h5">Allgemeine Geschäftsbedingungen</Card.Header>
            <Card.Body>
                {[
                    {
                        id: 'termsAccepted',
                        name: 'termsAccepted',
                        label: 'I accept the <a href="/data/AGBs Doktorhaus GmbH.pdf" target="_blank" download>Doktorhaus GmbH AGBs</a>',
                        checked: terms.termsAccepted
                    },
                    {
                        id: 'privacyAccepted',
                        name: 'privacyAccepted',
                        label: 'I accept the <a href="/data/Datenschutzerklärung der Doktorhaus GmbH.pdf" target="_blank" download>Datenschutzerklärung der Doktorhaus GmbH</a>',
                        checked: terms.privacyAccepted
                    },
                    {
                        id: 'riskInformationAccepted',
                        name: 'riskInformationAccepted',
                        label: 'I accept the <a href="/data/Risikobelehrung Doktorhaus GmbH.pdf" target="_blank" download>Risikobelehrung Doktorhaus GmbH</a>',
                        checked: terms.riskInformationAccepted
                    },
                    {
                        id: 'cancellationAccepted',
                        name: 'cancellationAccepted',
                        label: 'I accept the <a href="/data/Widerrufsbelehrung Doktorhaus GmbH.pdf" target="_blank" download>Widerrufsbelehrung Doktorhaus GmbH</a>',
                        checked: terms.cancellationAccepted
                    }
                ].map((term) => (
                    <Form.Group key={term.id} className="mb-3">
                        <Form.Check
                            type="checkbox"
                            id={term.id}
                            name={term.name}
                            label={<span dangerouslySetInnerHTML={{ __html: term.label }} />}
                            checked={term.checked}
                            onChange={handleTermsChange}
                            required
                        />
                    </Form.Group>
                ))}
            </Card.Body>
        </Card>
    ), [terms, handleTermsChange]);

    return (
        <Container className="my-4">
            <h5 className="text-danger text-center mb-3">
                Zeit verbleibend: {formatTime(timeLeft)}
            </h5>
            <Form onSubmit={handleSubmit}>
                {renderUnitInfo()}
                {renderUserInfo()}
                {renderBookingDetails()}
                {renderTerms()}

                {error && <div className="alert alert-danger mb-4">{error}</div>}

                <div className="d-grid gap-2">
                    <Button
                        variant="primary"
                        type="submit"
                        size="lg"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <>
                                <Spinner
                                    as="span"
                                    animation="border"
                                    size="sm"
                                    role="status"
                                    aria-hidden="true"
                                />
                                <span className="ms-2">Processing...</span>
                            </>
                        ) : (
                            'Buchung einreichen'
                        )}
                    </Button>
                </div>
            </Form>

            <Modal show={showSuccessModal} onHide={() => router.push('/')}>
                <Modal.Header closeButton>
                    <Modal.Title>Buchung Einreichen</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <p>Ihre Buchung für {unit.name} wurde eingereicht!</p>
                    <p>Sie erhlaten eine Bestätigungsmail an {formData.email} sobald Ihre Buchung überprüft wird.</p>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="primary" onClick={() => router.push(`/products/${unit.product?.id}`)}>
                        Zurück
                    </Button>
                </Modal.Footer>
            </Modal>

            <Modal show={showErrorModal} onHide={() => setShowErrorModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>Buchung fehlgeschlagen</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="alert alert-danger mb-4">{error}</div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowErrorModal(false)}>
                        Schließen
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default BookingForm;