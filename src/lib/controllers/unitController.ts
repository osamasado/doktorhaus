import prisma from "@/lib/prisma/prisma";

export async function getProductUnitById(id: string) {
    try {
        const unit = await prisma.unit.findUnique({
            where: { id: Number(id) }, // Ensure ID is a number
            include: { bookings: true, product: true },
        });

        return unit || null; // Return `null` if not found

    } catch (error) {
        console.error("Database error:", error);
        throw new Error("Failed to fetch unit");
    }
}