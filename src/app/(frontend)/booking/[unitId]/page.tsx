import { notFound } from "next/navigation";
import { getProductUnitById } from "@/lib/controllers/unitController";
import BookingForm from "@/components/forms/BookingForm";

interface BookingPageParams {
    params: Promise<{ unitId: string }>;
}

export default async function BookingPage({ params }: BookingPageParams) {
    try {
        const { unitId } = await params || null;
        const unit = await getProductUnitById(unitId);

        if (!unit) {
            return notFound();
        }

        return (
            <div className="container py-4">
                {/*<h1 className="mb-4">Book {unit.name}</h1>*/}
                {/* Directly use the client component */}
                <BookingForm unit={unit} />
            </div>
        );
    } catch (error) {
        console.error("Error loading booking page:", error);
        return notFound();
    }
}
