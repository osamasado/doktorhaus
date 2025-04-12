"use client";

import React, { useState, useEffect } from "react";
import { FaSpinner } from "react-icons/fa";
import { Button, Form } from 'react-bootstrap';
import { Header, MenuOption } from '@/lib/types';
import Image from 'next/image';


export default function HeaderForm() {
    const [header, setHeader] = useState<Header>({
        sloganText: '',
        textColor: '#000000',
        backgroundColor: '#ffffff',
        logoImage: null,
        backgroundImage: null,
        menuId: null,
    });
    const [logoImage, setLogoImage] = useState<File | null>(null);
    const [backgroundImage, setBackgroundImage] = useState<File | null>(null);
    const [backgroundPreview, setBackgroundPreview] = useState<string | null>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [menus, setMenus] = useState<MenuOption[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const [menusResponse, headerResponse] = await Promise.all([
                    fetch("/api/menus"),
                    fetch("/api/header")
                ]);
                const menusData = await menusResponse.json();
                setMenus(menusData || []);

                if (headerResponse.ok) {
                    const headerData: Header = await headerResponse.json();
                    if (headerData) {
                        setHeader({
                            sloganText: headerData.sloganText || '',
                            textColor: headerData.textColor || '#000000',
                            backgroundColor: headerData.backgroundColor || '#ffffff',
                            backgroundImage: headerData.backgroundImage,
                            logoImage: headerData.logoImage,
                            menuId: headerData.menuId,
                        });
                        setBackgroundPreview(headerData.backgroundImage);
                        setLogoPreview(headerData.logoImage);
                    }
                }
            } catch (error) {
                console.error("Failed to fetch data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchData();

        return () => {
            if (backgroundPreview?.startsWith('blob:')) {
                URL.revokeObjectURL(backgroundPreview);
            }
            if (logoPreview?.startsWith('blob:')) {
                URL.revokeObjectURL(logoPreview);
            }
        };
    }, [backgroundPreview, logoPreview]); // Added logoPreview here

    const handleReset = () => {
        setHeader({
            sloganText: '',
            textColor: '#000000',
            backgroundColor: '#ffffff',
            logoImage: null,
            backgroundImage: null,
            menuId: null,
        });
        if (backgroundPreview && backgroundPreview.startsWith('blob:')) {
            URL.revokeObjectURL(backgroundPreview);
        }
        if (logoPreview && logoPreview.startsWith('blob:')) {
            URL.revokeObjectURL(logoPreview);
        }
        setBackgroundPreview(null);
        setBackgroundImage(null);
        setLogoPreview(null);
        setLogoImage(null);
    };

    const handleLogoImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (logoPreview && logoPreview.startsWith('blob:')) {
                URL.revokeObjectURL(logoPreview);
            }
            const url = URL.createObjectURL(file);
            setLogoImage(file);
            setLogoPreview(url);
        }
    };

    const handleBackgroundImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (backgroundPreview && backgroundPreview.startsWith('blob:')) {
                URL.revokeObjectURL(backgroundPreview);
            }
            const url = URL.createObjectURL(file);
            setBackgroundImage(file);
            setBackgroundPreview(url);
        }
    };

    const handelSaveHeader = async () => {
        setIsSubmitting(true);
        try {
            const formData = new FormData();
            formData.append("sloganText", header.sloganText);
            formData.append("textColor", header.textColor);
            formData.append("backgroundColor", header.backgroundColor);

            if (header.menuId) {
                formData.append("menuId", String(header.menuId));
            }
            if (logoImage) {
                formData.append("logoImage", logoImage);
            }
            if (backgroundImage) {
                formData.append("backgroundImage", backgroundImage);
            }

            const response = await fetch("/api/header", {
                method: "POST",
                body: formData,
            });

            const responseData = await response.json();

            if (!response.ok) {
                console.error("Upload failed:", responseData);
                alert("Failed to save header: " + (responseData.error || "Unknown error"));
            } else {
                console.log("Upload success:", responseData);
                alert("Header saved successfully!");
                // Update previews with server URLs if needed
                if (responseData.logoImage) {
                    if (logoPreview && logoPreview.startsWith('blob:')) {
                        URL.revokeObjectURL(logoPreview);
                    }
                    setLogoPreview(responseData.logoImage);
                }
                if (responseData.backgroundImage) {
                    if (backgroundPreview && backgroundPreview.startsWith('blob:')) {
                        URL.revokeObjectURL(backgroundPreview);
                    }
                    setBackgroundPreview(responseData.backgroundImage);
                }
            }
        } catch (error) {
            console.error("Error saving header:", error);
            alert("An error occurred while saving the header");
        } finally {
            setIsSubmitting(false);
        }
    }

    // Handler functions
    const handelSloganTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setHeader(prev => ({ ...prev, sloganText: e.target.value }));
    }

    const handelTextColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setHeader(prev => ({ ...prev, textColor: e.target.value }));
    }

    const handelBackgroundColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setHeader(prev => ({ ...prev, backgroundColor: e.target.value }));
    }

    const handelMenuIdChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const value = e.target.value ? Number(e.target.value) : null;
        setHeader(prev => ({ ...prev, menuId: value })); // Fixed: Now updating menuId instead of linkedinUrl
    }

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <FaSpinner className="animate-spin text-4xl text-blue-500"/>
            <span className="ml-2 text-lg">Loading...</span>
        </div>
    );

    return (
        <Form className="p-4 border rounded">
            <Form.Group controlId="formSloganText" className="mb-3">
                <Form.Label>Slogan Text</Form.Label>
                <Form.Control
                    type="text"
                    placeholder="Enter slogan text"
                    value={header.sloganText}
                    onChange={handelSloganTextChange}
                />
            </Form.Group>
            <Form.Group controlId="formTextColor" className="mb-3">
                <Form.Label>Text Color</Form.Label>
                <Form.Control
                    type="color"
                    placeholder="Select Text Color"
                    value={header.textColor}
                    onChange={handelTextColorChange}
                />
            </Form.Group>
            <Form.Group controlId="formBackgroundColor" className="mb-3">
                <Form.Label>Background Color</Form.Label>
                <Form.Control
                    type="color"
                    placeholder="Select Background Color"
                    value={header.backgroundColor}
                    onChange={handelBackgroundColorChange}
                />
            </Form.Group>
            <Form.Group controlId="formMenu" className="mb-3">
                <Form.Label>Select Menu</Form.Label>
                <Form.Select value={header.menuId || ''} onChange={handelMenuIdChange}>
                    <option value="">-- Select Menu --</option>
                    {menus.map((menu) => (
                        <option key={menu.id} value={menu.id}>
                            {menu.label}
                        </option>
                    ))}
                </Form.Select>
            </Form.Group>
            <Form.Group controlId="formLogoImage" className="mb-3">
                <Form.Label>Logo Image</Form.Label>
                <Form.Control
                    type="file"
                    accept="image/*"
                    onChange={handleLogoImageChange}
                />
                {logoPreview && (
                    <div className="mt-3">
                        <Image
                            src={logoPreview}
                            alt="Logo Preview"
                            width={100}  // Set width (required)
                            height={100} // Set height (required)
                            className="img-thumbnail"
                            style={{ maxWidth: '10%', height: 'auto' }}
                        />
                    </div>
                )}
            </Form.Group>
            <Form.Group controlId="formBackgroundImage" className="mb-3">
                <Form.Label>Background Image</Form.Label>
                <Form.Control
                    type="file"
                    accept="image/*"
                    onChange={handleBackgroundImageChange}
                />
                {backgroundPreview && (
                    <div className="mt-3">

                        <Image
                            src={backgroundPreview}
                            alt="Background Preview"
                            width={100}  // Set width (required)
                            height={100} // Set height (required)
                            className="img-thumbnail"
                            style={{ maxWidth: '10%', height: 'auto' }}
                        />
                    </div>
                )}
            </Form.Group>
            <Button
                variant="primary"
                onClick={handelSaveHeader}
                disabled={isSubmitting}
            >
                {isSubmitting ? (
                    <>
                        <FaSpinner className="animate-spin mr-2"/>
                        Saving...
                    </>
                ) : 'Save Header'}
            </Button>
            <Button variant="secondary" onClick={handleReset}>
                Reset Values
            </Button>
        </Form>
    );
}