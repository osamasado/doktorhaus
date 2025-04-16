"use client";

import React, {useEffect, useState, useImperativeHandle, forwardRef} from 'react';
import Image from 'next/image'
import { Form } from 'react-bootstrap';

interface ImageSectionProps {
    imageUrl: string;
    altText: string;
    onChange: (content: { imageUrl: string; altText: string }) => void;
    isInvalid?: boolean;
}

const ImageSection = forwardRef(({ imageUrl: initialUrl, altText: initialAltText, onChange, isInvalid }: ImageSectionProps, ref) => {
    const [imageUrl, setImageUrl] = useState<string>(initialUrl);
    const [altText, setAltText] = useState<string>(initialAltText);
    const [error, setError] = useState<string>('');
    // Update the local state if the `initialValue` prop changes
    useEffect(() => {
        setImageUrl(initialUrl);
        setAltText(initialAltText);
    }, [initialUrl, initialAltText]);

    const handleImageChange = (file: File) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const url = event.target?.result as string;
            setImageUrl(url);
            setError('');
            onChange({ imageUrl: url, altText: altText }); // Pass both URL and alt text
        };
        reader.readAsDataURL(file);
    };

    const handleAltTextChange = (value: string) => {
        setAltText(value);
        onChange({ imageUrl: imageUrl, altText: value }); // Pass both URL and alt text
    };

    // Validate the child form
    const validate = () => {
        if (!imageUrl.trim()) {
            setError('Image is required.');
            return false;
        }
        setError('');
        return true;
    };

    // Expose the validation function to the parent
    useImperativeHandle(ref, () => ({
        validate,
    }));

    return (
        <div>
            <Form.Group controlId="formImageSectionAltText" className="mb-3">
                {/* Alt Text Input */}
                <Form.Label>Alt Text</Form.Label>
                <Form.Control
                    type="text"
                    placeholder="Enter alt text for the image"
                    value={altText}
                    onChange={(e) => handleAltTextChange(e.target.value)}
                    className="mt-3"
                />
            </Form.Group>
            <Form.Group controlId="formImageSectionImage" className="mb-3">
                <Form.Label>Upload Image</Form.Label>
                <Form.Control
                    type="file"
                    accept="image/*"
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        const file = e.target.files?.[0];
                        if (file) {
                            handleImageChange(file);
                        }
                    }}
                    isInvalid={!!error || isInvalid}
                />
                <Form.Control.Feedback type="invalid">
                    {error}
                </Form.Control.Feedback>

                {/* Display Uploaded Image */}
                {imageUrl && (
                    <div className="mt-3">
                        <Image
                            src={imageUrl}
                            alt={altText || 'Uploaded'}
                            width={100}  // Set appropriate width based on your maxWidth (10% of container)
                            height={100} // Set appropriate height to maintain aspect ratio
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
        </div>
    );
});
ImageSection.displayName = 'ImageSection';
export default ImageSection;