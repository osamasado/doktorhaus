"use client";

import React, { useState, useEffect } from "react";
import { FaSpinner } from "react-icons/fa"; // Import a spinner icon

interface Menu {
    id: number;
    label: string;
}

interface Header {
    sloganText: string;
    textColor: string;
    backgroundColor: string;
    logoImage: string | null;
    backgroundImage: string | null;
    menuId: number | null;
}

export default function HeaderForm() {
    const [sloganText, setSloganText] = useState("");
    const [textColor, setTextColor] = useState("#000000");
    const [backgroundColor, setBackgroundColor] = useState("#ffffff");
    const [logoImage, setLogoImage] = useState<File | null>(null);
    const [backgroundImage, setBackgroundImage] = useState<File | null>(null);
    const [menuId, setMenuId] = useState<number | null>(null);
    const [menus, setMenus] = useState<Menu[]>([]);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [backgroundPreview, setBackgroundPreview] = useState<string | null>(null);
    const [loading, setLoading] = useState(true); // Loading state

    // Fetch menus and header data from API
    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true); // Set loading to true when fetching starts
                // Fetch menus
                const menusResponse = await fetch("/api/menus");
                const menusData = await menusResponse.json();
                setMenus(menusData);

                // Fetch header data
                const headerResponse = await fetch("/api/header");
                const headerData = await headerResponse.json();

                if (headerData) {
                    // Populate form fields with header data
                    setSloganText(headerData.sloganText);
                    setTextColor(headerData.textColor);
                    setBackgroundColor(headerData.backgroundColor);
                    setMenuId(headerData.menuId);

                    // Set image previews if images exist
                    if (headerData.logoImage) {
                        setLogoPreview(headerData.logoImage);
                    }
                    if (headerData.backgroundImage) {
                        setBackgroundPreview(headerData.backgroundImage);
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

    // Handle logo image selection
    const handleLogoImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setLogoImage(file);
            setLogoPreview(URL.createObjectURL(file)); // Generate preview URL
        }
    };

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
        setSloganText("");
        setTextColor("#000000");
        setBackgroundColor("#ffffff");
        setLogoImage(null);
        setBackgroundImage(null);
        setMenuId(null);
        setLogoPreview(null);
        setBackgroundPreview(null);
    };

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault();

        const formData = new FormData();
        formData.append("sloganText", sloganText);
        formData.append("textColor", textColor);
        formData.append("backgroundColor", backgroundColor);

        if (menuId) {
            formData.append("menuId", String(menuId));
        }
        if (logoImage) {
            formData.append("logoImage", logoImage);
        }
        if (backgroundImage) {
            formData.append("backgroundImage", backgroundImage);
        }

        const response = await fetch("/api/header", {
            method: "POST",
            body: formData, // ✅ Must be FormData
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
                    {/* Slogan Input */}
                    <div className="mb-3">
                        <label className="form-label">Slogan Text</label>
                        <input
                            type="text"
                            className="form-control"
                            value={sloganText}
                            onChange={(e) => setSloganText(e.target.value)}
                        />
                    </div>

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

                    {/* Logo Image Upload */}
                    <div className="mb-3">
                        <label className="form-label">Logo Image</label>
                        <input
                            type="file"
                            className="form-control"
                            accept="image/*"
                            onChange={handleLogoImageChange}
                        />
                        {logoPreview && (
                            <div className="mt-2">
                                <img src={logoPreview} alt="Logo Preview" className="img-thumbnail" style={{ maxWidth: "200px" }} />
                            </div>
                        )}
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
                        Save Header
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