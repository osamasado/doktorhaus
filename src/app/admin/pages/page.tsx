"use client";

import React, { useState, useEffect } from "react";
import { Button, Table } from "react-bootstrap";
import { BsPencilSquare, BsTrash } from "react-icons/bs";
import { useRouter } from "next/navigation";


export default function ViewPages() {
    const [pages, setPages] = useState<Page[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const router = useRouter();

    const fetchPages = async () => {
        const response = await fetch("/api/pages");
        const data = await response.json();
        setPages(data);
        setLoading(false);
    };

    useEffect(() => {
        fetchPages();
    }, []);

    const handleEditPage = (id: number) => {
        router.push(`/admin/pages/update/${id}`);
    };

    const handleDeletePage = async (id: number) => {
        try {
            const response = await fetch(`/api/pages/${id}`, {
                method: "DELETE",
            });

            if (response.ok) {
                setPages((prevPages) => prevPages.filter((page) => page.id !== id));
            }
        } catch (error) {
            console.error("Error deleting page:", error);
        }
    };

    if (loading) return <p>Loading pages...</p>;

    return (
        <div>
            <h1>Manage Pages</h1>
            <Button
                variant="success"
                className="mb-3"
                onClick={() => router.push("/admin/pages/add")}
            >
                Add New Page
            </Button>
            <Table striped bordered hover responsive>
                <thead>
                <tr>
                    <th>ID</th>
                    <th>Title</th>
                    <th>Description</th>
                    <th>Created At</th>
                    <th>Actions</th>
                </tr>
                </thead>
                <tbody>
                {pages.map((page) => (
                    <tr key={page.id}>
                        <td>{page.id}</td>
                        <td>{page.title}</td>
                        <td>{page.description}</td>
                        <td>{new Date(page.createdAt).toLocaleDateString()}</td>
                        <td>
                            <Button
                                variant="outline-primary"
                                size="sm"
                                className="me-2"
                                onClick={() => handleEditPage(page.id)}
                                title="Edit Page"
                            >
                                <BsPencilSquare />
                            </Button>
                            <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => handleDeletePage(page.id)}
                                title="Delete Page"
                            >
                                <BsTrash />
                            </Button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </Table>
        </div>
    );
}