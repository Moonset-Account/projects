import Layout from '@/components/Layout';
import { prisma } from '@/lib/prisma';
import ClientPage from './ClientPage';

export default async function Home() {
  const shelves = await prisma.shelf.findMany({
    include: {
      inventory: {
        include: {
          sku: true,
        },
      },
    },
    orderBy: [
      { zone: 'asc' },
      { row: 'asc' },
      { col: 'asc' },
    ],
  });

  const skus = await prisma.sKU.findMany({
    orderBy: { skuCode: 'asc' },
  });

  const lowStockInventories = await prisma.inventory.findMany({
    where: {
      skuId: { not: null },
      quantity: {
        lte: prisma.inventory.fields.minThreshold,
      },
    },
    include: {
      shelf: true,
      sku: true,
      abnormalTags: {
        where: {
          status: { not: 'CLOSED' },
        },
      },
    },
  });

  const abnormalTags = await prisma.abnormalTag.findMany({
    where: {
      status: { not: 'CLOSED' },
    },
    include: {
      inventory: {
        include: {
          shelf: true,
          sku: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  const stats = {
    totalShelves: shelves.length,
    activeShelves: shelves.filter(s => s.status === 'ACTIVE').length,
    occupiedShelves: shelves.filter(s => s.inventory?.skuId).length,
    lowStock: lowStockInventories.length,
    openAbnormal: abnormalTags.length,
  };

  return (
    <Layout>
      <ClientPage
        initialShelves={shelves}
        initialSkus={skus}
        initialLowStockInventories={lowStockInventories}
        initialAbnormalTags={abnormalTags}
        initialStats={stats}
      />
    </Layout>
  );
}
