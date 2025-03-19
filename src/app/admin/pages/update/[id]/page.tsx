"use client";

import React, { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { Button, Form, Table } from "react-bootstrap";
import { useRouter } from "next/navigation";
import { v4 as uuidv4 } from "uuid";
import { SimpleTextSection, ImageSection, LongTextSection, SectionTable, TextImageSection, ImageTextSection, DynamicSliderSection } from "@/app/admin/components";
import {SectionType, Section, SectionContent, FormData, TextSectionContent} from "@/app/admin/types";

export default function UpdatePage({ params }: { params: Promise<{ id: string }> }) {
    const router = useRouter();
    const [error, setError] = useState<string>("");
    const [page, setPage] = useState<FormData | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    const { id } = React.use(params);
    const {
        register,
        watch,
        handleSubmit,
        control,
        setValue,
        getValues,
        trigger,
        formState: { errors },
    } = useForm<FormData>({
        defaultValues: {
            title: "",
            description: "",
            link: "",
            sections: [],
            sectionType: null,
            sectionTitle: "",
            sectionOrder: 1,
            dynamicSliderType: "",
            dynamicSliderSource: "",
        },
    });

    const sections = watch("sections", []);
    const selectedSectionType = watch("sectionType");
    const selectedSectionTitle = watch("sectionTitle");
    const selectedSectionOrder = watch("sectionOrder");

    const [sectionContent, setSectionContent] = useState<SectionContent | null>(null);
    const [selectedSection, setSelectedSection] = useState<Section | null>(null);

    // Fetch the page data on mount
    useEffect(() => {
        const fetchPage = async () => {
            try {
                const response = await fetch(`/api/pages/${id}`);
                if (!response.ok) throw new Error("Failed to fetch page");
                const data = await response.json();
                setPage(data);
                setValue("title", data.title);
                setValue("description", data.description);
                setValue("link", data.link);
                setValue("sections", data.sections);
                setLoading(false);
            } catch (err: any) {
                setError(err.message);
                setLoading(false);
            }
        };

        fetchPage();
    }, [id, setValue]);

    const handleImageSectionChange = (content: { imageUrl: string; altText: string }) => {
        setSectionContent({ imageUrl: content.imageUrl, altText: content.altText });
    };

    const handleSimpleTextSectionChange = (content: { value: string }) => {
        setSectionContent({ text: content.value });
    };

    const handleLongTextSectionChange = (content: { value: string }) => {
        setSectionContent({ text: content.value });
    };

    const handleTextImageSectionChange = (content: { imageUrl: string; altText: string; text: string }) => {
        setSectionContent({ imageUrl: content.imageUrl, altText: content.altText, text: content.text });
    };

    const handleImageTextSectionChange = (content: { imageUrl: string; altText: string; text: string }) => {
        setSectionContent({ imageUrl: content.imageUrl, altText: content.altText, text: content.text });
    };

    const handleDynamicSliderChange = (content: { type: string; source: string }) => {
        setSectionContent({ type: content.type, source: content.source });
    };

    const handleUpdateSection = (updatedSection: Section) => {
        const updatedSections = sections.map((section) =>
            section.id === updatedSection.id ? updatedSection : section
        );
        setValue("sections", updatedSections);
        setValue("sectionType", null);
        setValue("sectionTitle", "");
        setValue("sectionOrder", updatedSections.length + 1);
        setSelectedSection(null);
    };

    const handleSaveSection = async () => {
        const isValid = await trigger(["sectionType", "sectionTitle", "sectionOrder"]);
        if (!isValid) return;

        if (!selectedSectionType || !sectionContent || !selectedSectionOrder) return;

        if (selectedSection !== null) {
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
            const updatedSections = [...getValues("sections"), newSection];
            setValue("sections", updatedSections);
            setValue("sectionType", null);
            setValue("sectionTitle", "");
            setValue("sectionOrder", updatedSections.length + 1);
            setSectionContent(null);
        }
    };

    const setSectionType = (sectionType: keyof typeof SectionType) => {
        setValue("sectionType", sectionType);
    };

    const handleEditSection = (section: Section) => {
        setSelectedSection(section);
        setSectionContent(JSON.parse(section.content));
        setValue<"sectionType">("sectionType", section.type);
        setValue<"sectionTitle">("sectionTitle", section.title);
        setValue<"sectionOrder">("sectionOrder", section.order);
    };

    const handleDeleteSection = (id: string) => {
        const updatedSections = sections.filter((section) => section.id !== id);
        setValue("sections", updatedSections);
        setValue("sectionOrder", updatedSections.length + 1);
    };

    const handleAddSectionOnClick = () => {
        setSectionType("SIMPLE_TEXT");
        setSectionContent({ text: "" });
        setValue("sectionOrder", sections.length + 1);
        setSelectedSection(null);
    };

    const onSubmit = async (data: FormData) => {
        try {
            const response = await fetch(`/api/pages/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(data),
            });

            if (!response.ok) throw new Error("Failed to update page");
            router.push("/admin/pages");
        } catch (err: any) {
            setError(err.message);
        }
    };

    if (loading) return <p>Loading...</p>;

    return (
        <div>
            <h1>Update Page</h1>
            {error && <p className="text-danger">{error}</p>}

            <Form onSubmit={handleSubmit(onSubmit)}>
                {/* Title Field */}
                <Form.Group controlId="formTitle" className="mb-3">
                    <Form.Label>Title</Form.Label>
                    <Form.Control
                        type="text"
                        placeholder="Enter page title"
                        {...register("title", { required: true })}
                    />
                </Form.Group>

                {/* Link Field */}
                <Form.Group controlId="formLink" className="mb-3">
                    <Form.Label>Link</Form.Label>
                    <Form.Control
                        type="text"
                        placeholder="Enter page link"
                        {...register("link", { required: true })}
                    />
                </Form.Group>

                {/* Description Field */}
                <Form.Group controlId="formDescription" className="mb-3">
                    <Form.Label>Description</Form.Label>
                    <Form.Control
                        as="textarea"
                        rows={3}
                        placeholder="Enter description"
                        {...register("description")}
                    />
                </Form.Group>

                {/* Sections Display */}
                <div>
                    <h2>Sections</h2>
                    <SectionTable sections={sections} onEdit={handleEditSection} onDelete={handleDeleteSection} />
                </div>

                {/* Add Section Button */}
                <Button variant="primary" onClick={handleAddSectionOnClick} className="mb-3">
                    Add Section
                </Button>

                {/* Section Form */}
                {selectedSectionType && (
                    <div className="border p-3 mb-3">
                        <Form.Group controlId="formSectionType" className="mb-3">
                            <Form.Label>Section Type</Form.Label>
                            <Form.Select {...register("sectionType", { required: "Section type is required" })}>
                                <option value="">-- Select Section Type --</option>
                                {Object.entries(SectionType).map(([key, value]) => (
                                    <option key={key} value={key}>
                                        {value}
                                    </option>
                                ))}
                            </Form.Select>
                        </Form.Group>

                        <Form.Group controlId="formSectionTitle" className="mb-3">
                            <Form.Label>Section Title</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Enter section title"
                                {...register("sectionTitle", { required: "Section title is required" })}
                            />
                        </Form.Group>

                        <Form.Group controlId="formSectionOrder" className="mb-3">
                            <Form.Label>Section Order</Form.Label>
                            <Form.Control
                                type="number"
                                placeholder="Enter section order"
                                {...register("sectionOrder", {
                                    required: "Section order is required",
                                    min: { value: 1, message: "Order must be at least 1" },
                                })}
                            />
                        </Form.Group>

                        {/* Render section-specific fields */}
                        {selectedSectionType === "SIMPLE_TEXT" && (
                            <SimpleTextSection contentValue={(sectionContent as TextSectionContent)?.text || ""} onChange={handleSimpleTextSectionChange} />
                        )}
                        {selectedSectionType === "IMAGE" && (
                            <ImageSection
                                imageUrl={(sectionContent as ImageSectionContent)?.imageUrl || ""}
                                altText={(sectionContent as ImageSectionContent)?.altText || ""}
                                onChange={handleImageSectionChange}
                            />
                        )}
                        {selectedSectionType === "LONG_TEXT" && (
                            <LongTextSection contentValue={sectionContent?.text || ""} onChange={handleLongTextSectionChange} />
                        )}
                        {selectedSectionType === "TEXT_IMAGE" && (
                            <TextImageSection
                                imageUrl={(sectionContent as TextImageSectionContent)?.imageUrl || ""}
                                altText={(sectionContent as TextImageSectionContent)?.altText || ""}
                                contentText={(sectionContent as TextImageSectionContent)?.text || ""}
                                onChange={handleTextImageSectionChange}
                            />
                        )}
                        {selectedSectionType === "IMAGE_TEXT" && (
                            <ImageTextSection
                                imageUrl={(sectionContent as ImageTextSectionContent)?.imageUrl || ""}
                                altText={(sectionContent as ImageTextSectionContent)?.altText || ""}
                                contentText={(sectionContent as ImageTextSectionContent)?.text || ""}
                                onChange={handleImageTextSectionChange}
                            />
                        )}
                        {selectedSectionType === "DYNAMIC_SLIDER" && (
                            <DynamicSliderSection
                                type={(sectionContent as DynamicSliderSectionContent)?.type || ""}
                                source={(sectionContent as DynamicSliderSectionContent)?.source || ""}
                                onChange={handleDynamicSliderChange}
                            />
                        )}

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
                        Update Page
                    </Button>
                </div>
            </Form>
        </div>
    );
}