import prisma from "@/lib/prisma/prisma";

export async function getServiceById(id: string) {
    try {
        const service = await prisma.service.findUnique({
            where: { id: Number(id) }, // Ensure ID is a number
        });

        return service || null;

    } catch (error) {
        console.error("Database error:", error);
        throw new Error("Failed to fetch unit");
    }
}