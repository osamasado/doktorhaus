import React, { useState } from 'react';
import { Form, Button } from 'react-bootstrap';

const SliderSection = ({ isDynamic, onContentChange }) => {
    const [slides, setSlides] = useState([]);

    const handleAddSlide = () => {
        const newSlide = { image: '', description: '', link: '' };
        setSlides([...slides, newSlide]);
    };

    const handleSlideChange = (index, field, value) => {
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
                    />
                    <Form.Control
                        type="text"
                        placeholder="Description"
                        value={slide.description}
                        onChange={(e) => handleSlideChange(index, 'description', e.target.value)}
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