"use client";

import React, {useState, useEffect, useCallback} from "react";
import {Button, Modal, Form, Table} from "react-bootstrap";
import {BsPencilSquare, BsTrash, BsPlus, BsListUl, BsFolder, BsFolder2Open} from "react-icons/bs";
import {FaSpinner} from "react-icons/fa";

type Menu = {
    id: number;
    label: string;
    createdAt: string;
    updatedAt: string;
    menuItems: MenuItem[];
};

type MenuItem = {
    id: number;
    label: string;
    link: string;
    parentId: number | null;
    children?: MenuItem[];
};

export default function MenusPage() {
    const [menus, setMenus] = useState<Menu[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [showMenuModal, setShowMenuModal] = useState<boolean>(false);
    const [showMenuItemModal, setShowMenuItemModal] = useState<boolean>(false);
    const [isEditMenuMode, setIsEditMenuMode] = useState<boolean>(false); // For menu edit mode
    const [isEditMenuItemMode, setIsEditMenuItemMode] = useState<boolean>(false); // For menu item edit mode
    const [selectedMenu, setSelectedMenu] = useState<Menu | null>(null);
    const [selectedMenuItem, setSelectedMenuItem] = useState<MenuItem | null>(null);
    const [error, setError] = useState<string>("");

    const buildTree = useCallback((items: MenuItem[], parentId: number | null = null): MenuItem[] => {
        return items
            .filter((item) => item.parentId === parentId)
            .map((item) => ({
                ...item,
                children: buildTree(items, item.id), // will still work fine due to closure
            }));
    }, []);


    // Fetch menus on component mount
    const fetchMenus = useCallback(async () => {
        try {
            const response = await fetch("/api/menus", { method: "GET" });
            const data = await response.json();

            const menusWithTree = data.map((menu: Menu) => ({
                ...menu,
                menuItems: buildTree(menu.menuItems || []),
            }));

            setMenus(menusWithTree);
            setLoading(false);
        } catch (error) {
            console.error("Error fetching menus:", error);
            setError("Failed to fetch menus.");
        }
    }, [buildTree]);


    useEffect(() => {
        fetchMenus();
    }, [fetchMenus]); // Now stable between renders [fetchMenus]);



    const handleSaveMenu = async () => {
        try {
            const method = isEditMenuMode ? "PUT" : "POST"; // Use isEditMenuMode
            const url = isEditMenuMode ? `/api/menus/${selectedMenu?.id}` : "/api/menus";

            const response = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(selectedMenu),
            });

            if (response.ok) {
                const savedMenu = await response.json();
                if (isEditMenuMode) {
                    setMenus((prevMenus) =>
                        prevMenus.map((menu) =>
                            menu.id === savedMenu.id ? savedMenu : menu
                        )
                    );
                } else {
                    setMenus((prevMenus) => [...prevMenus, savedMenu]);
                }
                setShowMenuModal(false);
                resetForm();
            } else {
                const data = await response.json();
                setError(data.message || "Failed to save menu.");
            }
        } catch (error) {
            console.log('Error: ', error);
            setError("Something went wrong.");
        }
    };

    const handleDeleteMenu = async (id: number) => {
        try {
            const response = await fetch(`/api/menus/${id}`, {
                method: "DELETE",
            });

            if (response.ok) {
                setMenus((prevMenus) => prevMenus.filter((menu) => menu.id !== id));
            }
        } catch (error) {
            console.error("Error deleting menu:", error);
        }
    };

    const handleSaveMenuItem = async () => {
        try {
            const newMenuItem = {
                ...selectedMenuItem,
                menuId: selectedMenu?.id, // Associate the menu item with the selected menu
            };

            const method = isEditMenuItemMode ? "PUT" : "POST"; // Use isEditMenuItemMode
            const url = isEditMenuItemMode
                ? `/api/menu-items/${selectedMenuItem?.id}`
                : "/api/menu-items";

            console.log(url);

            const response = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(newMenuItem),
            });

            if (response.ok) {
                const savedMenuItem = await response.json();

                if (isEditMenuItemMode) {
                    console.log(savedMenuItem);
                    // Update the existing item in the tree
                    setMenus((prevMenus) =>
                        prevMenus.map((menu) =>
                            menu.id === selectedMenu?.id
                                ? {
                                    ...menu,
                                    menuItems: updateMenuItemInTree(menu.menuItems, savedMenuItem),
                                }
                                : menu
                        )
                    );
                } else {
                    // Add the new item to the tree
                    setMenus((prevMenus) =>
                        prevMenus.map((menu) =>
                            menu.id === selectedMenu?.id
                                ? {
                                    ...menu,
                                    menuItems: addMenuItemToTree(menu.menuItems, savedMenuItem),
                                }
                                : menu
                        )
                    );
                }

                setShowMenuItemModal(false);
                resetMenuItemForm();
            } else {
                const data = await response.json();
                setError(data.message || "Failed to save menu item.");
            }
        } catch (error) {
            console.log('Error: ', error);
            setError("Something went wrong.");
        }
    };

    const addMenuItemToTree = (tree: MenuItem[] = [], newItem: MenuItem): MenuItem[] => {
        if (!Array.isArray(tree)) {
            return []; // Return an empty array as a fallback
        }
        if (newItem.parentId === null) {
            // If the new item has no parent, add it to the root level
            return [...tree, newItem];
        }

        // Recursively find the parent and add the new item as a child
        return tree.map((item) => {
            if (item.id === newItem.parentId) {
                return {
                    ...item,
                    children: item.children ? [...item.children, newItem] : [newItem],
                };
            } else if (item.children) {
                return {
                    ...item,
                    children: addMenuItemToTree(item.children, newItem),
                };
            }
            return item;
        });
    };

    const updateMenuItemInTree = (tree: MenuItem[], updatedItem: MenuItem): MenuItem[] => {
        return tree.map((item) => {
            if (item.id === updatedItem.id) {
                // If the item matches the updated item, return the updated item
                return updatedItem;
            } else if (item.children) {
                // If the item has children, recursively update the children
                return {
                    ...item,
                    children: updateMenuItemInTree(item.children, updatedItem),
                };
            }
            // If the item doesn't match and has no children, return it as is
            return item;
        });
    };

    const resetForm = () => {
        setSelectedMenu(null);
        setError("");
    };

    const resetMenuItemForm = () => {
        // resetForm();
        setSelectedMenuItem(null);
        setError("");
    };

    const handleAddMenu = () => {
        setSelectedMenu({
            id: 0,
            label: "",
            createdAt: "",
            updatedAt: "",
            menuItems: [] // Initialize menuItems as an empty array
        });
        setIsEditMenuMode(false); // Set menu edit mode to false
        setShowMenuModal(true);
    };

    const handleEditMenu = (menu: Menu) => {
        setSelectedMenu(menu);
        setIsEditMenuMode(true); // Set menu edit mode to true
        setShowMenuModal(true);
        setError("");
    };

    const handleAddMenuItemClick = (menu: Menu) => {
        setSelectedMenu(menu);
        setIsEditMenuMode(true); // Set menu edit mode to true
        setIsEditMenuItemMode(false); // Set menu item edit mode to false
        setShowMenuItemModal(true);
    };

    const handleParentChange = (parentId: number | null) => {
        // Find the parent item
        const parent = findParent(selectedMenu?.menuItems || [], parentId);
        const parentLink = parent?.link || "/";

        // Normalize the parent link (remove trailing slash)
        const normalizedParentLink = parentLink.endsWith("/")
            ? parentLink.slice(0, -1)
            : parentLink;

        // Generate the new link based on the parent link and the item's label
        const linkLabel = selectedMenuItem?.label
            ? selectedMenuItem.label.replace(/\s+/g, "_")
            : "new_page";

        const newLink = `${normalizedParentLink}/${linkLabel}`.toLowerCase();

        // Update the selected menu item
        setSelectedMenuItem((prevItem) => ({
            ...prevItem!,
            parentId,
            link: newLink,
        }));
    };

    const handleLabelChange = (label: string) => {
        let parentLink = "/";
        if (selectedMenuItem) {
            const parent = findParent(selectedMenu?.menuItems || [], selectedMenuItem.parentId);
            parentLink = parent?.link || "/";
        }

        // Ensure the parent link does not end with a slash
        const normalizedParentLink = parentLink.endsWith("/")
            ? parentLink.slice(0, -1)
            : parentLink;

        // Replace spaces with underscores in the label for the link
        const linkLabel = label.replace(/\s+/g, "_");

        // Generate the new link by combining the parent link and the new label
        const newLink = `${normalizedParentLink}/${linkLabel || "new_page"}`.toLowerCase();

        setSelectedMenuItem((prevItem) => ({
            ...prevItem!,
            label,
            link: newLink,
        }));
    };

    const findParent = (items: MenuItem[], parentId: number | null): MenuItem | undefined => {
        for (const item of items) {
            if (item.id === parentId) {
                return item; // Found parent
            }
            if (item.children) {
                const found = findParent(item.children, parentId);
                if (found) return found; // Found in children
            }
        }
        return undefined;
    };

    const flattenMenuItems = (items: MenuItem[]): MenuItem[] => {
        return items.reduce<MenuItem[]>((acc, item) => {
            acc.push(item);
            if (item.children) {
                acc.push(...flattenMenuItems(item.children));
            }
            return acc;
        }, []);
    };



    const getValidParents = (items: MenuItem[], selectedItem: MenuItem): MenuItem[] => {
        // Flatten the tree to get all items
        const allItems = flattenMenuItems(items);

        if (!isEditMenuItemMode || !selectedItem) {
            return allItems;
        }

        // Filter out the selected item and its descendants
        return allItems.filter((item) => {
            // Exclude the selected item itself and its children
            if (item.id === selectedItem.id) return false;
            // Exclude descendants of the selected item
            const isDescendant = isItemDescendant(items, selectedItem.id, item.id);
            return !isDescendant;
        });
    };

