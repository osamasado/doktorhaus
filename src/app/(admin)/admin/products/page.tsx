"use client";

import React, {useState, useEffect} from "react";
import {Button, Modal, Form, Table, Tab, Tabs, Alert} from "react-bootstrap";
import {BsPencilSquare, BsTrash, BsPlus, BsBox} from "react-icons/bs";
import {RichTextEditor} from '@/components/admin';
import UnitFormModal from "../../../../components/admin/UnitFormModal";
import {FaSpinner} from "react-icons/fa";
import Image from 'next/image';
import {UnitFormData} from "@/lib/types";

type ProductStatus = 'DRAFT' | 'CONFIRMED' | 'CLOSED';
type Product = {
    id: number;
    title?: string;
    description: string | null;
    shortDescription: string | null;
    productStatus: ProductStatus;
    sliderImage: string | null;
    images: ProductImage[];
    documents: ProductDocument[];
    units: Unit[];
    createdAt: string;
    updatedAt: string;
    withPark: boolean;
    withGarage: boolean;
};

type ProductImage = {
    id: number;
    url: string;
};

type ProductDocument = {
    id: number;
    url: string;
};

type UnitStatus = 'AVAILABLE' | 'BOOKED';

type Unit = {
    id: number;
    name: string;
    description: string | null;
    status: UnitStatus;
    productId: number;
};

const unitStatusMap: Record<UnitStatus, string> = {
    AVAILABLE: 'Available',
    BOOKED: 'Booked'
};

type DocumentPreview = {
    name: string;
    url: string;
};

const productStatusMap: Record<ProductStatus, string> = {
    DRAFT: 'Draft',
    CONFIRMED: 'Confirmed',
    CLOSED: 'Closed'
};

