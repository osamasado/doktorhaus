import React, {useEffect, useState} from 'react';
import ImageSection from './ImageSection';
import LongTextSection from './LongTextSection';
import { Form } from 'react-bootstrap';

interface TextImageSectionProps {
    imageUrl: string;
    altText: string;
    contentText: string;
    onChange: (content: { imageUrl: string; altText: string; text: string }) => void;
}

const TextImageSection: React.FC<TextImageSectionProps> = ({
                                                               imageUrl: initialImageUrl,
                                                               altText: initialAltText,
                                                               contentText: initialContentText,
                                                               onChange,
                                                           }) => {
    const [imageUrl, setImageUrl] = useState<string>(initialImageUrl);
    const [altText, setAltText] = useState<string>(initialAltText);
    const [contentText, setContentText] = useState<string>(initialContentText);
    // Update the local state if the `initialValue` prop changes
    useEffect(() => {
        setImageUrl(initialImageUrl);
        setAltText(initialAltText);
        setContentText(initialContentText);
    }, [initialImageUrl, initialAltText, initialContentText]);


    const handleImageChange = (imageData: { imageUrl: string; altText: string }) => {
        setImageUrl(imageData.imageUrl);
        setAltText(imageData.altText);
        onChange({
            imageUrl: imageData.imageUrl,
            altText: imageData.altText,
            text: contentText,
        });
    };

    const handleContentChange = (contentData: { value: string }) => {
        setContentText(contentData.value);
        onChange({
            imageUrl: imageUrl,
            altText: altText,
            text: contentData.value,
        });
    };

    return (
        <div>
            <Form.Group controlId="formTextImageSection" className="mb-3">
                <Form.Label>Text Image Section: Text(L) Image(R)</Form.Label>
                <LongTextSection
                    contentValue={contentText}
                    onChange={handleContentChange}
                />
                <ImageSection
                    imageUrl={imageUrl}
                    altText={altText}
                    onChange={handleImageChange}
                />
            </Form.Group>
        </div>
    );
};

export default TextImageSection;