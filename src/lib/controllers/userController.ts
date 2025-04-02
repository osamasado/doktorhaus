"use server";

import prisma from "@/lib/prisma/prisma";

export async function getUserByMail(mail: string) {
    try {
        const user = await prisma.user.findUnique({
            where: { email: mail }, // Ensure ID is a number
        });

        return user || null; // Return `null` if not found

    } catch (error) {
        console.error("Database error:", error);
        throw new Error("Failed to fetch user");
    }
}