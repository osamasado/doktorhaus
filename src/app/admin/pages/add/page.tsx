"use client";

import React, { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { Button, Form, Table } from "react-bootstrap";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { v4 as uuidv4 } from 'uuid';
import { SimpleTextSection, ImageSection, LongTextSection, SectionTable, TextImageSection, ImageTextSection, DynamicSliderSection } from "@/app/admin/components";
import {SectionType, Section, SectionContent, FormData, TextSectionContent} from "@/app/admin/types";

export default function AddPage() {
    const router = useRouter();
    const [error, setError] = useState<string>("");

    // Section state (only for temporary form input before saving to sections array)
    const [sectionContent, setSectionContent] = useState<SectionContent>(null);
    const [selectedSection, setSelectedSection] = useState<Section | null>(null);

    const { register, watch, handleSubmit, control, setValue, getValues, trigger,  formState: { errors }, } = useForm<FormData>({
        defaultValues: {
            title: "",
            description: "",
            link: "",
            sections: [],
            sectionType: null,
            sectionTitle: "",
            sectionOrder: 1,
            dynamicSliderType: "",
            dynamicSliderSource: ""
        },
    });

    const sections = watch("sections", []);
    const selectedSectionType = watch("sectionType");
    const selectedSectionTitle = watch("sectionTitle");
    const selectedSectionOrder = watch("sectionOrder");

    const onSubmit = async (data: FormData) => {
        try {
            const response = await fetch("/api/pages", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });

            if (!response.ok) throw new Error("Failed to save page");
            router.push("/admin/pages");
        } catch (err: any) {
            setError(err.message);
        }
    };

    const handleImageSectionChange = (content: { imageUrl: string; altText: string }) => {
        setSectionContent({imageUrl: content.imageUrl, altText: content.altText});
    };
    const handleSimpleTextSectionChange = (content: { value: string }) => {
        setSectionContent({text: content.value});
    };
    const handleLongTextSectionChange = (content: { value: string }) => {
        setSectionContent({text: content.value});
    };
    const handleTextImageSectionChange = (content: { imageUrl: string; altText: string, text: string }) => {
        setSectionContent({imageUrl: content.imageUrl, altText: content.altText, text: content.text});
    };
    const handleImageTextSectionChange = (content: { imageUrl: string; altText: string, text: string }) => {
        setSectionContent({imageUrl: content.imageUrl, altText: content.altText, text: content.text});
    };
    const handleDynamicSliderChange = (content: { type: string; source: string }) => {
        setSectionContent({type: content.type, source: content.source});
    };
    const handleUpdateSection = (updatedSection: Section) => {
        // Update the sections array with the new data
        const updatedSections = sections.map((section) =>
            section.id === updatedSection.id ? updatedSection : section
        );

        // Update the state with the new sections array
        setValue<"sections">("sections", updatedSections);
        const nextSectionOrder = updatedSections.length + 1;
        // Reset section fields
        setValue<"sectionType">("sectionType", null);
        setValue<"sectionTitle">("sectionTitle", "");
        setValue<"sectionOrder">("sectionOrder", nextSectionOrder);
        setSelectedSection(null); // Clear the selected section
    };

    const handleSaveSection = async () => {
        // Manually trigger validation
        const isValid = await trigger(["sectionType", "sectionTitle", "sectionOrder"]);

        if (!isValid) return; // Stop if validation fails

        if (!selectedSectionType || !sectionContent || !selectedSectionOrder) return;

        // if(selectedSectionType === 'DYNAMIC_SLIDER') {
        //     const customValidation = await trigger(["dynamicSliderType", "dynamicSliderSource"]);
        //     if(!customValidation) return;
        // }

        if(selectedSection !== null) {
            selectedSection.title = selectedSectionTitle;
            selectedSection.content = JSON.stringify(sectionContent);
            selectedSection.type = selectedSectionType;
            selectedSection.order = selectedSectionOrder;
            handleUpdateSection(selectedSection);
        } else {
            const newSection: Section = {
                id: uuidv4(),
                title: selectedSectionTitle,
                type: selectedSectionType,
                content: JSON.stringify(sectionContent),
                order: selectedSectionOrder,
            };

            // Update sections state
            const updatedSections = [...getValues("sections"), newSection];
            setValue("sections", updatedSections);
            // Calculate the next section order
            const nextSectionOrder = updatedSections.length + 1;
            // Reset section fields
            setValue<"sectionType">("sectionType", null);
            setValue<"sectionTitle">("sectionTitle", "");
            setValue<"sectionOrder">("sectionOrder", nextSectionOrder);
            setSectionContent("");
        }
    };

    const setSectionType = (sectionType: keyof typeof SectionType ) => {
        setValue<"sectionType">("sectionType", sectionType);
    }

    const renderSectionFields = () => {
        switch (selectedSectionType) {
            case "SIMPLE_TEXT":
                <SimpleTextSection contentValue={(sectionContent as TextSectionContent)?.text || ""} onChange={handleSimpleTextSectionChange} />
            case "IMAGE":
                return (
                    <ImageSection
                        imageUrl={(sectionContent as ImageSectionContent)?.imageUrl || ""}
                        altText={(sectionContent as ImageSectionContent)?.altText || ""}
                        onChange={handleImageSectionChange}
                    />
                );
            case "LONG_TEXT":
                return <LongTextSection contentValue={sectionContent.text} onChange={handleLongTextSectionChange} />;
            case "TEXT_IMAGE":
                return (
                    <TextImageSection
                        imageUrl={(sectionContent as TextImageSectionContent)?.imageUrl || ""}
                        altText={(sectionContent as TextImageSectionContent)?.altText || ""}
                        contentText={(sectionContent as TextImageSectionContent)?.text || ""}
                        onChange={handleTextImageSectionChange} // Fix typo here
                     />
                );
            case "IMAGE_TEXT":
                return (
                    <ImageTextSection
                        imageUrl={(sectionContent as ImageTextSectionContent)?.imageUrl || ""}
                        altText={(sectionContent as ImageTextSectionContent)?.altText || ""}
                        contentText={(sectionContent as ImageTextSectionContent)?.text || ""}
                        onChange={handleImageTextSectionChange} // Fix typo here
                    />
                );
            case "DYNAMIC_SLIDER":
                return (
                    <DynamicSliderSection
                        type={(sectionContent as DynamicSliderSectionContent)?.type || ""}
                        source={(sectionContent as DynamicSliderSectionContent)?.source || ""}
                        onChange={handleDynamicSliderChange} // Fix typo here
                    />
                );
            default:
                return null;
        }
    };

    // Function to handle section update
    const handleEditSection = (section: Section) => {
        setSelectedSection(section);
        setSectionContent(JSON.parse(section.content));
        setValue<"sectionType">("sectionType", section.type);
        setValue<"sectionTitle">("sectionTitle", section.title);
        setValue<"sectionOrder">("sectionOrder", section.order);
    };

// Function to handle section delete
    const handleDeleteSection = (id: string) => {
        const updatedSections = sections.filter((section) => section.id !== id);
        setValue<"sections">("sections", updatedSections);
        const nextSectionOrder = updatedSections.length + 1;
        setValue<"sectionOrder">("sectionOrder", nextSectionOrder);
    };

    const handeAddSectionOnClick = () => {
        setSectionType("SIMPLE_TEXT");
        setSectionContent({text: ""});
        const nextSectionOrder = sections.length + 1;
        setValue<"sectionOrder">("sectionOrder", nextSectionOrder);
        setSelectedSection(null);
    }

    return (
        <div>
            <h1>Add New Page</h1>
            {error && <p className="text-danger">{error}</p>}

            <Form onSubmit={handleSubmit(onSubmit)}>
                {/* Title Field */}
                <Form.Group controlId="formTitle" className="mb-3">
                    <Form.Label>Title</Form.Label>
                    <Form.Control
                        type="text"
                        placeholder="Enter page title"
                        {...register<"title">("title", { required: true })}
                    />
                </Form.Group>
                {errors.title && (
                    <span style={{ color: 'red' }}>{errors.title.message}</span>
                )}

                {/* Link Field */}
                <Form.Group controlId="formLink" className="mb-3">
                    <Form.Label>Link</Form.Label>
                    <Form.Control
                        type="text"
                        placeholder="Enter page link"
                        {...register<"link">("link", { required: true })}
                    />
                </Form.Group>
                {errors.link && (
                    <span style={{ color: 'red' }}>{errors.link.message}</span>
                )}

                {/* Description Field */}
                <Form.Group controlId="formDescription" className="mb-3">
                    <Form.Label>Description</Form.Label>
                    <Form.Control as="textarea" rows={3} placeholder="Enter description" {...register<"description">("description")} />
                </Form.Group>

                {/* Sections Display */}
                <div>
                    <h2>Sections</h2>
                    <SectionTable sections={sections} onEdit={handleEditSection} onDelete={handleDeleteSection} />
                </div>

                {/* Add Section Button */}
                <Button variant="primary" onClick={handeAddSectionOnClick} className="mb-3">
                    Add Section
                </Button>

                {/* Section Form */}
                {selectedSectionType && (
                    <div className="border p-3 mb-3">
                        <Form.Group controlId="formSectionType" className="mb-3">
                            <Form.Label>Section Type</Form.Label>
                            <Form.Select {...register<"sectionType">("sectionType", {required: "Section type is required"})}>
                                <option value="">-- Select Section Type --</option>
                                {Object.entries(SectionType).map(([key, value]) => (
                                    <option key={key} value={key}> {/* ✅ Use the enum key */}
                                        {value}
                                    </option>
                                ))}
                            </Form.Select>
                        </Form.Group>
                        {errors.sectionType && (
                            <span style={{ color: 'red' }}>{errors.sectionType.message}</span>
                        )}

                        <Form.Group controlId="formSectionTitle" className="mb-3">
                            <Form.Label>Section Title</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Enter section title"
                                {...register<"sectionTitle">("sectionTitle", { required: "Section title is required" })}
                            />
                        </Form.Group>
                        {errors.sectionTitle && (
                            <span style={{ color: 'red' }}>{errors.sectionTitle.message}</span>
                        )}

                        <Form.Group controlId="formSectionOrder" className="mb-3">
                            <Form.Label>Section Order</Form.Label>
                            <Form.Control
                                type="number"
                                placeholder="Enter section order"
                                {...register<"sectionOrder">("sectionOrder", { required: "Section order is required",  min: { value: 1, message: "Order must be at least 1" }, })}
                            />
                        </Form.Group>
                        {errors.sectionOrder && (
                            <span style={{ color: 'red' }}>{errors.sectionOrder.message}</span>
                        )}

                        {renderSectionFields()}

                        <Button variant="success" onClick={handleSaveSection}>
                            Save Section
                        </Button>
                    </div>
                )}

                {/* Submit and Cancel Buttons */}
                <div className="mt-3">
                    <Button variant="secondary" onClick={() => router.push("/admin/pages")}>
                        Cancel
                    </Button>
                    <Button variant="primary" type="submit" className="ms-2">
                        Save Page
                    </Button>
                </div>
            </Form>
        </div>
    );
}
