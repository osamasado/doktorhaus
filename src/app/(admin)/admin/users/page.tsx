"use client";

import React, { useState, useEffect } from "react";
import { Button, Modal, Form, Table } from "react-bootstrap";
import { BsPencilSquare, BsTrash, BsPlus } from "react-icons/bs";
import {FaSpinner} from "react-icons/fa";

type User = {
    id: string;
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    phone: string;
    password: string;
    role: string;
};

export default function UsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [showModal, setShowModal] = useState<boolean>(false);
    const [isEditMode, setIsEditMode] = useState<boolean>(false);
    const [selectedUser, setSelectedUser] = useState<User>({
        id: '0',
        username: '',
        email: '',
        firstName: '',
        lastName: '',
        phone: '',
        password: '',
        role: 'user',
    });
    const [error, setError] = useState<string>("");
    const [confirmPassword, setConfirmPassword] = useState<string>("");
    const [errors, setErrors] = useState({
        username: '',
        email: '',
        role: '',
        password: '',
    });

    const fetchUsers = async () => {
        const response = await fetch("/api/users");
        const data = await response.json();
        console.log(data);
        setUsers(data);
        setLoading(false);
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setSelectedUser(prev => ({ ...prev, [name]: value }));
        setErrors((prev) => ({...prev, [name]: ''}));
    };

    const handleChangeRole = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const { name, value } = e.target;
        setSelectedUser(prev => ({ ...prev, [name]: value }));
        setErrors((prev) => ({...prev, [name]: ''}));
    };

    const validateUserForm = () => {
        let isValid = true;
        const newErrors = {
            username: '',
            email: '',
            role: '',
            password: '',
        };

        if (!selectedUser?.username?.trim()) {
            newErrors.username = 'Username is required.';
            isValid = false;
        }
        if (!selectedUser?.email?.trim()) {
            newErrors.email = 'Email is required.';
            isValid = false;
        }
        if (!selectedUser?.role) {
            newErrors.role = 'Role is required.';
            isValid = false;
        }
        if (!selectedUser?.password?.trim()) {
            newErrors.password = 'Password is required.';
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    const handleSaveUser = async () => {

        if (!validateUserForm()) {
            return false;
        }

        if (selectedUser.password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        try {
            const method = isEditMode ? "PUT" : "POST";
            const url = isEditMode
                ? `/api/users/${selectedUser?.id}`
                : "/api/users";

            const response = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: selectedUser.email,
                    username: selectedUser.username,
                    firstname: selectedUser.firstName,
                    lastname: selectedUser.lastName,
                    phone: selectedUser.phone,
                    role: selectedUser.role,
                    password: selectedUser.password,
                }),
            });

            if (response.ok) {
                const savedUser = await response.json();
                if (isEditMode) {
                    setUsers((prevUsers) =>
                        prevUsers.map((user) =>
                            user.id === savedUser.id.toString() ? savedUser : user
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
            console.log(error);
            setError("Something went wrong.");
        }
    };

    const handleDeleteUser = async (id: string) => {
        try {
            const response = await fetch(`/api/users/${id}`, {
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
        setSelectedUser({
            id: '0',
            username: '',
            email: '',
            firstName: '',
            lastName: '',
            phone: '',
            password: '',
            role: 'user',
        });
        setConfirmPassword("");
        setError("");
        setErrors({
            username: '',
            email: '',
            role: '',
            password: '',
        });
    };

    const handleAddUser = () => {
        resetForm();
        setIsEditMode(false);
        setShowModal(true);
    };

    const handleEditUser = (user: User) => {
        user.password = '';
        console.log(user);
        user.id = user.id.toString();
        setSelectedUser(user);
        setIsEditMode(true);
        setShowModal(true);
        setConfirmPassword("");
        setError("");
    };

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <FaSpinner className="animate-spin text-4xl text-blue-500"/>
            <span className="ml-2 text-lg">Loading...</span>
        </div>
    );

    return (
        <div>
            <Button
                variant="success"
                className="mb-3 d-flex align-items-center justify-content-center"
                onClick={handleAddUser}
                title="Add New User"
            >
                <BsPlus/> Add New User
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
                {users.map((user, index) => (
                    <tr key={index + 1}>
                        <td>{index + 1}</td>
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
            <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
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
                                name="username"
                                placeholder="Enter username"
                                value={selectedUser?.username || ""}
                                onChange={handleChange}
                                isInvalid={!!errors.username}
                            />
                            <Form.Control.Feedback type="invalid">
                                {errors.username}
                            </Form.Control.Feedback>
                        </Form.Group>

                        <Form.Group controlId="formEmail" className="mb-3">
                            <Form.Label>Email</Form.Label>
                            <Form.Control
                                type="email"
                                name="email"
                                placeholder="Enter email"
                                value={selectedUser?.email || ""}
                                onChange={handleChange}
                                isInvalid={!!errors.email}
                            />
                            <Form.Control.Feedback type="invalid">
                                {errors.email}
                            </Form.Control.Feedback>
                        </Form.Group>

                        <Form.Group controlId="formFirstName" className="mb-3">
                            <Form.Label>First Name</Form.Label>
                            <Form.Control
                                type="text"
                                name="firstName"
                                placeholder="Enter first name"
                                value={selectedUser?.firstName || ""}
                                onChange={handleChange}
                            />
                        </Form.Group>

                        <Form.Group controlId="formLastName" className="mb-3">
                            <Form.Label>Last Name</Form.Label>
                            <Form.Control
                                type="text"
                                name="lastName"
                                placeholder="Enter last name"
                                value={selectedUser?.lastName || ""}
                                onChange={handleChange}
                            />
                        </Form.Group>

                        <Form.Group controlId="formPhone" className="mb-3">
                            <Form.Label>Phone</Form.Label>
                            <Form.Control
                                type="text"
                                name="phone"
                                placeholder="Enter phone number"
                                value={selectedUser?.phone || ""}
                                onChange={handleChange}
                            />
                        </Form.Group>

                        <Form.Group controlId="formRole" className="mb-3">
                            <Form.Label>Role</Form.Label>
                            <Form.Select
                                value={selectedUser?.role || "user"}
                                name="role"
                                onChange={handleChangeRole}
                                isInvalid={!!errors.role}
                            >
                                <option value="super-admin">Super Admin</option>
                                <option value="admin">Admin</option>
                                <option value="user">User</option>
                            </Form.Select>
                            <Form.Control.Feedback type="invalid">
                                {errors.role}
                            </Form.Control.Feedback>
                        </Form.Group>

                        <Form.Group controlId="formPassword" className="mb-3">
                            <Form.Label>Password</Form.Label>
                            <Form.Control
                                type="password"
                                name="password"
                                placeholder="Enter password"
                                value={selectedUser?.password || ''}
                                onChange={handleChange}
                                isInvalid={!!errors.password}
                            />
                            <Form.Control.Feedback type="invalid">
                                {errors.password}
                            </Form.Control.Feedback>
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