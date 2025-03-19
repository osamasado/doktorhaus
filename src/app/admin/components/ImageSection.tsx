import React, {useEffect, useState} from 'react';
import { Form } from 'react-bootstrap';

interface ImageSectionProps {
    imageUrl: string;
    altText: string;
    onChange: (content: { imageUrl: string; altText: string }) => void;
}

const ImageSection: React.FC<ImageSectionProps> = ({ imageUrl: initialUrl, altText: initialAltText, onChange }) => {
    const [imageUrl, setImageUrl] = useState<string>(initialUrl);
    const [altText, setAltText] = useState<string>(initialAltText);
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
            onChange({ imageUrl: url, altText: altText }); // Pass both URL and alt text
        };
        reader.readAsDataURL(file);
    };

    const handleAltTextChange = (value: string) => {
        setAltText(value);
        onChange({ imageUrl: imageUrl, altText: value }); // Pass both URL and alt text
    };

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
                    onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                            handleImageChange(file);
                        }
                    }}
                />

                {/* Display Uploaded Image */}
                {imageUrl && (
                    <div className="mt-3">
                        <img
                            src={imageUrl}
                            alt={altText || 'Uploaded'}
                            style={{ maxWidth: '10%', height: 'auto' }}
                        />
                    </div>
                )}
            </Form.Group>
        </div>
    );
};

export default ImageSection;