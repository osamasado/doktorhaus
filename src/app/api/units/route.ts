import { NextResponse } from 'next/server';
import prisma from "@/lib/prisma/prisma";
import { Unit } from '@/types';

export async function GET(): Promise<NextResponse<Unit[]>> {
    const units = await prisma.unit.findMany(
        {
            include: {
                product: true,
            }
        }
    );
    return NextResponse.json(units);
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