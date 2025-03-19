"use client";

import React, {useEffect, useState} from "react";
import RichTextEditor from "@/admin-components/RichTextEditor";
import { Form } from 'react-bootstrap';

interface LongTextSectionProps {
    contentValue: string;
    onChange: (content: { value: string }) => void;
}
const LongTextSection: React.FC<LongTextSectionProps> = ({  contentValue: initialValue,onChange }) => {
    const [contentValue, setContentValue] = useState<string>(initialValue);
    useEffect(() => {
        setContentValue(initialValue);
    }, [initialValue]);
    const handleContentTextChange = (content: { value: string }) => {
        setContentValue(content.value);
        onChange({ value: content.value });
    };
    return (
        <Form.Group controlId="formLongTextSection" className="mb-3">
            <Form.Label>Content</Form.Label>
            <RichTextEditor
                markdown={contentValue}
                onChange={handleContentTextChange}
            />
        </Form.Group>
    );
};
export default  LongTextSection;

