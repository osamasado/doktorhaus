"use client";

import React, { useState, useRef, useImperativeHandle, forwardRef } from 'react';
import { Form } from 'react-bootstrap';
import {Section, SectionContent, SectionType, Service} from '@/lib/types';
import {
    SimpleTextSection,
    LongTextSection,
    ImageSection,
    TextImageSection,
    ImageTextSection,
    DynamicSliderSection, ServiceSection
} from '@/components/admin/index';

interface SectionFormProps {
    initialSection: Section | null;
    newOrder : number;
    onChange: (content: ({ section: Section })) => void;
}

interface SectionRef {
    validate: () => boolean;
}

interface ServiceSectionRef {
    reset: () => void;
    getServices: () => Service[];
}

const SectionForm = forwardRef(({ initialSection, newOrder, onChange }: SectionFormProps, ref) => {
    const [section, setSection] = useState<Section>(initialSection || {
        id: 0,
        title: '',
        type: '',
        content: {} as SectionContent,
        order: newOrder,
        services: []
    });
    const [type, setSectionType] = useState<string>(section?.type || '');
    const [title, setSectionTitle] = useState<string>(section?.title || '');
    const [order, setSectionOrder] = useState<number>(section?.order || newOrder);
    const [content, setSectionContent] = useState<SectionContent>(section?.content || null);
    const [errors, setErrors] = useState({ type: '', title: '', order: '' });

    // Ref to access the child form's validation function
    const childFormRef = useRef<SectionRef>(null);
    const ServiceSectionRef = useRef<ServiceSectionRef>(null);

    // Handle type change
    const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const selectedType = e.target.value;
        setSectionType(selectedType);
        setErrors((prev) => ({ ...prev, type: '' }));
    };

    // Handle title change
    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSectionTitle(e.target.value);
        setErrors((prev) => ({ ...prev, title: '' }));
    };

    // Handle order change
    const handleOrderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setSectionOrder(Number(e.target.value));
        setErrors((prev) => ({ ...prev, order: '' }));
    };

    const handleSimpleTextSectionChange = (content: { text: string }) => {
        setSectionContent({ text: content.text });
    };

    const handleLongTextSectionChange = (content: { text: string }) => {
        setSectionContent({ text: content.text });
    };

    const handleImageSectionChange = (content: { imageUrl: string; altText: string }) => {
        setSectionContent({imageUrl: content.imageUrl, altText: content.altText});
    };

    const handleTextImageSectionChange = (content: { text: string, imageUrl: string; altText: string,  }) => {
        setSectionContent({text: content.text, imageUrl: content.imageUrl, altText: content.altText });
    };

    const handleImageTextSectionChange = (content: { text: string, imageUrl: string; altText: string }) => {
        setSectionContent({ text: content.text, imageUrl: content.imageUrl, altText: content.altText });
    };

    const handleDynamicSliderChange = (content: { type: string; dataSource: string }) => {
        setSectionContent(content);
    };
    const handleServiceSectionChange = (content: { services: Service[] }) => {
        console.log('content.services: ',content.services);
        setSectionContent({services: content.services });
    };

    // Validate main form fields
    const validateSectionForm = () => {
        let isValid = true;
        const newErrors = { type: '', title: '', order: '' };

        if (!type) {
            newErrors.type = 'Type is required.';
            isValid = false;
        }
        if (!title.trim()) {
            newErrors.title = 'Title is required.';
            isValid = false;
        }
        if (!order) {
            newErrors.order = 'Order is required.';
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    // Expose the validation function to the parent
    useImperativeHandle(ref, () => ({
        validateAndSubmit: () => {
            const isMainFormValid = validateSectionForm();
            let isChildFormValid = true;

            // Validate child form (if applicable)
            if (type === 'SIMPLE_TEXT' && childFormRef.current) {
                isChildFormValid = childFormRef.current.validate();
            }
            if (type === 'LONG_TEXT' && childFormRef.current) {
                isChildFormValid = childFormRef.current.validate();
            }
            if (type === 'IMAGE' && childFormRef.current) {
                isChildFormValid = childFormRef.current.validate();
            }
            if (type === 'TEXT_IMAGE' && childFormRef.current) {
                isChildFormValid = childFormRef.current.validate();
            }
            if (type === 'IMAGE_TEXT' && childFormRef.current) {
                isChildFormValid = childFormRef.current.validate();
            }
            if (type === 'DYNAMIC_SLIDER' && childFormRef.current) {
                isChildFormValid = childFormRef.current.validate();
            }

            if (isMainFormValid && isChildFormValid) {
                section.id = initialSection? initialSection.id : 0;
                section.type = type;
                section.order = order;
                section.title = title;
                section.content = content;
                setSection(section);
                onChange({section});
                return true; // Form is valid
            } else {
                return false; // Form has errors
            }
        },
    }));

    return (
        <Form>
            <Form.Group controlId="formSectionType" className="mb-3">
                <Form.Label>Section Type</Form.Label>
                <Form.Select value={type} onChange={handleTypeChange}>
                    <option value="">-- Select Section Type --</option>
                    {Object.entries(SectionType).map(([key, value]) => (
                        <option key={key} value={key}>
                            {value}
                        </option>
                    ))}
                </Form.Select>
                {errors.type && <p style={{ color: 'red' }}>{errors.type}</p>}
            </Form.Group>

            <Form.Group controlId="formSectionTitle" className="mb-3">
                <Form.Label>Section Title</Form.Label>
                <Form.Control
                    value={title}
                    onChange={handleTitleChange}
                    type="text"
                    placeholder="Enter section title"
                />
                {errors.title && <p style={{ color: 'red' }}>{errors.title}</p>}
            </Form.Group>

            <Form.Group controlId="formSectionOrder" className="mb-3">
                <Form.Label>Section Order</Form.Label>
                <Form.Control
                    value={order}
                    onChange={handleOrderChange}
                    type="number"
                    placeholder="Enter section order"
                />
                {errors.order && <p style={{ color: 'red' }}>{errors.order}</p>}
            </Form.Group>

            {/* Render child form based on selected type */}
            {type === 'SIMPLE_TEXT' && (
                <SimpleTextSection
                    text={(content as { text: string })?.text || ''}
                    onChange={handleSimpleTextSectionChange}
                    ref={childFormRef}
                />
            )}
            {type === 'LONG_TEXT' && (
                <LongTextSection
                    text={(content as { text: string })?.text || ''}
                    onChange={handleLongTextSectionChange}
                    ref={childFormRef}
                />
            )}
            {type === 'IMAGE' && (
                <ImageSection
                    imageUrl={(content as { imageUrl: string, altText: string })?.imageUrl || ""}
                    altText={(content as { imageUrl: string, altText: string })?.altText || ""}
                    onChange={handleImageSectionChange}
                    ref={childFormRef}
                />
            )}
            {type === 'TEXT_IMAGE' && (
                <TextImageSection
                    text={(content as { text: string, imageUrl: string, altText: string })?.text || ""}
                    imageUrl={(content as { text: string, imageUrl: string, altText: string })?.imageUrl || ""}
                    altText={(content as { text: string, imageUrl: string, altText: string })?.altText || ""}
                    onChange={handleTextImageSectionChange}
                    ref={childFormRef}
                />
            )}
            {type === 'IMAGE_TEXT' && (
                <ImageTextSection
                    text={(content as { text: string, imageUrl: string, altText: string })?.text || ""}
                    imageUrl={(content as { text: string, imageUrl: string, altText: string })?.imageUrl || ""}
                    altText={(content as { text: string, imageUrl: string, altText: string })?.altText || ""}
                    onChange={handleImageTextSectionChange}
                    ref={childFormRef}
                />
            )}
            {type === 'DYNAMIC_SLIDER' && (
                <DynamicSliderSection
                    type={(content as { type: string, dataSource: string })?.type || ""}
                    dataSource={(content as { type: string, dataSource: string })?.dataSource || ""}
                    onChange={handleDynamicSliderChange}
                    ref={childFormRef}
                />
            )}
            {type === 'SERVICES_SECTION' && (
                <ServiceSection
                    initialServices={(content as { services: Service[] })?.services || []}
                    onChange={handleServiceSectionChange}
                    ref={ServiceSectionRef}
                />
            )}
        </Form>
    );
});

SectionForm.displayName = 'SectionForm';

export default SectionForm;