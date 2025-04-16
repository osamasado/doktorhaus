import { NextResponse } from 'next/server';
import prisma from "@/lib/prisma/prisma";

export async function GET() {
    try {
        const units = await prisma.unit.findMany({
            include: {
                product: true,
            }
        });

        // Ensure we always return an array, even if empty
        return NextResponse.json(units || []);
    } catch (error) {
        console.error('Error fetching Units:', error);
        return NextResponse.json(
            { error: 'Failed to fetch Units' },
            { status: 500 }
        );
    }
}

export async function POST(request: Request) {
    try {
        const unitData = await request.json();

        // Validate required fields
        if (!unitData.name || !unitData.productId) {
            return NextResponse.json(
                { error: 'Name and productId are required' },
                { status: 400 }
            );
        }

        // Create new unit
        const newUnit = await prisma.unit.create({
            data: {
                name: unitData.name,
                description: unitData.description || null,
                status: unitData.status || 'AVAILABLE',
                productId: unitData.productId,
            },
        });

        return NextResponse.json(newUnit, { status: 201 });
    } catch (error) {
        console.error('Error creating unit:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function PUT(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json(
                { error: 'Unit ID is required' },
                { status: 400 }
            );
        }

        const unitData = await request.json();

        // Update existing unit
        const updatedUnit = await prisma.unit.update({
            where: { id: Number(id) },
            data: {
                name: unitData.name,
                description: unitData.description || null,
                status: unitData.status || 'AVAILABLE',
            },
        });

        return NextResponse.json(updatedUnit);
    } catch (error) {
        console.error('Error updating unit:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}

export async function DELETE(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json(
                { error: 'Unit ID is required' },
                { status: 400 }
            );
        }

        await prisma.unit.delete({
            where: { id: Number(id) },
        });

        return NextResponse.json(
            { message: 'Unit deleted successfully' },
            { status: 200 }
        );
    } catch (error) {
        console.error('Error deleting unit:', error);
        return NextResponse.json(
            { error: 'Internal server error' },
            { status: 500 }
        );
    }
}