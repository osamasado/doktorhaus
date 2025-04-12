'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Form, Button, Alert, Container, Row, Col, Card } from 'react-bootstrap';
import Link from "next/link";

export default function LoginPage() {
    const [email, setEmail] = useState('test@test.de');
    const [password, setPassword] = useState('1');
    const [error, setError] = useState('');
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();

        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, password }),
        });

        if (response.ok) {
            const data = await response.json();
            // Redirect based on role
            if (data.role == 'admin') {
                await router.push('/admin');  // Ensure this is awaited
            } else {
                await router.push('/');  // Ensure this is awaited
            }
        } else {
            setError('Invalid email or password. Please try again.');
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
                            <h3 className="text-center mb-4">Welcome Back</h3>
                            {error && (
                                <Alert variant="danger" className="text-center">
                                    {error}
                                </Alert>
                            )}
                            <Form onSubmit={handleLogin}>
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

                                <Form.Group className="mb-3" controlId="formPassword">
                                    <Form.Label>Password</Form.Label>
                                    <Form.Control
                                        type="password"
                                        placeholder="Enter your password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                    />
                                </Form.Group>

                                <Button variant="primary" type="submit" className="w-100">
                                    Login
                                </Button>
                            </Form>

                            <div className="mt-3 text-center">
                                <small>
                                    Don’t have an account?{' '}
                                    <Link href={"/register"} className="text-blue-500 hover:underline">
                                        Register here
                                    </Link>
                                </small>
                                <br />
                                <small>
                                    Forgot your password?{' '}
                                    <Link href={"/forget-password"} className="text-blue-500 hover:underline">
                                        Reset it here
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
