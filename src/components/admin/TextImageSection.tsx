"use client";

import React, {forwardRef, useEffect, useImperativeHandle, useState, useRef} from 'react';
import ImageSection from './ImageSection';
import LongTextSection from './LongTextSection';
import { Form } from 'react-bootstrap';

interface TextImageSectionProps {
    text: string;
    imageUrl: string;
    altText: string;
    onChange: (content: { text: string; imageUrl: string; altText: string;  }) => void;
}

interface SectionRef {
    validate: () => boolean;
}

const TextImageSection = forwardRef(({
                                         text: initialContentText,
                                         imageUrl: initialImageUrl,
                                         altText: initialAltText,
                                         onChange,
                                     }: TextImageSectionProps, ref) => {
    const [text, setContentText] = useState<string>(initialContentText);
    const [imageUrl, setImageUrl] = useState<string>(initialImageUrl);
    const [altText, setAltText] = useState<string>(initialAltText);
    const [textError, setTextError] = useState<string>('');
    const [imageError, setImageError] = useState<string>('');

    // Refs to access child components' validation functions
    const longTextSectionRef = useRef<SectionRef>(null);
    const imageSectionRef = useRef<SectionRef>(null);

    // Update the local state if the `initialValue` prop changes
    useEffect(() => {
        setContentText(initialContentText);
        setImageUrl(initialImageUrl);
        setAltText(initialAltText);
    }, [initialImageUrl, initialAltText, initialContentText]);


    const handleImageChange = (imageData: { imageUrl: string; altText: string }) => {
        setImageUrl(imageData.imageUrl);
        setAltText(imageData.altText);
        setTextError('');
        onChange({
            text: text,
            imageUrl: imageData.imageUrl,
            altText: imageData.altText,
        });
    };

    const handleContentChange = (contentData: { text: string }) => {
        setContentText(contentData.text);
        setTextError('');
        onChange({
            text: contentData.text,
            imageUrl: imageUrl,
            altText: altText,
        });
    };

    // Validate the child form
    const validate = () => {
        let isValid = true;

        // Validate LongTextSection
        if (longTextSectionRef.current) {
            const isTextValid = longTextSectionRef.current.validate();
            if (!isTextValid) {
                setTextError('Text content is required.');
                isValid = false;
            } else {
                setTextError('');
            }
        }

        // Validate ImageSection
        if (imageSectionRef.current) {
            const isImageValid = imageSectionRef.current.validate();
            if (!isImageValid) {
                setImageError('Image is required.');
                isValid = false;
            } else {
                setImageError('');
            }
        }

        return isValid;
    };

    // Expose the validation function to the parent
    useImperativeHandle(ref, () => ({
        validate,
    }));

    return (
        <div>
            <Form.Group controlId="formTextImageSection" className="mb-3">
                <Form.Label>Text Image Section: Text(L) Image(R)</Form.Label>
                <LongTextSection
                    text={text}
                    onChange={handleContentChange}
                    isInvalid={textError !== ''}
                    ref={longTextSectionRef}
                />
                <ImageSection
                    imageUrl={imageUrl}
                    altText={altText}
                    onChange={handleImageChange}
                    isInvalid={imageError !== ''}
                    ref={imageSectionRef}
                />
            </Form.Group>
        </div>
    );
});

TextImageSection.displayName = 'TextImageSection';

export default TextImageSection;