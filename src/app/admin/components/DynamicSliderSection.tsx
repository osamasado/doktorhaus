import React, { useState, useEffect  } from 'react';
import { Form } from 'react-bootstrap';

interface DynamicSectionProps {
    type: string;
    source: string;
    onChange: (content: { type: string, source: string }) => void;
}
interface TypeOption {
    value: string;
    label: string;
}
const DynamicSliderSection: React.FC<DynamicSectionProps> = ({ type: initialType, source: initialSource , onChange}) => {
    const [selectedType, setSliderType] = useState<string>(initialType);
    const [selectedSource, setSliderSource] = useState<string>(initialSource);
    // Update the local state if the `initialValue` prop changes
    useEffect(() => {
        setSliderType(initialType);
        setSliderSource(initialSource);
    }, [initialType, initialSource]);

    // Static options for the select dropdown
    const typeOptions: SelectOption[] = [
        { value: 'SLIDER', label: 'Slider' },
        { value: 'CAROUSEL', label: 'Carousel' },
    ];

    const sourceOptions: SelectOption[] = [
        { value: 'PRODUCTS', label: 'Products' },
    ];
    const handleTypeChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        const newSelectedValue = event.target.value;
        setSliderType(newSelectedValue);
        onChange({ type: newSelectedValue, source: selectedSource }); // Notify parent of changes
    };
    const handleSourceChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        const newSelectedValue = event.target.value;
        setSliderSource(newSelectedValue);
        onChange({ type: selectedType, source: newSelectedValue }); // Notify parent of changes
    };
    return (
        <div>
            <Form.Group controlId="dynamicSliderType" className="mb-3">
                <Form.Label>Slider Type</Form.Label>
                <Form.Select
                    value={selectedType}
                    onChange={handleTypeChange}
                    required
                >
                    <option value="">--Select slider type--</option>
                    {typeOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </Form.Select>
            </Form.Group>
            <Form.Group controlId="dynamicSliderSource" className="mb-3">
                <Form.Label>Slider Source</Form.Label>
                <Form.Select
                    value={selectedSource}
                    onChange={handleSourceChange}
                    required
                >
                    <option value="">--Select slider type--</option>
                    {sourceOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                            {option.label}
                        </option>
                    ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                    Please select an option.
                </Form.Control.Feedback>
            </Form.Group>
        </div>
    );
};
export default DynamicSliderSection;

