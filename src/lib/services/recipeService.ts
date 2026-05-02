import prisma from '../prisma';
import { BouquetRecipeWithItems } from '../types';

export async function getAllRecipes(): Promise<BouquetRecipeWithItems[]> {
  return prisma.bouquetRecipe.findMany({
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
}

export async function getRecipeById(id: string): Promise<BouquetRecipeWithItems | null> {
  return prisma.bouquetRecipe.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          flowerMaterial: true,
        },
      },
    },
  });
}

export async function createRecipe(data: {
  name: string;
  description?: string;
  price?: number;
  imageUrl?: string;
  items: {
    flowerMaterialId: string;
    quantity: number;
    note?: string;
  }[];
}): Promise<BouquetRecipeWithItems> {
  return prisma.bouquetRecipe.create({
    data: {
      name: data.name,
      description: data.description,
      price: data.price,
      imageUrl: data.imageUrl,
      items: {
        create: data.items.map((item) => ({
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
}

export async function updateRecipe(
  id: string,
  data: Partial<{
    name: string;
    description: string;
    price: number;
    imageUrl: string;
  }>
): Promise<BouquetRecipeWithItems> {
  return prisma.bouquetRecipe.update({
    where: { id },
    data,
    include: {
      items: {
        include: {
          flowerMaterial: true,
        },
      },
    },
  });
}

export async function updateRecipeItems(
  recipeId: string,
  items: {
    id?: string;
    flowerMaterialId: string;
    quantity: number;
    note?: string;
  }[]
): Promise<BouquetRecipeWithItems> {
  await prisma.bouquetRecipeItem.deleteMany({
    where: { bouquetRecipeId: recipeId },
  });

  return prisma.bouquetRecipe.update({
    where: { id: recipeId },
    data: {
      items: {
        create: items.map((item) => ({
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
}

export async function deleteRecipe(id: string): Promise<void> {
  await prisma.bouquetRecipe.delete({
    where: { id },
  });
}
