"use client";

import React, {useEffect, useState, useImperativeHandle, forwardRef} from "react";
import RichTextEditor from "@/components/admin/RichTextEditor";
import { Form } from 'react-bootstrap';

interface LongTextSectionProps {
    text: string;
    onChange: (content: { text: string }) => void;
    isInvalid?: boolean;
}
const LongTextSection = forwardRef(({ text: initialValue, onChange, isInvalid }: LongTextSectionProps, ref) => {
    const [text, setText] = useState<string>(initialValue);
    const [error, setError] = useState<string>('');

    useEffect(() => {
        setText(initialValue);
    }, [initialValue]);

    const handleContentTextChange = (content: { value: string }) => {
        const value = content.value;
        setText(value);
        onChange({ text: value });
        setError(false); // Clear error when the user types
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
        <Form.Group controlId="formLongTextSection" className="mb-3">
            <Form.Label>Content</Form.Label>
            <RichTextEditor
                markdown={text}
                onChange={handleContentTextChange}
                isInvalid={!!error || isInvalid}
            />
        </Form.Group>
    );
});

LongTextSection.displayName = 'LongTextSection';
export default  LongTextSection;

