import React, { useState } from 'react';
import { Form, Button } from 'react-bootstrap';

interface Slide {
    image: string;
    description: string;
    link: string;
}

interface SliderSectionProps {
    onContentChange: (slides: Slide[]) => void;
}

const SliderSection: React.FC<SliderSectionProps> = ({ onContentChange }) => {
    const [slides, setSlides] = useState<Slide[]>([]);

    const handleAddSlide = () => {
        const newSlide: Slide = { image: '', description: '', link: '' };
        setSlides([...slides, newSlide]);
    };

    const handleSlideChange = (index: number, field: keyof Slide, value: string) => {
        const updatedSlides = slides.map((slide, i) =>
            i === index ? { ...slide, [field]: value } : slide
        );
        setSlides(updatedSlides);
        onContentChange(updatedSlides);
    };

    return (
        <Form.Group controlId="formSliderContent" className="mb-3">
            <Form.Label>Slider Content</Form.Label>
            {slides.map((slide, index) => (
                <div key={index} className="mb-3">
                    <Form.Control
                        type="text"
                        placeholder="Image URL"
                        value={slide.image}
                        onChange={(e) => handleSlideChange(index, 'image', e.target.value)}
                        className="mb-2"
                    />
                    <Form.Control
                        type="text"
                        placeholder="Description"
                        value={slide.description}
                        onChange={(e) => handleSlideChange(index, 'description', e.target.value)}
                        className="mb-2"
                    />
                    <Form.Control
                        type="text"
                        placeholder="Link"
                        value={slide.link}
                        onChange={(e) => handleSlideChange(index, 'link', e.target.value)}
                    />
                </div>
            ))}
            <Button onClick={handleAddSlide}>Add Slide</Button>
        </Form.Group>
    );
};

export default SliderSection;
