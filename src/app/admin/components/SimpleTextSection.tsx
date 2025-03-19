import React, { useState, useEffect  } from 'react';
import { Form } from 'react-bootstrap';

interface SimpleTextSectionProps {
    contentValue: string;
    onChange: (content: { value: string }) => void;
}
const SimpleTextSection: React.FC<SimpleTextSectionProps> = ({ contentValue: initialValue,onChange }) => {
    const [contentValue, setContentValue] = useState<string>(initialValue);
    // Update the local state if the `initialValue` prop changes
    useEffect(() => {
        setContentValue(initialValue);
    }, [initialValue]);
    const handleContentTextChange = (value: string) => {
        setContentValue(value);
        onChange({ value: value });
    };
    return (
        <Form.Group controlId="formSimpleTextContent" className="mb-3">
            <Form.Label>Text Content</Form.Label>
            <Form.Control
                as="textarea"
                rows={3}
                value={contentValue}
                onChange={(e) => handleContentTextChange(e.target.value)}
            />
        </Form.Group>
    );
};
export default SimpleTextSection;

