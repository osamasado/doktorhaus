"use client";

import React, {useState, useEffect, useImperativeHandle, forwardRef, useRef} from 'react';
import {BsPencilSquare, BsTrash} from "react-icons/bs";
import {Section, Service} from "@/app/admin/types";
import {Button, Table, Modal} from "react-bootstrap";
import { ServiceForm } from '@/app/admin/components';

interface ServiceSectionProps {
    initialServices: Service[];
    onChange: (content: { services: Service[] }) => void;
}
const ServiceSection = forwardRef(({initialServices, onChange}: ServiceSectionProps, ref) => {
    const [services, setServices] = useState<Service[]>(initialServices || []);
    const [showServiceModal, setShowServiceModal] = useState(false);
    const [selectedService, setSelectedService] = useState<Service | null>(null);
    const [isEditServiceMode, setIsEditServiceMode] = useState(false);

    console.log('InitialServices: ',services);
    // Ref to access the SectionForm's validation function
    const serviceFormRef = useRef(null);

    const handleEditService = (serviceId: number) => {
        const selectedService = services.find((service) => service.id === serviceId);
        setSelectedService(selectedService);
        setIsEditServiceMode(true);
        setShowServiceModal(true);
    }

    const handleDeleteService = (serviceId: number) => {
        const currentServices = services.filter((service) => service.id !== serviceId);
        setServices(currentServices);
    }

    // Handle updating a section
    const handleUpdateService = (updatedService: Service) => {
        const updatedServices = services.map((service) =>
            service.id === updatedService.id ? updatedService : service
        );
        setServices(updatedServices);
    };

    // Handle saving a section
    const handleSaveService = () => {
        if (serviceFormRef.current) {
            const isFormValid = serviceFormRef.current.validateAndSubmit();
            if (isFormValid) {
                setShowServiceModal(false); // Close the modal
                setSelectedService(null);
            }
        }
    };

    const handelSubmitServiceForm = (content: ({ service: Service })) => {
        console.log('Osama : ', content.service);
        if (selectedService) {
            handleUpdateService(content.service);
        } else {
            const allServices = [...services, content.service];
            console.log('All Services:', allServices);
            setServices(allServices);
            onChange( { services: allServices });
        }
    }


    return (
        <div>
            {/* Sections Display */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <h2>Services</h2>
                <Button variant="primary" onClick={() => setShowServiceModal(true)}>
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
                    <tr key={index + 1}>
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

            {/* Section Modal */}
            <Modal size="lg" show={showServiceModal} onHide={() =>{setShowServiceModal(false); setSelectedService(null)}}>
                <Modal.Header closeButton>
                    <Modal.Title>{isEditServiceMode ? 'Edit Service' : 'Add Service'}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <ServiceForm
                        ref={serviceFormRef}
                        initialService={selectedService}
                        onSubmit={handelSubmitServiceForm}
                    />
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => {setShowServiceModal(false); setSelectedService(null)}}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={handleSaveService}>
                        {isEditServiceMode ? 'Save Changes' : 'Add Service'}
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
});
export default ServiceSection;

