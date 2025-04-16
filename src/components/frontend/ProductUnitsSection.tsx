"use client"; // This is crucial for Next.js 13+ when using client-side features

import React from "react";
import { Card, Badge, Button, Row, Col } from "react-bootstrap";
import '@/styles/frontend/product-unit.css';
import { useRouter } from 'next/navigation';

interface ProductUnit {
    id: string | number;
    name: string;
    description: string | null;
    status: "AVAILABLE" | "UNAVAILABLE" | string;
}

interface ProductUnitsSectionProps {
    units?: ProductUnit[];
}

const ProductUnitsSection = ({ units = [] }: ProductUnitsSectionProps) => {
    const router = useRouter();
    if (!units || units.length === 0) {
        return null;
    }

    return (
        <section className="my-5">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Projekt Einheiten</h2>
            <Row xs={1} md={2} lg={3} className="g-4">
                {units.map((unit) => (
                    <Col key={unit.id}>
                        <Card className="h-100 shadow-sm unit-card">
                            <Card.Body>
                                <Card.Title className="d-flex justify-content-between align-items-start">
                                    {unit.name}
                                    <Badge
                                        bg={unit.status === "AVAILABLE" ? "success" : "secondary"}
                                        pill
                                        className="unit-badge"
                                    >
                                        {unit.status ===  "AVAILABLE" ? "Verfügbar" : "Gebucht"}
                                    </Badge>
                                </Card.Title>
                                <Card.Text className="text-muted">{unit.description}</Card.Text>
                            </Card.Body>
                            <Card.Footer className="bg-transparent border-top-0">
                                {unit.status === "AVAILABLE" ? (
                                    <Button
                                        variant="outline-primary"
                                        className="w-100"
                                        onClick={() => router.push(`/booking/${unit.id}`)}
                                    >
                                        Jetzt Buchen
                                    </Button>
                                ) : (
                                    <Button variant="outline-secondary" disabled className="w-100">
                                        Unverfügbar
                                    </Button>
                                )}
                            </Card.Footer>
                        </Card>
                    </Col>
                ))}
            </Row>
        </section>
    );
};

export default ProductUnitsSection;