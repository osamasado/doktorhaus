"use client";

import React, { useState, useEffect } from "react";
import { Button, Modal, Form, Table } from "react-bootstrap";
import { BsPencilSquare, BsTrash, BsPlus } from "react-icons/bs";

type Product = {
    id: number;
    title: string;
    description: string | null;
    shortDescription: string | null;
    productStatus: "DRAFT" | "CONFIRMED" | "BOOKED" | "CLOSED";
    sliderImage: string | null;
    images: ProductImage[];
    documents: ProductDocument[];
    createdAt: string;
    updatedAt: string;
};

type ProductImage = {
    id: number;
    url: string;
};

type ProductDocument = {
    id: number;
    url: string;
};

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [showModal, setShowModal] = useState<boolean>(false);
    const [isEditMode, setIsEditMode] = useState<boolean>(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [error, setError] = useState<string>("");

    const [sliderImage, setSliderImage] = useState<File | null>(null);
    const [sliderImagePreview, setSliderImagePreview] = useState<string | null>(null);
    const [images, setImages] = useState<File[]>([]);
    const [documents, setDocuments] = useState<File[]>([]);
    const [imagesPreview, setImagesPreview] = useState([]);
    const [documentsPreview, setDocumentsPreview] = useState([]);

    // Fetch products from the API
    useEffect(() => {
        fetch("/api/products")
            .then((res) => res.json())
            .then((data) => {
                console.log(data);
                setProducts(data);
                setLoading(false);
            });
    }, []);

    // Handle slider image selection
    const handleSliderImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSliderImage(file);
            setSliderImagePreview(URL.createObjectURL(file)); // Generate preview URL
        }
    };

    const handleImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files); // Convert FileList to array

        // Generate preview URLs
        const previewUrls = files.map((file) => ({
            name: file.name,
            url: URL.createObjectURL(file),
        }));
        setImages(files);
        setImagesPreview(previewUrls);
    };

    const handleDocumentsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files); // Convert FileList to array

        // Generate preview URLs
        const previewUrls = files.map((file) => ({
            name: file.name,
            url: URL.createObjectURL(file),
        }));
        setDocuments(files);
        setDocumentsPreview(previewUrls);
    };

    // Handle saving a product (create or update)
    const handleSaveProduct = async (event: React.FormEvent) => {
        event.preventDefault();

        const formData = new FormData();

        // Ensure selectedProduct is never null before using it
        const productData = selectedProduct || {
            title: "",
            description: "",
            shortDescription: "",
            productStatus: "DRAFT",
            sliderImage: null,
            images: [],
            documents: [],
            createdAt: "",
            updatedAt: "",
        };

        formData.append("title", productData.title || "");
        formData.append("description", productData.description || "");
        formData.append("shortDescription", productData.shortDescription || "");
        formData.append("productStatus", productData.productStatus || "DRAFT");

        if (sliderImage) {
            formData.append("sliderImage", sliderImage);
        }
        images.forEach((img) => formData.append("images", img));
        documents.forEach((doc) => formData.append("documents", doc));

        const method = isEditMode ? "PUT" : "POST";
        const url = isEditMode
            ? `/api/products/${selectedProduct?.id}`
            : "/api/products";

        const response = await fetch(url, {
            method,
            body: formData,
        });

        if (!response.ok) {
            const data = await response.json();
            setError(data.message || "Failed to save product.");
        } else {
            const savedProduct = await response.json();
            console.log("Saved success:", savedProduct);

            if (isEditMode) {
                setProducts((prevProducts) =>
                    prevProducts.map((product) =>
                        product.id === savedProduct.id ? savedProduct : product
                    )
                );
            } else {
                setProducts((prevProducts) => [...prevProducts, savedProduct]);
            }

            setShowModal(false);
            resetForm();
        }
    };

    // Handle deleting a product
    const handleDeleteProduct = async (id: number) => {
        try {
            const response = await fetch(`/api/products/${id}`, {
                method: "DELETE",
            });

            if (response.ok) {
                setProducts((prevProducts) => prevProducts.filter((product) => product.id !== id));
            }
        } catch (error) {
            console.error("Error deleting product:", error);
        }
    };

    // Reset the form and modal state
    const resetForm = () => {
        setSelectedProduct(null);
        setSliderImagePreview("");
        setImagesPreview([]);
        setDocumentsPreview([]);
        setImages([]);
        setDocuments([]);
        setError("");
    };

    // Open modal for adding a new product
    const handleAddProduct = () => {
        resetForm();
        setIsEditMode(false);
        setShowModal(true);
    };

    // Open modal for editing an existing product
    const handleEditProduct = (product: Product) => {
        setSelectedProduct(product);
        setIsEditMode(true);
        // Set previews for existing files

        if (product.sliderImage) {
            setSliderImagePreview(product.sliderImage);
        }
        if (product.images.length > 0) {
            setImagesPreview(product.images.map((img) => ({ name: img.url.split("/").pop() || "", url: img.url })));
        }
        if (product.documents.length > 0) {
            setDocumentsPreview(product.documents.map((doc) => ({ name: doc.url.split("/").pop() || "", url: doc.url })));
        }
        setShowModal(true);
    };

    if (loading) return <p>Loading products...</p>;

    return (
        <div>
            <h1>Manage Products</h1>
            <Button
                variant="success"
                className="mb-3 d-flex align-items-center justify-content-center"
                style={{ width: "40px", height: "40px" }}
                onClick={handleAddProduct}
                title="Add New Product"
            >
                <BsPlus size={50} style={{ fontSize: "50px" }} />
            </Button>
            <Table striped bordered hover responsive>
                <thead>
                <tr>
                    <th>ID</th>
                    <th>Title</th>
                    <th>Status</th>
                    <th>Created At</th>
                    <th>Actions</th>
                </tr>
                </thead>
                <tbody>
                {products.map((product) => (
                    <tr key={product.id}>
                        <td>{product.id}</td>
                        <td>{product.title}</td>
                        <td>{product.productStatus}</td>
                        <td>{new Date(product.createdAt).toLocaleDateString()}</td>
                        <td>
                            <Button
                                variant="outline-primary"
                                size="sm"
                                className="me-2"
                                onClick={() => handleEditProduct(product)}
                                title="Edit Product"
                            >
                                <BsPencilSquare />
                            </Button>
                            <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => handleDeleteProduct(product.id)}
                                title="Delete Product"
                            >
                                <BsTrash />
                            </Button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </Table>

            {/* Modal for Adding/Editing Products */}
            <Modal show={showModal} onHide={() => setShowModal(false)} size="xl">
                <Modal.Header closeButton>
                    <Modal.Title>{isEditMode ? "Edit Product" : "Add Product"}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {error && <p className="text-danger">{error}</p>}
                    <Form>
                        <Form.Group controlId="formName" className="mb-3">
                            <Form.Label>Title</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Enter product title"
                                value={selectedProduct?.title || ""}
                                onChange={(e) =>
                                    setSelectedProduct((prevProduct) =>
                                        prevProduct
                                            ? { ...prevProduct, title: e.target.value }
                                            : {
                                                id: 0,
                                                title: e.target.value,
                                                description: "",
                                                shortDescription: "",
                                                productStatus: "DRAFT",
                                                sliderImage: null,
                                                images: [],
                                                documents: [],
                                                createdAt: "",
                                                updatedAt: "",
                                            }
                                    )
                                }
                            />
                        </Form.Group>

                        <Form.Group controlId="formDescription" className="mb-3">
                            <Form.Label>Description</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={3}
                                placeholder="Enter product description"
                                value={selectedProduct?.description || ""}
                                onChange={(e) =>
                                    setSelectedProduct((prevProduct) =>
                                        prevProduct
                                            ? { ...prevProduct, description: e.target.value }
                                            : {
                                                id: 0,
                                                title: "",
                                                description: e.target.value,
                                                shortDescription: "",
                                                productStatus: "DRAFT",
                                                sliderImage: null,
                                                images: [],
                                                documents: [],
                                                createdAt: "",
                                                updatedAt: "",
                                            }
                                    )
                                }
                            />
                        </Form.Group>

                        <Form.Group controlId="formShortDescription" className="mb-3">
                            <Form.Label>Short Description</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={3}
                                placeholder="Enter product Short description"
                                value={selectedProduct?.shortDescription || ""}
                                onChange={(e) =>
                                    setSelectedProduct((prevProduct) =>
                                        prevProduct
                                            ? { ...prevProduct, shortDescription: e.target.value }
                                            : {
                                                id: 0,
                                                title: "",
                                                description: "",
                                                shortDescription: e.target.value,
                                                productStatus: "DRAFT",
                                                sliderImage: null,
                                                images: [],
                                                documents: [],
                                                createdAt: "",
                                                updatedAt: "",
                                            }
                                    )
                                }
                            />
                            <Form.Text className="text-muted">
                                This text will be displayed in the slider.
                            </Form.Text>
                        </Form.Group>

                        <div className="mb-3">
                            <Form.Group controlId="formSliderImage" className="mb-3">
                                <Form.Label>Slider Image</Form.Label>
                                <Form.Control
                                    type="file"
                                    rows={3}
                                    placeholder="Enter product slider Image"
                                    // value={sliderImagePreview}
                                    accept="image/*"
                                    onChange={handleSliderImageChange}
                                />
                            </Form.Group>
                            {sliderImagePreview && (
                                <div className="mt-2">
                                    <img src={sliderImagePreview} alt="Logo Preview" className="img-thumbnail" style={{ maxWidth: "200px" }} />
                                </div>
                            )}
                        </div>

                        <div className="mb-3">
                            <Form.Group controlId="formImages" className="mb-3">
                                <Form.Label>Product Images</Form.Label>
                                <Form.Control
                                    type="file"
                                    multiple
                                    accept="image/*"
                                    onChange={handleImagesChange}
                                />
                            </Form.Group>

                            {/* Preview Selected Images */}
                            {imagesPreview.length > 0 && (
                                <div className="mt-2 d-flex flex-wrap">
                                    {imagesPreview.map((image, index) => (
                                        <div key={index} className="me-2 mb-2">
                                            <img
                                                src={image.url}
                                                alt={image.name}
                                                className="img-thumbnail"
                                                style={{ maxWidth: "150px", maxHeight: "150px" }}
                                            />
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="mb-3">
                            <Form.Group controlId="formDocuments" className="mb-3">
                                <Form.Label>Product Documents</Form.Label>
                                <Form.Control
                                    type="file"
                                    multiple
                                    accept="application/pdf"
                                    onChange={handleDocumentsChange}
                                />
                            </Form.Group>

                            {/* Preview Selected Images */}
                            {documentsPreview.length > 0 && (
                                <div className="mt-2">
                                    <h6>Selected PDFs:</h6>
                                    <ul>
                                        {documentsPreview.map((pdf, index) => (
                                            <li key={index}>
                                                <a href={pdf.url} target="_blank" rel="noopener noreferrer">
                                                    {pdf.name}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>

                        <Form.Group controlId="formProductStatus" className="mb-3">
                            <Form.Label>Status</Form.Label>
                            <Form.Select
                                value={selectedProduct?.productStatus || "DRAFT"}
                                onChange={(e) =>
                                    setSelectedProduct((prevProduct) =>
                                        prevProduct
                                            ? { ...prevProduct, productStatus: e.target.value as "DRAFT" | "CONFIRMED" | "BOOKED" | "CLOSED" }
                                            :  {
                                                id: 0,
                                                title: "",
                                                description: "",
                                                shortDescription: "",
                                                productStatus: "DRAFT",
                                                sliderImage: null,
                                                images: [],
                                                documents: [],
                                                createdAt: "",
                                                updatedAt: "",
                                            }
                                    )
                                }
                            >
                                <option value="DRAFT">Draft</option>
                                <option value="CONFIRMED">Confirmed</option>
                                <option value="BOOKED">Booked</option>
                                <option value="CLOSED">Closed</option>
                            </Form.Select>
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowModal(false)}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={handleSaveProduct}>
                        {isEditMode ? "Save Changes" : "Add Product"}
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
}