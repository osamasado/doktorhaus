"use client";

import React, { useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { Form } from 'react-bootstrap';

interface DynamicSectionProps {
    type: string;
    dataSource: string;
    onChange: (content: { type: string; dataSource: string }) => void;
}

interface SelectOption {
    value: string;
    label: string;
}

const DynamicSliderSection = forwardRef(({
                                             type: initialType,
                                             dataSource: initialSource,
                                             onChange
                                         }: DynamicSectionProps, ref) => {
    const [type, setSliderType] = useState<string>(initialType);
    const [dataSource, setSliderSource] = useState<string>(initialSource);
    const [errorType, setErrorType] = useState<string>('');
    const [errorSource, setErrorSource] = useState<string>('');

    useEffect(() => {
        setSliderType(initialType);
        setSliderSource(initialSource);
    }, [initialType, initialSource]);

    const typeOptions: SelectOption[] = [
        { value: 'SLIDER', label: 'Slider' },
        { value: 'CAROUSEL', label: 'Carousel' },
    ];

    const sourceOptions: SelectOption[] = [
        { value: 'PRODUCTS', label: 'Products' },
    ];

    const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const value = e.target.value;
        setSliderType(value);
        onChange({ type: value, dataSource });
        setErrorType('');
    };

    const handleSourceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const value = e.target.value;
        setSliderSource(value);
        onChange({ type, dataSource: value });
        setErrorSource('');
    };

    const validateSlider = (): boolean => {
        let isValid = true;
        if (!type) {
            setErrorType('Type is required.');
            isValid = false;
        }
        if (!dataSource) {
            setErrorSource('Source is required.');
            isValid = false;
        }
        if (isValid) {
            setErrorType('');
            setErrorSource('');
        }
        return isValid;
    };

    useImperativeHandle(ref, () => ({
        validateSlider,
    }));

    return (
        <div>
            <Form.Group controlId="dynamicSliderType" className="mb-3">
                <Form.Label>Slider Type</Form.Label>
                <Form.Select
                    value={type}
                    onChange={handleTypeChange}
                    required
                    isInvalid={!!errorType}
                >
                    <option value="">--Select slider type--</option>
                    {typeOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                    {errorType}
                </Form.Control.Feedback>
            </Form.Group>
            <Form.Group controlId="dynamicSliderSource" className="mb-3">
                <Form.Label>Slider Data Source</Form.Label>
                <Form.Select
                    value={dataSource}
                    onChange={handleSourceChange}
                    required
                    isInvalid={!!errorSource}
                >
                    <option value="">--Select slider source--</option>
                    {sourceOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                    {errorSource}
                </Form.Control.Feedback>
            </Form.Group>
        </div>
    );
});

DynamicSliderSection.displayName = 'DynamicSliderSection';

export default DynamicSliderSection;