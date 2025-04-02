import { Spinner } from 'react-bootstrap';

export default function Loading() {
    return (
        <div className="container py-4 text-center">
            <Spinner animation="border" role="status">
                <span className="visually-hidden">Loading...</span>
            </Spinner>
            <p className="mt-2">Loading booking details...</p>
        </div>
    );
}