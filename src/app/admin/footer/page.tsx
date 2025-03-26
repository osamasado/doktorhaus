"use client";

import React, {useState, useEffect} from "react";
import {FaSpinner} from "react-icons/fa";
import {Button, Form} from 'react-bootstrap';

interface Menu {
    id: number;
    label: string;
}

interface Footer {
    text: string;
    textColor: string;
    backgroundColor: string;
    backgroundImage: string | null;
    facebookUrl: string;
    instagramUrl: string;
    twitterUrl: string;
    linkedinUrl: string;
    menuId: number | null;
}

export default function FooterForm() {
    const [isClient, setIsClient] = useState(false);
    const [footer, setFooter] = useState({
        text: '',
        textColor: '#000000',
        backgroundColor: '#ffffff',
        backgroundImage: null,
        facebookUrl: '',
        instagramUrl: '',
        twitterUrl: '',
        linkedinUrl: '',
        menuId: null,
    });

    const [backgroundImage, setBackgroundImage] = useState<File | null>(null);
    const [backgroundPreview, setBackgroundPreview] = useState<string | null>(null);
    const [menus, setMenus] = useState<Menu[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        setIsClient(true);
        const fetchData = async () => {
            try {
                setLoading(true);
                const [menusResponse, footerResponse] = await Promise.all([
                    fetch("/api/menus"),
                    fetch("/api/footer")
                ]);

                const menusData = await menusResponse.json();
                setMenus(menusData || []);

                if (footerResponse.ok) {
                    const footerData: Footer = await footerResponse.json();
                    if (footerData) {
                        setFooter({
                            text: footerData.text || '',
                            textColor: footerData.textColor || '#000000',
                            backgroundColor: footerData.backgroundColor || '#ffffff',
                            backgroundImage: footerData.backgroundImage,
                            facebookUrl: footerData.facebookUrl || '',
                            instagramUrl: footerData.instagramUrl || '',
                            twitterUrl: footerData.twitterUrl || '',
                            linkedinUrl: footerData.linkedinUrl || '',
                            menuId: footerData.menuId,
                        });
                        if (footerData.backgroundImage && !footerData.backgroundImage.startsWith('blob:')) {
                            setBackgroundPreview(footerData.backgroundImage);
                        }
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
            if (backgroundPreview && backgroundPreview.startsWith('blob:')) {
                URL.revokeObjectURL(backgroundPreview);
            }
        };
    }, []);

    const handleReset = () => {
        setFooter({
            text: '',
            textColor: '#000000',
            backgroundColor: '#ffffff',
            backgroundImage: null,
            facebookUrl: '',
            instagramUrl: '',
            twitterUrl: '',
            linkedinUrl: '',
            menuId: null,
        });
        if (backgroundPreview && backgroundPreview.startsWith('blob:')) {
            URL.revokeObjectURL(backgroundPreview);
        }
        setBackgroundPreview(null);
        setBackgroundImage(null);
    };

    const handelSaveFooter = async () => {
        setIsSubmitting(true);
        try {
            const formData = new FormData();
            formData.append("text", footer.text);
            formData.append("textColor", footer.textColor);
            formData.append("backgroundColor", footer.backgroundColor);
            formData.append("facebookUrl", footer.facebookUrl);
            formData.append("instagramUrl", footer.instagramUrl);
            formData.append("twitterUrl", footer.twitterUrl);
            formData.append("linkedinUrl", footer.linkedinUrl);

            if (footer.menuId !== null) {
                formData.append("menuId", String(footer.menuId));
            }

            if (backgroundImage) {
                formData.append("backgroundImage", backgroundImage);
            }

            const response = await fetch("/api/footer", {
                method: "POST",
                body: formData,
            });

            const responseData = await response.json();

            if (!response.ok) {
                console.error("Upload failed:", responseData);
                alert("Failed to save footer: " + (responseData.error || "Unknown error"));
            } else {
                console.log("Upload success:", responseData);
                alert("Footer saved successfully!");
                if (responseData.backgroundImage) {
                    if (backgroundPreview && backgroundPreview.startsWith('blob:')) {
                        URL.revokeObjectURL(backgroundPreview);
                    }
                    setBackgroundPreview(responseData.backgroundImage);
                }
            }
        } catch (error) {
            console.error("Error saving footer:", error);
            alert("An error occurred while saving the footer");
        } finally {
            setIsSubmitting(false);
        }
    }

    // Handler functions
    const handelTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFooter(prev => ({...prev, text: e.target.value}));
    }

    const handelTextColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFooter(prev => ({...prev, textColor: e.target.value}));
    }

    const handelBackgroundColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFooter(prev => ({...prev, backgroundColor: e.target.value}));
    }

    const handelFacebookUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFooter(prev => ({...prev, facebookUrl: e.target.value}));
    }

    const handelInstagramUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFooter(prev => ({...prev, instagramUrl: e.target.value}));
    }

    const handelTwitterUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFooter(prev => ({...prev, twitterUrl: e.target.value}));
    }

    const handelLinkedinUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFooter(prev => ({...prev, linkedinUrl: e.target.value}));
    }

    const handelMenuIdChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const value = e.target.value ? Number(e.target.value) : null;
        setFooter(prev => ({...prev, menuId: value})); // Fixed: Now updating menuId instead of linkedinUrl
    }
    // Handle background image selection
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

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <FaSpinner className="animate-spin text-4xl text-blue-500"/>
            <span className="ml-2 text-lg">Loading...</span>
        </div>
    );

    return (
        <Form className="p-4 border rounded">
            <Form.Group controlId="formText" className="mb-3">
                <Form.Label>Text</Form.Label>
                <Form.Control
                    type="text"
                    placeholder="Enter footer text"
                    value={footer.text}
                    onChange={handelTextChange}
                />
            </Form.Group>
            <Form.Group controlId="formTextColor" className="mb-3">
                <Form.Label>Text Color</Form.Label>
                <Form.Control
                    type="color"
                    placeholder="Select Text Color"
                    value={footer.textColor}
                    onChange={handelTextColorChange}
                />
            </Form.Group>
            <Form.Group controlId="formBackgroundColor" className="mb-3">
                <Form.Label>Background Color</Form.Label>
                <Form.Control
                    type="color"
                    placeholder="Select Background Color"
                    value={footer.backgroundColor}
                    onChange={handelBackgroundColorChange}
                />
            </Form.Group>
            <Form.Group controlId="formFacebookUrl" className="mb-3">
                <Form.Label>Facebook URL</Form.Label>
                <Form.Control
                    type="url"
                    placeholder="Enter Url to facebook page"
                    value={footer.facebookUrl}
                    onChange={handelFacebookUrlChange}
                />
            </Form.Group>
            <Form.Group controlId="formInstagramUrl" className="mb-3">
                <Form.Label>Instagram URL</Form.Label>
                <Form.Control
                    type="url"
                    placeholder="Enter Url to Instagram page"
                    value={footer.instagramUrl}
                    onChange={handelInstagramUrlChange}
                />
            </Form.Group>
            <Form.Group controlId="formTwitterUrl" className="mb-3">
                <Form.Label>Twitter URL</Form.Label>
                <Form.Control
                    type="url"
                    placeholder="Enter Url to twitter page"
                    value={footer.twitterUrl}
                    onChange={handelTwitterUrlChange}
                />
            </Form.Group>
            <Form.Group controlId="formLinkedinUrl" className="mb-3">
                <Form.Label>LinkedIn URL</Form.Label>
                <Form.Control
                    type="url"
                    placeholder="Enter Url to LinkedIn page"
                    value={footer.linkedinUrl}
                    onChange={handelLinkedinUrlChange}
                />
            </Form.Group>
            <Form.Group controlId="formMenu" className="mb-3">
                <Form.Label>Select Menu</Form.Label>
                <Form.Select value={footer.menuId || ''} onChange={handelMenuIdChange}>
                    <option value="">-- Select Menu --</option>
                    {menus.map((menu) => (
                        <option key={menu.id} value={menu.id}>
                            {menu.label}
                        </option>
                    ))}
                </Form.Select>
            </Form.Group>
            <Form.Group controlId="formBackgroundImage" className="mb-3">
                <Form.Label>Background Image</Form.Label>
                <Form.Control
                    type="file"
                    accept="image/*"
                    onChange={handleBackgroundImageChange}
                />

                {isClient && backgroundPreview && (
                    <div className="mt-3">
                        <img
                            src={backgroundPreview}
                            alt="Background Preview"
                            className="img-thumbnail"
                            style={{maxWidth: '10%', height: 'auto'}}
                        />
                    </div>
                )}
            </Form.Group>

            <Button
                variant="primary"
                onClick={handelSaveFooter}
                disabled={isSubmitting || loading}
            >
                {isSubmitting ? (
                    <>
                        <FaSpinner className="animate-spin mr-2"/>
                        Saving...
                    </>
                ) : 'Save Footer'}
            </Button>
            <Button variant="secondary" onClick={handleReset}>
                Reset Values
            </Button>
        </Form>
    );
}