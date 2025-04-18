"use client";

import React, { useState, forwardRef, useRef, useImperativeHandle } from 'react';
import { BsPencilSquare, BsTrash } from "react-icons/bs";
import { Service } from "@/lib/types";
import { Button, Table, Modal } from "react-bootstrap";
import { ServiceForm } from '@/components/admin/index';

interface ServiceSectionProps {
    initialServices?: Service[];
    onChange: (content: { services: Service[] }) => void;
}

export interface ServiceSectionRef {
    // Add any methods you want to expose via ref
    validateAndSubmit: () => Promise<boolean>;
}

const ServiceSection = forwardRef<ServiceSectionRef, ServiceSectionProps>(
    ({ initialServices = [], onChange }, ref) => {
        const [services, setServices] = useState<Service[]>(initialServices);
        const [showServiceModal, setShowServiceModal] = useState(false);
        const [selectedService, setSelectedService] = useState<Service | null>(null);
        const [isEditServiceMode, setIsEditServiceMode] = useState(false);
        const serviceFormRef = useRef<{ validateAndSubmit: () => Promise<boolean> }>(null);

        // Expose methods via ref
        useImperativeHandle(ref, () => ({
            validateAndSubmit: async () => {
                if (serviceFormRef.current) {
                    return await serviceFormRef.current.validateAndSubmit();
                }
                return false;
            }
        }));

        const handleEditService = (serviceId: number) => {
            const selectedService = services.find((service) => service.id === serviceId);
            setSelectedService(selectedService ?? null);
            setIsEditServiceMode(true);
            setShowServiceModal(true);
        };

        const handleDeleteService = (serviceId: number) => {
            const currentServices = services.filter((service) => service.id !== serviceId);
            setServices(currentServices);
            onChange({ services: currentServices });
        };

        const handleUpdateService = (updatedService: Service) => {
            const updatedServices = services.map((service) =>
                service.id === updatedService.id ? updatedService : service
            );
            setServices(updatedServices);
            onChange({ services: updatedServices });
        };

        const handleSaveService = async () => {
            if (serviceFormRef.current) {
                const isFormValid = await serviceFormRef.current.validateAndSubmit();
                if (isFormValid) {
                    setShowServiceModal(false);
                    setSelectedService(null);
                }
            }
        };

        const handleSubmitServiceForm = (content: { service: Service }) => {
            if (selectedService) {
                handleUpdateService(content.service);
            } else {
                const allServices = [...services, content.service];
                setServices(allServices);
                onChange({ services: allServices });
            }
        };

        return (
            <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                    <h2>Services</h2>
                    <Button variant="primary" onClick={() => {
                        setSelectedService(null);
                        setIsEditServiceMode(false);
                        setShowServiceModal(true);
                    }}>
                        Add Service
                    </Button>
                </div>

                <Table striped bordered hover responsive>
                    <thead>
                    <tr>
                        <th>ID</th>
                        <th>Title</th>
                        <th>Description</th>
                        <th>Actions</th>
                    </tr>
                    </thead>
                    <tbody>
                    {services.map((service, index) => (
                        <tr key={service.id || index}>
                            <td>{index + 1}</td>
                            <td>{service.title}</td>
                            <td>{service.shortDescription}</td>
                            <td>
                                <Button
                                    variant="outline-primary"
                                    size="sm"
                                    className="me-2"
                                    onClick={() => handleEditService(service.id)}
                                    title="Edit Service"
                                >
                                    <BsPencilSquare/>
                                </Button>
                                <Button
                                    variant="outline-danger"
                                    size="sm"
                                    onClick={() => handleDeleteService(service.id)}
                                    title="Delete Service"
                                >
                                    <BsTrash/>
                                </Button>
                            </td>
                        </tr>
                    ))}
                    </tbody>
                </Table>

                <Modal size="lg" show={showServiceModal} onHide={() => {
                    setShowServiceModal(false);
                    setSelectedService(null);
                }}>
                    <Modal.Header closeButton>
                        <Modal.Title>{isEditServiceMode ? 'Edit Service' : 'Add Service'}</Modal.Title>
                    </Modal.Header>
                    <Modal.Body>
                        <ServiceForm
                            ref={serviceFormRef}
                            initialService={selectedService}
                            onSubmit={handleSubmitServiceForm}
                        />
                    </Modal.Body>
                    <Modal.Footer>
                        <Button variant="secondary" onClick={() => {
                            setShowServiceModal(false);
                            setSelectedService(null);
                        }}>
                            Close
                        </Button>
                        <Button variant="primary" onClick={handleSaveService}>
                            {isEditServiceMode ? 'Save Changes' : 'Add Service'}
                        </Button>
                    </Modal.Footer>
                </Modal>
            </div>
        );
    }
);

ServiceSection.displayName = 'ServiceSection';
export default ServiceSection;