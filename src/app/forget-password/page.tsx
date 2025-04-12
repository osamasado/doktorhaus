'use client';

import React, { useState } from 'react';
import { Form, Button, Alert, Container, Row, Col, Card } from 'react-bootstrap';
import Link from "next/link";

export default function ResetPasswordPage() {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault();

        const response = await fetch('/api/auth/forget-password', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email }),
        });

        if (response.ok) {
            setMessage('A password reset link has been sent to your email.');
            setError('');
        } else {
            setError('Failed to send the reset link. Please check the email address.');
            setMessage('');
        }
    };

    return (
        <Container
            fluid
            className="d-flex align-items-center justify-content-center"
            style={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}
        >
            <Row className="w-100">
                <Col md={{ span: 4, offset: 4 }}>
                    <Card className="shadow-lg">
                        <Card.Body>
                            <h3 className="text-center mb-4">Reset Password</h3>
                            {error && (
                                <Alert variant="danger" className="text-center">
                                    {error}
                                </Alert>
                            )}
                            {message && (
                                <Alert variant="success" className="text-center">
                                    {message}
                                </Alert>
                            )}
                            <Form onSubmit={handleReset}>
                                <Form.Group className="mb-3" controlId="formEmail">
                                    <Form.Label>Email Address</Form.Label>
                                    <Form.Control
                                        type="email"
                                        placeholder="Enter your email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                    />
                                </Form.Group>

                                <Button variant="primary" type="submit" className="w-100">
                                    Send Reset Link
                                </Button>
                            </Form>

                            <div className="mt-3 text-center">
                                <small>
                                    Remembered your password?{' '}
                                    <Link href={"/login"} className="text-blue-500 hover:underline">
                                        Login here
                                    </Link>
                                </small>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}