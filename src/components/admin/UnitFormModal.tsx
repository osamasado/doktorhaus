// components/units/UnitFormModal.tsx
'use client';

import {useState, useEffect} from 'react';
import {Modal, Form, Button, Alert} from 'react-bootstrap';
import {Unit, UnitFormData} from '@/lib/types';

interface UnitFormModalProps {
    show: boolean;
    onHide: () => void;
    productId: number;
    existingUnit?: Unit;
    onSave: (data: UnitFormData, id?: number) => Promise<void>;
    onDelete?: (id: number) => Promise<void>;
    isSavingUnit: boolean;
}

export default function UnitFormModal({
                                          show,
                                          onHide,
                                          productId,
                                          existingUnit,
                                          onSave,
                                          onDelete,
                                          isSavingUnit
                                      }: UnitFormModalProps) {
    const [formData, setFormData] = useState<UnitFormData>({
        name: '',
        description: '',
        status: 'AVAILABLE',
        productId
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (existingUnit) {
            setFormData({
                name: existingUnit.name,
                description: existingUnit.description || '',
                status: existingUnit.status,
                productId: existingUnit.productId
            });
        } else {
            setFormData({
                name: '',
                description: '',
                status: 'AVAILABLE',
                productId
            });
        }
    }, [existingUnit, productId, show]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const {name, value} = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');

        try {
            await onSave(formData, existingUnit?.id);
            onHide();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to save unit');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async () => {
        if (!existingUnit?.id || !onDelete) return;

        try {
            await onDelete(existingUnit.id);
            onHide();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to delete unit');
        }
    };

    return (
        <Modal show={show} onHide={onHide}>
            {error && <Alert variant="danger" className="mt-3">{error}</Alert>}
            <Modal.Header closeButton>
                <Modal.Title>
                    {existingUnit ? 'Edit Unit' : 'Add New Unit'}
                </Modal.Title>
            </Modal.Header>
            <Modal.Body>
                {error && <Alert variant="danger">{error}</Alert>}
                <Form onSubmit={handleSubmit}>
                    <Form.Group className="mb-3">
                        <Form.Label>Unit Name</Form.Label>
                        <Form.Control
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Description</Form.Label>
                        <Form.Control
                            as="textarea"
                            rows={3}
                            name="description"
                            value={formData.description ?? ''}
                            onChange={handleChange}
                        />
                    </Form.Group>

                    <Form.Group className="mb-3">
                        <Form.Label>Status</Form.Label>
                        <Form.Select
                            name="status"
                            value={formData.status ?? ''}
                            onChange={handleChange}
                            required
                        >
                            <option value="AVAILABLE">Available</option>
                            <option value="BOOKED">Booked</option>
                        </Form.Select>
                    </Form.Group>

                    <div className="d-flex justify-content-between">
                        {existingUnit?.id != 0 && onDelete && (
                            <div>
                                <Button
                                    variant="danger"
                                    onClick={handleDelete}
                                    disabled={isSubmitting}
                                >
                                    Delete
                                </Button>
                            </div>
                        )}
                        <div className="d-flex gap-2">
                            <Button
                                variant="secondary"
                                onClick={onHide}
                                disabled={isSubmitting}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="primary"
                                type="submit"
                                disabled={isSavingUnit}
                            >
                                {isSavingUnit ? 'Saving...' : (existingUnit ? 'Save Changes' : 'Add Unit')}
                            </Button>
                        </div>
                    </div>
                </Form>
            </Modal.Body>
        </Modal>
    );
}