export default function ProductsPage() {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [showProductModal, setShowProductModal] = useState<boolean>(false);
    const [showUnitModal, setShowUnitModal] = useState<boolean>(false);
    const [isEditMode, setIsEditMode] = useState<boolean>(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
    const [errors, setErrors] = useState({
        title: '',
        shortDescription: '',
        description: '',
        status: '',
        unitName: '',
        unitStatus: ''
    });
    const [saveError, setSaveError] = useState<string>('');
    const [activeTab, setActiveTab] = useState<string>('product');

    const [sliderImage, setSliderImage] = useState<File | null>(null);
    const [sliderImagePreview, setSliderImagePreview] = useState<string | null>(null);
    const [images, setImages] = useState<File[]>([]);
    const [documents, setDocuments] = useState<File[]>([]);
    const [imagesPreview, setImagesPreview] = useState<DocumentPreview[]>([]);
    const [documentsPreview, setDocumentsPreview] = useState<DocumentPreview[]>([]);
    const [isSavingUnit, setIsSavingUnit] = useState(false);


    // Fetch products with their units from the API
    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const response = await fetch("/api/products");

            if (!response.ok) {
                const errorData = await response.json();
                setErrors(errorData.error || 'Failed to save product');
                return;
            }

            const data = await response.json();

            // Ensure we have an array before setting state
            if (Array.isArray(data)) {
                setProducts(data);
            } else {
                console.error('Expected array but got:', data);
                setProducts([]);
            }

            setLoading(false);
        } catch (error) {
            console.error("Error fetching products:", error);
            setProducts([]); // Set to empty array on error
            setLoading(false);
        }
    };

    // Handle slider image selection
    const handleSliderImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSliderImage(file);
            setSliderImagePreview(URL.createObjectURL(file));
        }
    };

    const handleImagesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files) return;
        const files = Array.from(e.target.files);
        const previewUrls = files.map((file) => ({
            name: file.name,
            url: URL.createObjectURL(file),
        }));
        setImages(files);
        setImagesPreview(previewUrls);
    };

    const handleDocumentsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files) return;
        const files = Array.from(e.target.files);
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
        if (!validateProductForm()) {
            return false;
        }

        const formData = new FormData();
        formData.append("title", selectedProduct?.title || "");
        formData.append("description", selectedProduct?.description || "");
        formData.append("shortDescription", selectedProduct?.shortDescription || "");
        formData.append("productStatus", selectedProduct?.productStatus || "DRAFT");
        formData.append("withGarage", (selectedProduct?.withGarage || false).toString());
        formData.append("withPark", (selectedProduct?.withPark || false).toString());

        if (sliderImage) {
            formData.append("sliderImage", sliderImage);
        }
        images.forEach((img) => formData.append("images", img));
        documents.forEach((doc) => formData.append("documents", doc));

        const method = isEditMode ? "PUT" : "POST";
        const url = isEditMode
            ? `/api/products/${selectedProduct?.id}`
            : "/api/products";

        try {
            const response = await fetch(url, {
                method,
                body: formData,
            });

            if (!response.ok) {
                const data = await response.json();
                setSaveError(data.message || "Failed to save unit.");
                return;
            }

            const savedProduct = await response.json();
            if (isEditMode) {
                setProducts((prevProducts) =>
                    prevProducts.map((product) =>
                        product.id === savedProduct.id ? savedProduct : product
                    )
                );
            } else {
                setProducts((prevProducts) => [...prevProducts, savedProduct]);
            }

            setShowProductModal(false);
            resetForm();
        } catch (error) {
            console.error("Error saving product:", error);
            setSaveError("Failed to save product.");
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

    // Handle saving a unit
    const handleSaveUnit = async (unitData: UnitFormData, unitId?: number) => {
        setIsSavingUnit(true);
        try {
            const url = unitId ? `/api/units?id=${unitId}` : '/api/units';
            const method = unitId ? 'PUT' : 'POST';

            const response = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    ...unitData,
                    productId: selectedProduct?.id
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                setSaveError(errorData.message || "Failed to save booking.");
                return;
            }

            const savedUnit = await response.json();

            // Update both the products array and selectedProduct
            setProducts(prevProducts => {
                return prevProducts.map(product => {
                    // Skip if product is invalid or not the selected one
                    if (!product || product.id !== selectedProduct?.id) return product;

                    // Ensure we have a valid product object
                    const safeProduct = {
                        ...product,
                        units: Array.isArray(product.units) ? product.units : []
                    };

                    const updatedUnits = unitId
                        ? safeProduct.units.map(unit => unit?.id === unitId ? savedUnit : unit)
                        : [...safeProduct.units, savedUnit];

                    return {
                        ...safeProduct,
                        units: updatedUnits
                    };
                });
            });

            // Also update the selectedProduct if it's currently selected
            setSelectedProduct(prev => {
                // Early return if invalid previous state
                if (!prev || typeof prev !== 'object' || prev.id !== selectedProduct?.id) {
                    return prev;
                }

                // Ensure we have a valid units array
                const prevUnits = Array.isArray(prev.units) ? prev.units : [];

                // Safely update units
                const updatedUnits = unitId
                    ? prevUnits.map(u => (u?.id === unitId ? savedUnit : u))
                    : [...prevUnits, savedUnit];

                return {
                    ...prev,
                    units: updatedUnits
                };
            });

            setShowUnitModal(false);
            return savedUnit;
        } catch (error) {
            console.error("Error saving unit:", error);
            setSaveError(error instanceof Error ? error.message : 'Failed to save unit');
            throw error;
        } finally {
            setIsSavingUnit(false);
        }
    };

    // Handle deleting a unit
    const handleDeleteUnit = async (unitId: number) => {
        try {
            const response = await fetch(`/api/units?id=${unitId}`, {
                method: "DELETE",
            });

            if (response.ok) {
                // Update both the products array and selectedProduct
                setProducts(prevProducts => {
                    return prevProducts.map(product => {
                        if (product.id === selectedProduct?.id) {
                            return {
                                ...product,
                                units: product.units.filter(unit => unit.id !== unitId)
                            };
                        }
                        return product;
                    });
                });

                setSelectedProduct(prev => {
                    if (!prev) return prev;
                    return {
                        ...prev,
                        units: prev.units.filter(unit => unit.id !== unitId)
                    };
                });
            }
        } catch (error) {
            console.error("Error deleting unit:", error);
            setSaveError('Failed to delete unit');
        }
    };




    // Reset the form and modal state
    const resetForm = () => {
        setSelectedProduct({
            id: 0,
            title: "",
            description: "",
            shortDescription: "",
            productStatus: "DRAFT",
            sliderImage: null,
            images: [],
            documents: [],
            units: [],
            withGarage: false,
            withPark: false,
            createdAt: "",
            updatedAt: "",
        });
        setSliderImagePreview("");
        setImagesPreview([]);
        setDocumentsPreview([]);
        setImages([]);
        setDocuments([]);
        setSaveError("");
        setErrors({
            title: '',
            shortDescription: '',
            description: '',
            status: '',
            unitName: '',
            unitStatus: ''
        });
    };

    // Open modal for adding a new product
    const handleAddProduct = () => {
        resetForm();
        setIsEditMode(false);
        setShowProductModal(true);
        setActiveTab('product');
    };

    // Open modal for editing an existing product
    const handleEditProduct = (product: Product) => {
        setSelectedProduct(product);
        setIsEditMode(true);
        if (product.sliderImage) {
            setSliderImagePreview(product.sliderImage);
        }
        if (product.images?.length > 0) {
            setImagesPreview(product.images.map((img) => ({name: img.url.split("/").pop() || "", url: img.url})));
        }
        if (product.documents?.length > 0) {
            setDocumentsPreview(product.documents.map((doc) => ({name: doc.url.split("/").pop() || "", url: doc.url})));
        }
        setShowProductModal(true);
        setActiveTab('product');
    };

    // Open modal for adding a new unit
    const handleAddUnit = (product: Product) => {
        setSelectedProduct(product);
        setSelectedUnit({
            id: 0,
            name: "",
            description: "",
            status: "AVAILABLE",
            productId: product.id,
        });
        setShowUnitModal(true);
    };

    // Open modal for editing an existing unit
    const handleEditUnit = (unit: Unit) => {
        setSelectedUnit({
            ...unit,
            description: unit.description || "" // Ensure description is not null
        });
        setShowUnitModal(true);
    };

    const handelTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const title = e.target.value;
        setSelectedProduct(prevProduct => {
            if (!prevProduct) {
                return null;
            }
            return { ...prevProduct, title };
        });
        setErrors((prev) => ({...prev, title: ''}));
    };

    const handelShortDescriptionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const description = e.target.value;
        setSelectedProduct(prevProduct => {
            if (!prevProduct) {
                return null;
            }
            return { ...prevProduct, shortDescription: description };
        });
        setErrors((prev) => ({...prev, shortDescription: ''}));
    };

    const handleLongDescriptionChange = (content: { value: string }) => {
        const description = content.value;
        setSelectedProduct(prevProduct => {
            if (!prevProduct) {
                return null;
            }
            return { ...prevProduct, description };
        });
        setErrors((prev) => ({...prev, description: ''}));
    };

    const handelStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const status = e.target.value as ProductStatus;
        setSelectedProduct(prevProduct => {
            if (!prevProduct) return null;
            return { ...prevProduct, productStatus: status };
        });
        setErrors((prev) => ({...prev, status: ''}));
    };


    const validateProductForm = () => {
        let isValid = true;
        const newErrors = {
            title: '',
            shortDescription: '',
            description: '',
            status: '',
            unitName: '',
            unitStatus: ''
        };

        if (!selectedProduct?.title?.trim()) {
            newErrors.title = 'Title is required.';
            isValid = false;
        }
        if (!selectedProduct?.shortDescription?.trim()) {
            newErrors.shortDescription = 'Short Description is required.';
            isValid = false;
        }
        if (!selectedProduct?.description?.trim()) {
            newErrors.description = 'Description is required.';
            isValid = false;
        }
        if (!selectedProduct?.productStatus) {
            newErrors.status = 'Status is required.';
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };


    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <FaSpinner className="animate-spin text-4xl text-blue-500"/>
            <span className="ml-2 text-lg">Loading...</span>
        </div>
    );

    // Add this check to handle cases where products isn't an array
    if (!Array.isArray(products)) {
        return (
            <Alert variant="danger">
                Failed to load products. Please try again later.
            </Alert>
        );
    }

    return (
        <div>
            <Button
                variant="success"
                className="mb-3"
                onClick={handleAddProduct}
            >
                <BsPlus/> Add New Product
            </Button>
            <Table striped bordered hover responsive>
                <thead>
                <tr>
                    <th>ID</th>
                    <th>Title</th>
                    <th>Units</th>
                    <th>Status</th>
                    <th>Garage</th>
                    <th>Park</th>
                    <th>Actions</th>
                </tr>
                </thead>
                <tbody>
                {products.map((product, index) => (
                    <tr key={product.id}>
                        <td>{index + 1}</td>
                        <td>{product.title}</td>
                        <td>{product.units?.length || 0}</td>
                        <td>{productStatusMap[product.productStatus]}</td>
                        <td>{product.withGarage ? 'Yes' : 'No'}</td>
                        <td>{product.withPark ? 'Yes' : 'No' }</td>
                        <td>
                            <Button
                                variant="outline-primary"
                                size="sm"
                                className="me-2"
                                onClick={() => handleEditProduct(product)}
                                title="Edit Product"
                            >
                                <BsPencilSquare/>
                            </Button>
                            <Button
                                variant="outline-success"
                                size="sm"
                                className="me-2"
                                onClick={() => handleAddUnit(product)}
                                title="Add Unit"
                            >
                                <BsBox/> <BsPlus/>
                            </Button>
                            <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => handleDeleteProduct(product.id)}
                                title="Delete Product"
                            >
                                <BsTrash/>
                            </Button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </Table>

            {/* Modal for Adding/Editing Products */}
            <Modal show={showProductModal} onHide={() => {
                setShowProductModal(false);
                setIsEditMode(false);
                setSelectedProduct(null);
            }} size="xl" scrollable>
                <Modal.Header closeButton>
                    <Modal.Title>{isEditMode ? "Edit Product" : "Add Product"}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Tabs
                        activeKey={activeTab}
                        onSelect={(k) => setActiveTab(k || 'product')}
                        className="mb-3"
                    >
                        <Tab eventKey="product" title="Product Details">
                            {saveError && <Alert variant="danger">{saveError}</Alert>}
                            <Form>
                                <Form.Group controlId="formName" className="mb-3">
                                    <Form.Label>Title</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder="Enter product title"
                                        value={selectedProduct?.title || ""}
                                        onChange={handelTitleChange}
                                        isInvalid={!!errors.title}
                                    />
                                    <Form.Control.Feedback type="invalid">
                                        {errors.title}
                                    </Form.Control.Feedback>
                                </Form.Group>

                                <Form.Group controlId="formDescription" className="mb-3">
                                    <Form.Label>Description</Form.Label>
                                    <RichTextEditor
                                        markdown={selectedProduct?.description || ''}
                                        onChange={handleLongDescriptionChange}
                                        isInvalid={!!errors.description}
                                    />
                                </Form.Group>

                                <Form.Group controlId="formShortDescription" className="mb-3">
                                    <Form.Label>Short Description</Form.Label>
                                    <Form.Control
                                        as="textarea"
                                        rows={3}
                                        placeholder="Enter product Short description"
                                        value={selectedProduct?.shortDescription || ""}
                                        onChange={handelShortDescriptionChange}
                                        isInvalid={!!errors.shortDescription}
                                    />
                                    <Form.Text className="text-muted">
                                        This text will be displayed in the slider.
                                    </Form.Text>
                                    <Form.Control.Feedback type="invalid">
                                        {errors.shortDescription}
                                    </Form.Control.Feedback>
                                </Form.Group>

                                <Form.Group className="mb-3">
                                    <Form.Label>Booking Options</Form.Label>
                                    <div>
                                        <Form.Check
                                            type="checkbox"
                                            id="withPark"
                                            label="Includes Parking"
                                            checked={selectedProduct?.withPark || false}
                                            onChange={(e) => {
                                                if (!selectedProduct) return;
                                                setSelectedProduct({
                                                    ...selectedProduct,
                                                    withPark: e.target.checked,
                                                });
                                            }}
                                            className="mb-2"
                                        />
                                        <Form.Check
                                            type="checkbox"
                                            id="withGarage"
                                            label="Includes Garage"
                                            checked={selectedProduct?.withGarage || false}
                                            onChange={(e) => {
                                                if (!selectedProduct) return;
                                                setSelectedProduct({
                                                    ...selectedProduct,
                                                    withGarage: e.target.checked,
                                                });
                                            }}
                                        />
                                    </div>
                                </Form.Group>

                                <div className="mb-3">
                                    <Form.Group controlId="formSliderImage" className="mb-3">
                                        <Form.Label>Slider Image</Form.Label>
                                        <Form.Control
                                            type="file"
                                            placeholder="Enter product slider Image"
                                            accept="image/*"
                                            onChange={handleSliderImageChange}
                                        />
                                    </Form.Group>
                                    {sliderImagePreview && (
                                        <div className="mt-2">
                                            <Image
                                                src={sliderImagePreview}
                                                alt="Slider Image Preview"
                                                width={100}
                                                height={100}
                                                className="img-thumbnail"
                                                style={{ maxWidth: '200px', height: 'auto' }}
                                            />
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

                                    {imagesPreview.length > 0 && (
                                        <div className="mt-2 d-flex flex-wrap">
                                            {imagesPreview.map((image, index) => (
                                                <div key={index} className="me-2 mb-2">
                                                    <Image
                                                        src={image.url}
                                                        alt={image.name}
                                                        width={100}
                                                        height={100}
                                                        className="img-thumbnail"
                                                        style={{ maxWidth: '150%', height: 'auto' }}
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
                                        onChange={handelStatusChange}
                                        isInvalid={!!errors.status}
                                    >
                                        <option value="DRAFT">Draft</option>
                                        <option value="CONFIRMED">Confirmed</option>
                                        <option value="CLOSED">Closed</option>
                                    </Form.Select>
                                    <Form.Control.Feedback type="invalid">
                                        {errors.status}
                                    </Form.Control.Feedback>
                                </Form.Group>
                            </Form>
                        </Tab>
                        {isEditMode && (
                            <Tab eventKey="units" title="Units">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <h5>Product Units</h5>
                                    <Button
                                        variant="success"
                                        size="sm"
                                        onClick={() => handleAddUnit(selectedProduct!)}
                                    >
                                        <BsPlus/> Add Unit
                                    </Button>
                                </div>
                                {selectedProduct?.units?.length ? (
                                    <Table striped bordered hover>
                                        <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Status</th>
                                            <th>Actions</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {selectedProduct.units.map((unit) => (
                                            <tr key={unit.id}>
                                                <td>{unit.name}</td>
                                                <td>{unitStatusMap[unit.status]}</td>
                                                <td>
                                                    <Button
                                                        variant="outline-primary"
                                                        size="sm"
                                                        className="me-2"
                                                        onClick={() => handleEditUnit(unit)}
                                                        title="Edit Unit"
                                                    >
                                                        <BsPencilSquare/>
                                                    </Button>
                                                    <Button
                                                        variant="outline-danger"
                                                        size="sm"
                                                        onClick={() => handleDeleteUnit(unit.id)}
                                                        title="Delete Unit"
                                                    >
                                                        <BsTrash/>
                                                    </Button>
                                                </td>
                                            </tr>
                                        ))}
                                        </tbody>
                                    </Table>
                                ) : (
                                    <Alert variant="info">No units found for this product.</Alert>
                                )}
                            </Tab>
                        )}
                    </Tabs>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => {
                        setShowProductModal(false);
                        setIsEditMode(false);
                        setSelectedProduct(null);
                    }}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={handleSaveProduct}>
                        {isEditMode ? "Save Changes" : "Add Product"}
                    </Button>
                </Modal.Footer>
            </Modal>

            <UnitFormModal
                show={showUnitModal}
                onHide={() => {
                    setShowUnitModal(false);
                    setSelectedUnit(null);
                }}
                productId={selectedProduct?.id || 0}
                onSave={handleSaveUnit}
                onDelete={selectedUnit?.id ? handleDeleteUnit : undefined}
                existingUnit={selectedUnit ?? undefined}
                isSavingUnit={isSavingUnit}
            />
        </div>
    );
}