import prisma from '../prisma';

export async function getAllSuppliers() {
  return prisma.supplier.findMany({
    include: {
      flowerMaterials: true,
      purchaseRecords: true,
    },
    orderBy: {
      name: 'asc',
    },
  });
}

export async function getSupplierById(id: string) {
  return prisma.supplier.findUnique({
    where: { id },
    include: {
      flowerMaterials: true,
      purchaseRecords: {
        include: {
          flowerMaterial: true,
        },
        orderBy: {
          purchaseDate: 'desc',
        },
      },
    },
  });
}

export async function createSupplier(data: {
  name: string;
  contact?: string;
  phone?: string;
  email?: string;
  address?: string;
  note?: string;
}) {
  return prisma.supplier.create({
    data,
    include: {
      flowerMaterials: true,
      purchaseRecords: true,
    },
  });
}

export async function updateSupplier(
  id: string,
  data: Partial<{
    name: string;
    contact: string;
    phone: string;
    email: string;
    address: string;
    note: string;
  }>
) {
  return prisma.supplier.update({
    where: { id },
    data,
    include: {
      flowerMaterials: true,
      purchaseRecords: true,
    },
  });
}

export async function deleteSupplier(id: string) {
  return prisma.supplier.delete({
    where: { id },
  });
}
