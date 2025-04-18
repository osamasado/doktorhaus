"use client";

import React, { useState, useImperativeHandle, forwardRef, useRef } from 'react';
import { Form } from 'react-bootstrap';
import { Service } from '@/lib/types';
import { RichTextEditor } from '@/components/admin/index';
import Image from 'next/image';

interface ServiceFormRef {
    validateAndSubmit: () => boolean;
}

interface ServiceFormProps {
    initialService?: Service | null;
    onSubmit: (content: { service: Service }) => void;
}

const ServiceForm = forwardRef<ServiceFormRef, ServiceFormProps>(
    ({ initialService = null, onSubmit }, ref) => {
        // Unified form state
        const [formData, setFormData] = useState<Service>(() => ({
            id: initialService?.id || 0,
            title: initialService?.title || '',
            shortDescription: initialService?.shortDescription || '',
            longDescription: initialService?.longDescription || '',
            imageUrl: initialService?.imageUrl || '',
            imageAltText: initialService?.imageAltText || '',
        }));

        const [errors, setErrors] = useState({
            title: '',
            shortDescription: '',
            longDescription: '',
            image: ''
        });

        const fileInputRef = useRef<HTMLInputElement>(null);

        const handleChange = (field: keyof Service, value: string) => {
            setFormData(prev => ({ ...prev, [field]: value }));
            setErrors(prev => ({ ...prev, [field]: '' }));
        };

        const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const file = e.target.files?.[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    if (event.target?.result) {
                        handleChange('imageUrl', event.target.result as string);
                    }
                };
                reader.readAsDataURL(file);
            }
        };

        const validateForm = (): boolean => {
            const newErrors = {
                title: !formData.title ? 'Title is required' : '',
                shortDescription: !formData.shortDescription ? 'Short description is required' : '',
                longDescription: !formData.longDescription ? 'Long description is required' : '',
                image: '' // Optional for now
            };

            setErrors(newErrors);
            return !Object.values(newErrors).some(error => error);
        };

        useImperativeHandle(ref, () => ({
            validateAndSubmit: () => {
                const isValid = validateForm();
                if (isValid) {
                    onSubmit({ service: formData });
                }
                return isValid;
            },
        }));

        return (
            <Form>
                <Form.Group controlId="formServiceTitle" className="mb-3">
                    <Form.Label>Service Title*</Form.Label>
                    <Form.Control
                        value={formData.title}
                        onChange={(e) => handleChange('title', e.target.value)}
                        type="text"
                        placeholder="Enter service title"
                        isInvalid={!!errors.title}
                    />
                    <Form.Control.Feedback type="invalid">
                        {errors.title}
                    </Form.Control.Feedback>
                </Form.Group>

                <Form.Group controlId="formServiceShortDescription" className="mb-3">
                    <Form.Label>Short Description*</Form.Label>
                    <Form.Control
                        as="textarea"
                        rows={3}
                        value={formData.shortDescription}
                        onChange={(e) => handleChange('shortDescription', e.target.value)}
                        isInvalid={!!errors.shortDescription}
                    />
                    <Form.Control.Feedback type="invalid">
                        {errors.shortDescription}
                    </Form.Control.Feedback>
                </Form.Group>

                <Form.Group controlId="formServiceLongDescription" className="mb-3">
                    <Form.Label>Long Description*</Form.Label>
                    <RichTextEditor
                        markdown={formData.longDescription}
                        onChange={(content) => handleChange('longDescription', content.value)}
                    />
                    {errors.longDescription && (
                        <div className="invalid-feedback d-block">
                            {errors.longDescription}
                        </div>
                    )}
                </Form.Group>

                <Form.Group controlId="formServiceImage" className="mb-3">
                    <Form.Label>Image</Form.Label>
                    <Form.Control
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        ref={fileInputRef}
                        isInvalid={!!errors.image}
                    />
                    <Form.Control.Feedback type="invalid">
                        {errors.image}
                    </Form.Control.Feedback>

                    {formData.imageUrl && (
                        <div className="mt-3">
                            <Image
                                src={formData.imageUrl}
                                alt={formData.imageAltText || formData.title || 'Service image'}
                                width={200}
                                height={150}
                                style={{
                                    objectFit: 'cover',
                                    maxWidth: '100%',
                                    height: 'auto'
                                }}
                            />
                        </div>
                    )}
                </Form.Group>

                <Form.Group controlId="formServiceAltText" className="mb-3">
                    <Form.Label>Image Alt Text</Form.Label>
                    <Form.Control
                        type="text"
                        placeholder="Describe the image for accessibility"
                        value={formData.imageAltText}
                        onChange={(e) => handleChange('imageAltText', e.target.value)}
                    />
                </Form.Group>
            </Form>
        );
    }
);

ServiceForm.displayName = 'ServiceForm';
export default ServiceForm;