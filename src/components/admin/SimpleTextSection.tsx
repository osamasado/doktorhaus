"use client";

import React, { useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { Form } from 'react-bootstrap';

interface SimpleTextSectionProps {
    text: string;
    onChange: (content: { text: string }) => void;
}

const SimpleTextSection = forwardRef(({ text: initialValue, onChange }: SimpleTextSectionProps, ref) => {
    const [text, setText] = useState<string>(initialValue);
    const [error, setError] = useState<string>('');

    // Update the local state if the `initialValue` prop changes
    useEffect(() => {
        setText(initialValue);
    }, [initialValue]);

    // Handle text change
    const handleContentTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setText(value);
        onChange({ text: value });
        setError(''); // Clear error when the user types
    };

    // Validate the child form
    const validate = () => {
        if (!text.trim()) {
            setError('Text content is required.');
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
        <Form.Group controlId="formSimpleTextContent" className="mb-3">
            <Form.Label>Text Content</Form.Label>
            <Form.Control
                as="textarea"
                rows={3}
                value={text}
                onChange={handleContentTextChange}
                isInvalid={!!error}
            />
            <Form.Control.Feedback type="invalid">
                {error}
            </Form.Control.Feedback>
        </Form.Group>
    );
});

SimpleTextSection.displayName = 'SimpleTextSection';

export default SimpleTextSection;