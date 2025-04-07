"use client";

import React, {useState, useEffect} from 'react';
import {Form, Button, Card, Container, Row, Col, Modal, Spinner} from 'react-bootstrap';
import {useRouter} from 'next/navigation';
import {getUserByMail} from "@/lib/controllers/userController";

interface BookingFormProps {
    unit: {
        id: number;
        name: string;
        description: string;
        product?: {
            id: string;
            title: string;
            withGarage: boolean;
            withPark: boolean;
        };
    };
    onSuccess?: () => void;
}

const BookingForm: React.FC<BookingFormProps> = ({unit, onSuccess}) => {
    const router = useRouter();
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        phone: '',
        date: '',
        notes: '',
        withGarage: false,
        withPark: false,
    });

    const [terms, setTerms] = useState({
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

    // Timer logic
    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(prevTime => {
                if (prevTime <= 1) {
                    clearInterval(timer);
                    router.back(); // Redirects to the previous page when time is up
                    return 0;
                }
                return prevTime - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [router]);

    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
    };


    const handleChange = (e) => {
        const { name, type, checked, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleTermsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {name, checked} = e.target;
        setTerms(prev => ({...prev, [name]: checked}));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');
        setShowErrorModal(false);

        const allTermsAccepted = terms.termsAccepted && terms.privacyAccepted && terms.riskInformationAccepted && terms.cancellationAccepted;

        try {
            // Validate all terms are accepted
            if (!allTermsAccepted) {
                return NextResponse.json(
                    { error: 'Damit Sie Ihre Buchung eingereichen können, müssen die allgemeine Geschäftsbedingungen akzeptiert werden.' },
                    { status: 400 }
                );
            }

            let userData;
            const user = await getUserByMail(formData.email);
            if (user) {
                userData = user;
            } else {  // First create/update user
                const userResponse = await fetch('/api/auth/users', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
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
                    return NextResponse.json(
                        { error: 'Failed to save user information' },
                        { status: 400 }
                    );
                }

                userData = await userResponse.json();
            }

            // Then create booking
            const bookingResponse = await fetch('/api/booking', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    unitId: unit.id,
                    userId: userData.id,
                    notes: formData.notes,
                    withPark: formData.withPark,
                    withGarage: formData.withGarage,
                }),
            });
            //
            const result = await bookingResponse.json();
            if (!bookingResponse.ok) {
                return NextResponse.json(
                    { error: result.error || 'Failed to create booking' },
                    { status: 400 }
                );
            }


            const emailResponse = await fetch('/api/send-email', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    to: formData.email,          // Required
                    firstName: formData.firstName, // Required
                    lastName: formData.lastName,
                    unitName: 'OSAMA',         // Required
                    projectTitle: 'TEST Project',
                    notes: formData.notes
                }),
            });

            console.log(emailResponse);

            setShowSuccessModal(true);
            onSuccess?.();
        } catch (err) {
            setError(err.message || 'Failed to complete booking');
            setShowErrorModal(true); // Show error modal when an error occurs
        } finally {
            setIsSubmitting(false);
        }
    };



    return (
        <Container className="my-4">
            <h5 className="text-danger text-center mb-3">
                Zeit verbleibend: {formatTime(timeLeft)}
            </h5>
            <Form onSubmit={handleSubmit}>
                {/* Section 1: Unit Information */}
                <Card className="mb-4">
                    <Card.Header as="h5">Einheit Details</Card.Header>
                    <Card.Body>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Projekt</Form.Label>
                                    <Form.Control plaintext readOnly defaultValue={unit.product.title}/>
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label>Einheitsnummer</Form.Label>
                                    <Form.Control plaintext readOnly defaultValue={unit.name}/>
                                </Form.Group>
                            </Col>
                        </Row>
                        <Form.Group className="mb-3">
                            <Form.Label>Beschreibung</Form.Label>
                            <Form.Control
                                as="textarea"
                                plaintext
                                readOnly
                                defaultValue={unit.description}
                                rows={3}
                            />
                        </Form.Group>
                    </Card.Body>
                </Card>

                {/* Section 2: User Information */}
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

                {/* Section 3: Booking Details */}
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
                                    {(unit.product?.withPark) && (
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
                                    {(unit.product?.withGarage) && (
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

                {/* Section 4: Terms and Conditions */}
                <Card className="mb-4">
                    {/*<Card.Header as="h5">Terms & Conditions</Card.Header>*/}
                    <Card.Header as="h5">Allgemeine Geschäftsbedingungen</Card.Header>
                    <Card.Body>
                        <Form.Group className="mb-3">
                            <Form.Check
                                type="checkbox"
                                id="termsAccepted"
                                name="termsAccepted"
                                label={
                                    <>
                                        I accept the <a href="/data/AGBs Doktorhaus GmbH.pdf"
                                                        target="_blank" download>Doktorhaus GmbH AGBs</a>
                                    </>
                                }
                                checked={terms.termsAccepted}
                                onChange={handleTermsChange}
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Check
                                type="checkbox"
                                id="privacyAccepted"
                                name="privacyAccepted"
                                label={
                                    <>
                                        I accept the <a href="/data/Datenschutzerklärung der Doktorhaus GmbH.pdf"
                                                        target="_blank" download>Datenschutzerklärung der Doktorhaus GmbH</a>
                                    </>
                                }
                                checked={terms.privacyAccepted}
                                onChange={handleTermsChange}
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Check
                                type="checkbox"
                                id="riskInformationAccepted"
                                name="riskInformationAccepted"
                                label={
                                    <>
                                        I accept the <a href="/data/Risikobelehrung Doktorhaus GmbH.pdf"
                                                        target="_blank" download>Risikobelehrung Doktorhaus GmbH</a>
                                    </>
                                }
                                checked={terms.riskInformationAccepted}
                                onChange={handleTermsChange}
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Check
                                type="checkbox"
                                id="cancellationAccepted"
                                name="cancellationAccepted"
                                label={
                                    <>
                                        I accept the <a href="/data/Widerrufsbelehrung Doktorhaus GmbH.pdf"
                                                        target="_blank" download>Widerrufsbelehrung Doktorhaus GmbH</a>
                                    </>
                                }
                                checked={terms.cancellationAccepted}
                                onChange={handleTermsChange}
                                required
                            />
                        </Form.Group>
                    </Card.Body>
                </Card>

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

            {/* Success Modal */}
            <Modal show={showSuccessModal} onHide={() => router.push('/')}>
                <Modal.Header closeButton>
                    <Modal.Title>Buchung Einreichen</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <p>Ihre Buchung für {unit.name} wurde eingereicht!</p>
                    <p>Sie erhlaten eine Bestätigungsmail an {formData.email} sobald Ihre Buchung überprüft wird.</p>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="primary" onClick={() => router.push(`/products/${unit.product.id}`)}>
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
                    <Button variant="secondary" onClick={() => router.push(`/products/${unit.product.id}`)}>
                        Zurück
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default BookingForm;