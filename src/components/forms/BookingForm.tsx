"use client";

import React, {useState} from 'react';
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
    });

    const [terms, setTerms] = useState({
        termsAccepted: false,
        privacyAccepted: false,
        cancellationAccepted: false,
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [showSuccessModal, setShowSuccessModal] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const {name, value} = e.target;
        setFormData(prev => ({...prev, [name]: value}));
    };

    const handleTermsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const {name, checked} = e.target;
        setTerms(prev => ({...prev, [name]: checked}));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');

        try {
            // Validate all terms are accepted
            if (!terms.termsAccepted || !terms.privacyAccepted || !terms.cancellationAccepted) {
                throw new Error('Please accept all terms and conditions');
            }

            let userData;
            const user = await getUserByMail(formData.email);
            console.log(user);
            if(user) {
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
                    throw new Error('Failed to save user information');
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
                }),
            });

            if (!bookingResponse.ok) {
                throw new Error('Failed to create booking');
            }

            setShowSuccessModal(true);
            onSuccess?.();
        } catch (err) {
            setError(err.message || 'Failed to complete booking');
        } finally {
            setIsSubmitting(false);
        }
    };

    const allTermsAccepted = terms.termsAccepted && terms.privacyAccepted && terms.cancellationAccepted;

    return (
        <Container className="my-4">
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
                    <Card.Header as="h5">Kunden Information</Card.Header>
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
                                        I accept the <a href="/uploads/teams_and_conditions/terms_of_service.pdf"
                                                        target="_blank" download>Terms of Service</a>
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
                                        I accept the <a href="/uploads/teams_and_conditions/privacy_policy.pdf"
                                                        target="_blank" download>Privacy Policy</a>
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
                                id="cancellationAccepted"
                                name="cancellationAccepted"
                                label={
                                    <>
                                        I accept the <a href="/uploads/teams_and_conditions/cancellation_policy.pdf"
                                                        target="_blank" download>Cancellation Policy</a>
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
                            'Buchung bestätigen'
                        )}
                    </Button>
                </div>
            </Form>

            {/* Success Modal */}
            <Modal show={showSuccessModal} onHide={() => router.push('/')}>
                <Modal.Header closeButton>
                    <Modal.Title>Booking Confirmed</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <p>Your booking for {unit.name} has been confirmed!</p>
                    <p>A confirmation has been sent to {formData.email}.</p>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="primary" onClick={() => router.push(`/products/${unit.product.id}`)}>
                        Return Home
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default BookingForm;