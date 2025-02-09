"use client";

import React, { useState, useEffect } from "react";
import { Button, Modal, Form, Table } from "react-bootstrap";
import { BsPencilSquare, BsTrash, BsPlus } from "react-icons/bs";

type User = {
    id: number;
    username: string;
    email: string;
    role: string;
};

export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [showModal, setShowModal] = useState<boolean>(false);
    const [isEditMode, setIsEditMode] = useState<boolean>(false);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [error, setError] = useState<string>("");
    const [password, setPassword] = useState<string>("");
    const [confirmPassword, setConfirmPassword] = useState<string>("");

    useEffect(() => {
        fetch("/api/auth/users")
            .then((res) => res.json())
            .then((data) => {
                setUsers(data);
                setLoading(false);
            });
    }, []);

    const handleSaveUser = async () => {
        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            const newUser = {
                ...selectedUser,
                password,
            };

            const method = isEditMode ? "PUT" : "POST";
            const url = isEditMode
                ? `/api/auth/users/${selectedUser?.id}`
                : "/api/auth/users";

            const response = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(newUser),
            });

            if (response.ok) {
                const savedUser = await response.json();

                if (isEditMode) {
                    setUsers((prevUsers) =>
                        prevUsers.map((user) =>
                            user.id === savedUser.id ? savedUser : user
                        )
                    );
                } else {
                    setUsers((prevUsers) => [...prevUsers, savedUser]);
                }

                setShowModal(false);
                resetForm();
            } else {
                const data = await response.json();
                setError(data.message || "Failed to save user.");
            }
        } catch (error) {
            setError("Something went wrong.");
        }
    };

    const handleDeleteUser = async (id: number) => {
        try {
            const response = await fetch(`/api/auth/users/${id}`, {
                method: "DELETE",
            });

            if (response.ok) {
                setUsers((prevUsers) => prevUsers.filter((user) => user.id !== id));
            }
        } catch (error) {
            console.error("Error deleting user:", error);
        }
    };

    const resetForm = () => {
        setSelectedUser(null);
        setPassword("");
        setConfirmPassword("");
        setError("");
    };

    const handleAddUser = () => {
        resetForm();
        setIsEditMode(false);
        setShowModal(true);
    };

    const handleEditUser = (user: User) => {
        setSelectedUser(user);
        setIsEditMode(true);
        setShowModal(true);
        setPassword("");
        setConfirmPassword("");
        setError("");
    };

    if (loading) return <p>Loading users...</p>;

    return (
        <div>
            <h1>Manage Users</h1>
            <Button
                variant="success"
                className="mb-3 d-flex align-items-center justify-content-center"
                style={{ width: "40px", height: "40px" }}
                onClick={handleAddUser}
                title="Add New User"
            >
                <BsPlus size={50} style={{ fontSize: "50px" }}/>
            </Button>
            <Table striped bordered hover responsive>
                <thead>
                <tr>
                    <th>ID</th>
                    <th>Username</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Actions</th>
                </tr>
                </thead>
                <tbody>
                {users.map((user) => (
                    <tr key={user.id}>
                        <td>{user.id}</td>
                        <td>{user.username}</td>
                        <td>{user.email}</td>
                        <td>{user.role}</td>
                        <td>
                            <Button
                                variant="outline-primary"
                                size="sm"
                                className="me-2"
                                onClick={() => handleEditUser(user)}
                                title="Edit User"
                            >
                                <BsPencilSquare />
                            </Button>
                            <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => handleDeleteUser(user.id)}
                                title="Delete User"
                            >
                                <BsTrash />
                            </Button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </Table>

            {/* Modal for Adding/Editing Users */}
            <Modal show={showModal} onHide={() => setShowModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>{isEditMode ? "Edit User" : "Add User"}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {error && <p className="text-danger">{error}</p>}
                    <Form>
                        <Form.Group controlId="formUsername" className="mb-3">
                            <Form.Label>Username</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Enter username"
                                value={selectedUser?.username || ""}
                                onChange={(e) =>
                                    setSelectedUser((prevUser) =>
                                        prevUser
                                            ? { ...prevUser, username: e.target.value }
                                            : { id: 0, username: e.target.value, email: "", role: "user" }
                                    )
                                }
                            />
                        </Form.Group>

                        <Form.Group controlId="formEmail" className="mb-3">
                            <Form.Label>Email</Form.Label>
                            <Form.Control
                                type="email"
                                placeholder="Enter email"
                                value={selectedUser?.email || ""}
                                onChange={(e) =>
                                    setSelectedUser((prevUser) =>
                                        prevUser
                                            ? { ...prevUser, email: e.target.value }
                                            : { id: 0, username: "", email: e.target.value, role: "user" }
                                    )
                                }
                            />
                        </Form.Group>

                        <Form.Group controlId="formRole" className="mb-3">
                            <Form.Label>Role</Form.Label>
                            <Form.Select
                                value={selectedUser?.role || "user"}
                                onChange={(e) =>
                                    setSelectedUser((prevUser) =>
                                        prevUser
                                            ? { ...prevUser, role: e.target.value }
                                            : { id: 0, username: "", email: "", role: e.target.value }
                                    )
                                }
                            >
                                <option value="super-admin">Super Admin</option>
                                <option value="admin">Admin</option>
                                <option value="user">User</option>
                            </Form.Select>
                        </Form.Group>

                        <Form.Group controlId="formPassword" className="mb-3">
                            <Form.Label>Password</Form.Label>
                            <Form.Control
                                type="password"
                                placeholder="Enter password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group controlId="formConfirmPassword" className="mb-3">
                            <Form.Label>Confirm Password</Form.Label>
                            <Form.Control
                                type="password"
                                placeholder="Confirm password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowModal(false)}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={handleSaveUser}>
                        {isEditMode ? "Save Changes" : "Add User"}
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
}