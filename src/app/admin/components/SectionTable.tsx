import { Table, Button } from "react-bootstrap";
import { FaEdit, FaTrash } from "react-icons/fa";

// Define your enum
enum SectionType {
    SIMPLE_TEXT = "Simple Text",
    LONG_TEXT = "Long Text",
    IMAGE = "Image",
    TEXT_IMAGE = "Text(left) Image(right)",
    IMAGE_TEXT = "Image(left) Text(right)",
    DYNAMIC_SLIDER = "Dynamic Slider",
}

interface Section {
    id: string;
    type: keyof typeof SectionType; // Use the enum keys (e.g., SIMPLE_TEXT, LONG_TEXT)
    title: string;
    order: number;
}

interface SectionTableProps {
    sections: Section[];
    onEdit: (section: Section) => void;
    onDelete: (id: number) => void;
}

export default function SectionTable({ sections, onEdit, onDelete }: SectionTableProps) {
    return (
        <Table striped bordered hover>
            <thead>
            <tr>
                <th>#</th>
                <th>Type</th>
                <th>Title</th>
                <th>Order</th>
                <th>Actions</th>
            </tr>
            </thead>
            <tbody>
            {sections.length > 0 ? (
                sections.map((section, index) => (
                    <tr key={section.id}>
                        <td>{index + 1}</td>
                        <td>{SectionType[section.type]}</td>
                        <td>{section.title}</td>
                        <td>{section.order}</td>
                        <td>
                            <Button variant="warning" className="me-2" onClick={() => onEdit(section)}>
                                <FaEdit />
                            </Button>
                            <Button variant="danger" onClick={() => onDelete(section.id)}>
                                <FaTrash />
                            </Button>
                        </td>
                    </tr>
                ))
            ) : (
                <tr>
                    <td colSpan={5} className="text-center">
                        No sections available
                    </td>
                </tr>
            )}
            </tbody>
        </Table>
    );
}
