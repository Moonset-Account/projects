import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const recipes = await prisma.bouquetRecipe.findMany({
      include: {
        items: {
          include: {
            flowerMaterial: true,
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });

    return NextResponse.json(recipes);
  } catch (error) {
    console.error('Error fetching recipes:', error);
    return NextResponse.json(
      { error: 'Failed to fetch recipes' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, price, imageUrl, items } = body;

    const recipe = await prisma.bouquetRecipe.create({
      data: {
        name,
        description,
        price,
        imageUrl,
        items: {
          create: items.map((item: {
            flowerMaterialId: string;
            quantity: number;
            note?: string;
          }) => ({
            flowerMaterialId: item.flowerMaterialId,
            quantity: item.quantity,
            note: item.note,
          })),
        },
      },
      include: {
        items: {
          include: {
            flowerMaterial: true,
          },
        },
      },
    });

    return NextResponse.json(recipe, { status: 201 });
  } catch (error) {
    console.error('Error creating recipe:', error);
    return NextResponse.json(
      { error: 'Failed to create recipe' },
      { status: 500 }
    );
  }
}
