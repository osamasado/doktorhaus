"use client";

import React, { useState, useImperativeHandle, forwardRef } from 'react';
import { Form } from 'react-bootstrap';
import { Service } from '@/lib/types';
import {RichTextEditor} from '@/components/admin/index';
import Image from 'next/image'

interface ServiceFormProps {
    initialService: Service | null;
    onSubmit: (content: ({ service: Service })) => void;
}

const ServiceForm = forwardRef(({ initialService, onSubmit }: ServiceFormProps, ref) => {
    const [service, setService] = useState<Service>(initialService || {
        id: 0,
        title: '',
        shortDescription: '',
        longDescription: '',
        imageUrl: '',
        imageAltText: '',
    });
    const [title, setTitle] = useState<string>(service?.title || '');
    const [shortDescription, setShortDescription] = useState<string>(service?.shortDescription || '');
    const [longDescription, setLongDescription] = useState<string>(service?.longDescription || '');
    const [imageUrl, setImageUrl] = useState<string>(service?.imageUrl || '');
    const [imageAltText, setImageAltText] = useState<string>(service?.imageAltText || '');
    const [errors, setErrors] = useState({ title: '', shortDescription: '', longDescription: '', image: '' });


    // Handle title change
    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setTitle(e.target.value);
        setErrors((prev) => ({ ...prev, title: '' }));
    };

    // Handle short Description change
    const handleShortDescriptionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setShortDescription(e.target.value);
        setErrors((prev) => ({ ...prev, shortDescription: '' }));
    };

    // Handle long Description change
    const handleLongDescriptionChange = (content: { value: string }) => {
        setLongDescription(content.value);
        setErrors((prev) => ({ ...prev, longDescription: '' }));
    };

    const handleImageChange = (file: File) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const url = event.target?.result as string;
            setImageUrl(url);
            setErrors((prev) => ({ ...prev, image: '' }));
        };
        reader.readAsDataURL(file);
    };

    const handleAltTextChange = (value: string) => {
        setImageAltText(value);
    };

    // Validate main form fields
    const validateServiceForm = () => {
        let isValid = true;
        const newErrors = { title: '', shortDescription: '', longDescription: '', image: '' };

        if (!title.trim()) {
            newErrors.title = 'Title is required.';
            isValid = false;
        }
        if (!shortDescription.trim()) {
            newErrors.shortDescription = 'Short Description is required.';
            isValid = false;
        }
        if (!longDescription.trim()) {
            newErrors.longDescription = 'Long Description is required.';
            isValid = false;
        }
        // if (!imageUrl.trim()) {
        //     newErrors.image = 'Image is required.';
        //     isValid = false;
        // }

        setErrors(newErrors);
        return isValid;
    };

    // Expose the validation function to the parent
    useImperativeHandle(ref, () => ({
        validateAndSubmit: () => {
            const isMainFormValid = validateServiceForm();
            if (isMainFormValid) {
                service.id = initialService? initialService.id : 0;
                service.title = title;
                service.shortDescription = shortDescription;
                service.longDescription = longDescription;
                service.imageUrl = imageUrl;
                service.imageAltText = imageAltText;
                setService(service);
                onSubmit({service});
                return true; // Form is valid
            } else {
                return false; // Form has errors
            }
        },
    }));

    return (
        <Form>
            <Form.Group controlId="formServiceTitle" className="mb-3">
                <Form.Label>Service Title</Form.Label>
                <Form.Control
                    value={title}
                    onChange={handleTitleChange}
                    type="text"
                    placeholder="Enter service title"
                    isInvalid={!!errors.title}
                />
                <Form.Control.Feedback type="invalid">
                    {errors.title}
                </Form.Control.Feedback>
            </Form.Group>

            <Form.Group controlId="formServiceShortDescription" className="mb-3">
                <Form.Label>Short Description</Form.Label>
                <Form.Control
                    as="textarea"
                    rows={3}
                    value={shortDescription}
                    onChange={handleShortDescriptionChange}
                    isInvalid={!!errors.shortDescription}
                />
                <Form.Control.Feedback type="invalid">
                    {errors.shortDescription !== ''}
                </Form.Control.Feedback>
            </Form.Group>
            <Form.Group controlId="formServiceLongDescription" className="mb-3">
                <Form.Label>Long Description</Form.Label>
                <RichTextEditor
                    markdown={longDescription}
                    onChange={handleLongDescriptionChange}
                    isInvalid={!!errors.longDescription}
                />
            </Form.Group>

            <Form.Group controlId="formServiceAltText" className="mb-3">
                {/* Alt Text Input */}
                <Form.Label>Alt Text</Form.Label>
                <Form.Control
                    type="text"
                    placeholder="Enter alt text for the image"
                    value={imageAltText}
                    onChange={(e) => handleAltTextChange(e.target.value)}
                    className="mt-3"
                />
            </Form.Group>
            <Form.Group controlId="formServiceImage" className="mb-3">
                <Form.Label>Upload Image</Form.Label>
                <Form.Control
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                        const target = e.target as HTMLInputElement;
                        const file = target.files?.[0];
                        if (file) {
                            handleImageChange(file);
                        }
                    }}
                    isInvalid={!!errors.image}
                />
                <Form.Control.Feedback type="invalid">
                    {errors.image}
                </Form.Control.Feedback>

                {/* Display Uploaded Image */}
                {imageUrl && (
                    <div className="mt-3">
                        <Image
                            src={imageUrl}
                            alt={title || 'Uploaded'}
                            style={{
                                width: '10%',
                                height: 'auto',
                                maxWidth: '100%'
                            }}
                            quality={75} // Default is 75, adjust between 1-100
                            priority={false} // Set true if above-the-fold (affects LCP)
                        />
                    </div>
                )}
            </Form.Group>
        </Form>
    );
});
ServiceForm.displayName = 'ServiceForm';
export default ServiceForm;