"use client";

import React, { useState, useEffect } from "react";
import { FaSpinner } from "react-icons/fa"; // Import a spinner icon

interface Menu {
    id: number;
    label: string;
}

interface Footer {
    textColor: string;
    backgroundColor: string;
    backgroundImage: string | null;
    facebookUrl: string;
    instagramUrl: string;
    twitterUrl: string;
    linkedinUrl: string;
    menuId: number | null;
    menu: Menu | null;
}

export default function FooterForm() {
    const [textColor, setTextColor] = useState("#000000");
    const [backgroundColor, setBackgroundColor] = useState("#ffffff");
    const [backgroundImage, setBackgroundImage] = useState<File | null>(null);
    const [facebookUrl, setFacebookUrl] = useState("");
    const [instagramUrl, setInstagramUrl] = useState("");
    const [twitterUrl, setTwitterUrl] = useState("");
    const [linkedinUrl, setLinkedinUrl] = useState("");
    const [menuId, setMenuId] = useState<number | null>(null);
    const [backgroundPreview, setBackgroundPreview] = useState<string | null>(null);
    const [menus, setMenus] = useState<Menu[]>([]);
    const [loading, setLoading] = useState(true); // Loading state

    // Fetch footer data and menus on page load
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true); // Set loading to true when fetching starts

                // Fetch menus
                const menusResponse = await fetch("/api/menus");
                const menusData = await menusResponse.json();
                setMenus(menusData);

                // Fetch footer data
                const footerResponse = await fetch("/api/footer");
                const footerData: Footer = await footerResponse.json();

                if (footerData) {
                    setTextColor(footerData.textColor);
                    setBackgroundColor(footerData.backgroundColor);
                    setFacebookUrl(footerData.facebookUrl);
                    setInstagramUrl(footerData.instagramUrl);
                    setTwitterUrl(footerData.twitterUrl);
                    setLinkedinUrl(footerData.linkedinUrl);
                    setMenuId(footerData.menuId);

                    if (footerData.backgroundImage) {
                        setBackgroundPreview(footerData.backgroundImage);
                    }
                }
            } catch (error) {
                console.error("Failed to fetch data:", error);
            } finally {
                setLoading(false); // Set loading to false when fetching is done
            }
        };

        fetchData();
    }, []);

    // Handle background image selection
    const handleBackgroundImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setBackgroundImage(file);
            setBackgroundPreview(URL.createObjectURL(file)); // Generate preview URL
        }
    };

    // Reset form fields
    const handleReset = () => {
        setTextColor("#000000");
        setBackgroundColor("#ffffff");
        setFacebookUrl("");
        setInstagramUrl("");
        setTwitterUrl("");
        setLinkedinUrl("");
        setBackgroundImage(null);
        setMenuId(null);
        setBackgroundPreview(null);
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();

        const formData = new FormData();
        formData.append("textColor", textColor);
        formData.append("backgroundColor", backgroundColor);
        formData.append("facebookUrl", facebookUrl);
        formData.append("instagramUrl", instagramUrl);
        formData.append("twitterUrl", twitterUrl);
        formData.append("linkedinUrl", linkedinUrl);
        if (menuId) {
            formData.append("menuId", String(menuId)); // Append menuId if selected
        }

        if (backgroundImage) {
            formData.append("backgroundImage", backgroundImage);
        }

        const response = await fetch("/api/footer", {
            method: "POST",
            body: formData,
        });

        if (!response.ok) {
            console.error("Upload failed:", await response.json());
        } else {
            console.log("Upload success:", await response.json());
        }
    };

    return (
        <div>
            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <FaSpinner className="animate-spin text-4xl text-blue-500" />
                    <span className="ml-2 text-lg">Loading...</span>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="p-4 border rounded">
                    {/* Text Color Picker */}
                    <div className="mb-3">
                        <label className="form-label">Text Color</label>
                        <input
                            type="color"
                            className="form-control form-control-color"
                            value={textColor}
                            onChange={(e) => setTextColor(e.target.value)}
                        />
                    </div>

                    {/* Background Color Picker */}
                    <div className="mb-3">
                        <label className="form-label">Background Color</label>
                        <input
                            type="color"
                            className="form-control form-control-color"
                            value={backgroundColor}
                            onChange={(e) => setBackgroundColor(e.target.value)}
                        />
                    </div>

                    {/* Social Media Links */}
                    <div className="mb-3">
                        <label className="form-label">Facebook URL</label>
                        <input
                            type="url"
                            className="form-control"
                            value={facebookUrl}
                            onChange={(e) => setFacebookUrl(e.target.value)}
                        />
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Instagram URL</label>
                        <input
                            type="url"
                            className="form-control"
                            value={instagramUrl}
                            onChange={(e) => setInstagramUrl(e.target.value)}
                        />
                    </div>
                    <div className="mb-3">
                        <label className="form-label">Twitter URL</label>
                        <input
                            type="url"
                            className="form-control"
                            value={twitterUrl}
                            onChange={(e) => setTwitterUrl(e.target.value)}
                        />
                    </div>
                    <div className="mb-3">
                        <label className="form-label">LinkedIn URL</label>
                        <input
                            type="url"
                            className="form-control"
                            value={linkedinUrl}
                            onChange={(e) => setLinkedinUrl(e.target.value)}
                        />
                    </div>

                    {/* Menu Selection */}
                    <div className="mb-3">
                        <label className="form-label">Select Menu</label>
                        <select
                            className="form-select"
                            value={menuId ?? ""}
                            onChange={(e) => setMenuId(Number(e.target.value))}
                        >
                            <option value="">-- Select Menu --</option>
                            {menus.map((menu) => (
                                <option key={menu.id} value={menu.id}>
                                    {menu.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Background Image Upload */}
                    <div className="mb-3">
                        <label className="form-label">Background Image</label>
                        <input
                            type="file"
                            className="form-control"
                            accept="image/*"
                            onChange={handleBackgroundImageChange}
                        />
                        {backgroundPreview && (
                            <div className="mt-2">
                                <img src={backgroundPreview} alt="Background Preview" className="img-thumbnail" style={{ maxWidth: "200px" }} />
                            </div>
                        )}
                    </div>

                    {/* Submit Button */}
                    <button type="submit" className="btn btn-primary me-2">
                        Save Footer
                    </button>

                    {/* Reset Button */}
                    <button type="button" className="btn btn-secondary" onClick={handleReset}>
                        Reset
                    </button>
                </form>
            )}
        </div>
    );
}