// Helper function to check if an item is a descendant of another item
    const isItemDescendant = (items: MenuItem[], parentId: number, itemId: number): boolean => {
        const parent = findItemById(items, parentId);
        if (!parent || !parent.children) return false;

        // Check if the item is a direct child of the parent
        if (parent.children.some((child) => child.id === itemId)) return true;

        // Recursively check the children
        return parent.children.some((child) => isItemDescendant(child.children || [], child.id, itemId));
    };

// Helper function to find an item by ID
    const findItemById = (items: MenuItem[], id: number): MenuItem | undefined => {
        for (const item of items) {
            if (item.id === id) return item;
            if (item.children) {
                const found = findItemById(item.children, id);
                if (found) return found;
            }
        }
        return undefined;
    };

    const renderTree = (menu: Menu, items: MenuItem[], level: number = 0) => {
        if (!items || items.length === 0) {
            return null; // Return nothing if there are no items
        }

        return (
            <ul className="list-unstyled" style={{marginLeft: `${level * 20}px`}}>
                {items.map((item) => (
                    <li key={item.id}>
                        <div className="d-flex align-items-center mb-2">
                        <span className="me-2">
                            {item.children ? <BsFolder2Open/> : <BsFolder/>}
                        </span>
                            <span className="me-2">{item.label}</span>
                            <Button
                                variant="outline-primary"
                                size="sm"
                                className="me-2"
                                onClick={() => {
                                    setSelectedMenu(menu);
                                    setSelectedMenuItem(item);
                                    setShowMenuItemModal(true);
                                    setIsEditMenuItemMode(true);
                                }}
                                title="Edit Menu Item"
                            >
                                <BsPencilSquare/>
                            </Button>
                            <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => handleDeleteMenuItem(item.id)}
                                title="Delete Menu Item"
                            >
                                <BsTrash/>
                            </Button>
                        </div>
                        {item.children && renderTree(menu, item.children, level + 1)}
                    </li>
                ))}
            </ul>
        );
    };

    const handleDeleteMenuItem = async (id: number) => {
        try {
            const response = await fetch(`/api/menu-items/${id}`, {
                method: "DELETE",
            });

            if (response.ok) {
                // Remove the deleted item from the tree
                setMenus((prevMenus) =>
                    prevMenus.map((menu) => ({
                        ...menu,
                        menuItems: menu.menuItems.filter((item) => item.id !== id),
                    }))
                );
            }
        } catch (error) {
            console.error("Error deleting menu item:", error);
        }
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
                className="mb-3"
                onClick={handleAddMenu}
            >
                <BsPlus/> Add New Menu
            </Button>
            <Table striped bordered hover responsive>
                <thead>
                <tr>
                    <th>ID</th>
                    <th>Label</th>
                    {/*<th>Created At</th>*/}
                    {/*<th>Updated At</th>*/}
                    <th>Menu Items</th>
                    <th>Actions</th>
                </tr>
                </thead>
                <tbody>
                {menus.map((menu) => (
                    <tr key={menu.id}>
                        <td>{menu.id}</td>
                        <td>{menu.label}</td>
                        {/*<td>{new Date(menu.createdAt).toLocaleString()}</td>*/}
                        {/*<td>{new Date(menu.updatedAt).toLocaleString()}</td>*/}
                        <td>{menu.menuItems ? renderTree(menu, menu.menuItems) : null}</td>
                        <td>
                            <Button
                                variant="outline-primary"
                                size="sm"
                                className="me-2"
                                onClick={() => handleEditMenu(menu)}
                                title="Edit Menu"
                            >
                                <BsPencilSquare/>
                            </Button>
                            <Button
                                variant="outline-danger"
                                size="sm"
                                className="me-2"
                                onClick={() => handleDeleteMenu(menu.id)}
                                title="Delete Menu"
                            >
                                <BsTrash/>
                            </Button>
                            <Button
                                variant="outline-success"
                                size="sm"
                                onClick={() => handleAddMenuItemClick(menu)}
                                title="Add Menu Item"
                            >
                                <BsListUl/>
                            </Button>
                        </td>
                    </tr>
                ))}
                </tbody>
            </Table>

            {/* Modal for Adding/Editing Menus */}
            <Modal show={showMenuModal} onHide={() => setShowMenuModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>{isEditMenuMode ? "Edit Menu" : "Add Menu"}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {error && <p className="text-danger">{error}</p>}
                    <Form>
                        <Form.Group controlId="formLabel" className="mb-3">
                            <Form.Label>Label</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Enter label"
                                value={selectedMenu?.label || ""}
                                onChange={(e) =>
                                    setSelectedMenu((prevMenu) =>
                                        prevMenu
                                            ? {...prevMenu, label: e.target.value}
                                            : {
                                                id: 0,
                                                label: e.target.value,
                                                createdAt: "",
                                                updatedAt: "",
                                                menuItems: []
                                            }
                                    )
                                }
                            />
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowMenuModal(false)}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={handleSaveMenu}>
                        {isEditMenuMode ? "Save Changes" : "Add Menu"}
                    </Button>
                </Modal.Footer>
            </Modal>

            {/* Modal for Adding/Editing Menu Items */}
            <Modal show={showMenuItemModal} onHide={() => setShowMenuItemModal(false)}>
                <Modal.Header closeButton>
                    <Modal.Title>{isEditMenuItemMode ? "Edit Menu Item" : "Add Menu Item"}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {error && <p className="text-danger">{error}</p>}
                    <Form>
                        <Form.Group controlId="formParentId" className="mb-3">
                            <Form.Label>Parent</Form.Label>
                            <Form.Select
                                value={selectedMenuItem?.parentId || ""}
                                onChange={(e) =>
                                    handleParentChange(Number(e.target.value) || null)
                                }
                            >
                                <option value="">None</option>
                                {selectedMenu?.menuItems &&
                                    getValidParents(selectedMenu.menuItems, selectedMenuItem!).map((item) => (
                                        <option key={item.id} value={item.id}>
                                            {item.label}
                                        </option>
                                    ))}
                            </Form.Select>
                        </Form.Group>

                        <Form.Group controlId="formLabel" className="mb-3">
                            <Form.Label>Label</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Enter label"
                                value={selectedMenuItem?.label || ""}
                                onChange={(e) => handleLabelChange(e.target.value)}
                            />
                        </Form.Group>

                        <Form.Group controlId="formLink" className="mb-3">
                            <Form.Label>Link</Form.Label>
                            <Form.Control
                                type="text"
                                placeholder="Enter link"
                                value={selectedMenuItem?.link || ""}
                                onChange={(e) =>
                                    setSelectedMenuItem((prevItem) => ({
                                        ...prevItem!,
                                        link: e.target.value,
                                    }))
                                }
                            />
                        </Form.Group>
                    </Form>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowMenuItemModal(false)}>
                        Close
                    </Button>
                    <Button variant="primary" onClick={handleSaveMenuItem}>
                        {isEditMenuItemMode ? "Save Changes" : "Add Menu Item"}
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
}