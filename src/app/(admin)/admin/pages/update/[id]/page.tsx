"use client";

import React, {useEffect, useRef, useState} from 'react';
import {Modal, Button, Form} from 'react-bootstrap';
import {SectionForm, SectionTable} from '@/components/admin';
import {Section} from '@/lib/types';
import { useRouter } from "next/navigation";
import {FaSpinner} from "react-icons/fa";

interface SectionFormRef {
    validateAndSubmit: () => boolean; // or Promise<boolean> if async
}


const UpdatePageForm = ({ params }: { params: Promise<{ id: string }> }) => {
    const [showSectionModal, setShowSectionModal] = useState(false);
    const [sections, setSections] = useState<Section[]>([]);
    const [selectedSection, setSelectedSection] = useState<Section | null>(null);
    const [isEditSectionMode, setIsEditSectionMode] = useState(false);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string>("");
    // State for the page fields
    const [title, setTitle] = useState<string>('');
    const [description, setDescription] = useState<string>('');
    const [link, setLink] = useState<string>('');

    // State for validation errors
    const [titleError, setTitleError] = useState<string>('');
    const [linkError, setLinkError] = useState<string>('');

    // Ref to access the SectionForm's validation function
    const sectionFormRef = useRef<SectionFormRef>(null);
    const router = useRouter();
    const { id } = React.use(params);

    useEffect(() => {
        const fetchPage = async () => {
            try {
                const response = await fetch(`/api/pages/${id}`);
                if (!response.ok) {
                    const errorData = await response.json();
                    setError(errorData.error || 'Failed to save page');
                    return;
                }
                const data = await response.json();
                setTitle(data.title);
                setDescription(data.description || '');
                setLink(data.link);
                setSections(data.sections);
                setLoading(false);
            } catch (error: unknown) {
                console.log(error);
                setLoading(false);
            }
        };

        fetchPage();
    }, [id]);



    // Validate the title field
    const validateTitle = () => {
        if (!title.trim()) {
            setTitleError('Title is required.');
            return false;
        }
        setTitleError('');
        return true;
    };

    // Validate the link field
    const validateLink = () => {
        if (!link.trim()) {
            setLinkError('Link is required.');
            return false;
        }
        setLinkError('');
        return true;
    };

    // Handle saving a section
    const handleSaveSection = () => {
        if (sectionFormRef.current) {
            const isFormValid = sectionFormRef.current.validateAndSubmit();
            if (isFormValid) {
                setShowSectionModal(false); // Close the modal
                setSelectedSection(null);
            }
        }
    };

    // Handle updating a section
    const handleUpdateSection = (updatedSection: Section) => {
        const updatedSections = sections.map((section) =>
            section.id === updatedSection.id ? updatedSection : section
        );
        setSections(updatedSections);
    };

    const handleEditSection = (section: Section) => {
        console.log('section services: ', section.services)

        if(section.type === 'SERVICES_SECTION') {
            console.log('section content: ', section.content)
        }
        setSelectedSection(section);
        setIsEditSectionMode(true);
        setShowSectionModal(true);
    };

// Function to handle section delete
    const handleDeleteSection = (id: number) => {
        const updatedSections = sections.filter((section) => section.id !== id);
        setSections(updatedSections);
    };

    const handelSectionFormChange = (content: ({ section: Section })) => {
        if (selectedSection) {
            handleUpdateSection(content.section);
        } else {
            const allSection = [...sections, content.section];
            setSections(allSection);
        }
    }

    // Handle saving the entire page
    const handleSavePage = async () => {
        // Validate the title and link fields
        const isTitleValid = validateTitle();
        const isLinkValid = validateLink();

        if (isTitleValid && isLinkValid) {
            // Prepare the page data
            const pageData = {
                title,
                description,
                link,
                sections,
            };
            console.log(pageData);

            try {
                const response = await fetch(`/api/pages/${id}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(pageData),
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    setError(errorData.error || 'Failed to save page');
                    return;
                }
                router.push("/admin/pages");
            } catch (error: unknown) {
                console.log(error);
            }

        }
    };

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <FaSpinner className="animate-spin text-4xl text-blue-500"/>
            <span className="ml-2 text-lg">Loading...</span>
        </div>
    );

    return (
        <div>
            {error && <p className="text-danger">{error}</p>}
            {/* Title Field */}
            <Form.Group controlId="formTitle" className="mb-3">
                <Form.Label>Title</Form.Label>
                <Form.Control
                    type="text"
                    placeholder="Enter title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    isInvalid={!!titleError}
                />
                <Form.Control.Feedback type="invalid">
                    {titleError}
                </Form.Control.Feedback>
            </Form.Group>

            {/* Link Field */}
            <Form.Group controlId="formLink" className="mb-3">
                <Form.Label>Link</Form.Label>
                <Form.Control
                    type="text"
                    placeholder="Enter link"
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    isInvalid={!!linkError}
                />
                <Form.Control.Feedback type="invalid">
                    {linkError}
                </Form.Control.Feedback>
            </Form.Group>

            {/* Description Field */}
            <Form.Group controlId="formDescription" className="mb-3">
                <Form.Label>Description</Form.Label>
                <Form.Control
                    as="textarea"
                    rows={3}
                    placeholder="Enter description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />
            </Form.Group>

            {/* Sections Display */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                <h2>Sections</h2>
                <Button variant="primary" onClick={() => setShowSectionModal(true)}>
                    Add Section
                </Button>
            </div>
            <SectionTable sections={sections} onEdit={handleEditSection} onDelete={handleDeleteSection} />

            {/* Section Modal */}
            <Modal size="lg" show={showSectionModal} onHide={() => setShowSectionModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>{isEditSectionMode ? 'Edit Section' : 'Add Section'}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <SectionForm
                        ref={sectionFormRef}
                        newOrder={sections.length + 1}
                        initialSection={selectedSection}
                        onChange={handelSectionFormChange}
                    />
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowSectionModal(false)}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={handleSaveSection}>
                        {isEditSectionMode ? 'Save Changes' : 'Add Section'}
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* Save Page Button */}
            <Button variant="success" onClick={handleSavePage} className="mt-3">
                Save Page
            </Button>
        </div>
    );
};

export default UpdatePageForm;