import Layout from '@/components/Layout';
import { prisma } from '@/lib/prisma';
import ClientPickingPage from './ClientPickingPage';

export default async function PickingPage() {
  const orders = await prisma.order.findMany({
    include: {
      orderItems: {
        include: {
          sku: true,
        },
      },
      pickingTasks: {
        include: {
          inventory: {
            include: {
              shelf: true,
              sku: true,
            },
          },
        },
        orderBy: {
          pathOrder: 'asc',
        },
      },
    },
    orderBy: [
      { priority: 'desc' },
      { createdAt: 'asc' },
    ],
  });

  const inventoryChecks = await prisma.inventoryCheck.findMany({
    include: {
      inventory: {
        include: {
          shelf: true,
          sku: true,
        },
      },
    },
    orderBy: {
      checkedAt: 'desc',
    },
    take: 20,
  });

  // 统计信息
  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === 'PENDING').length;
  const pickingOrders = orders.filter((o) => o.status === 'PICKING').length;
  const completedOrders = orders.filter((o) => o.status === 'COMPLETED').length;
  
  const totalPickingTasks = orders.reduce((sum, o) => sum + o.pickingTasks.length, 0);
  const completedPickingTasks = orders.reduce(
    (sum, o) => sum + o.pickingTasks.filter((t) => t.status === 'COMPLETED').length,
    0
  );
  
  const totalChecks = inventoryChecks.length;
  const discrepancyChecks = inventoryChecks.filter((c) => c.status === 'DISCREPANCY').length;
  const completedChecks = inventoryChecks.filter((c) => c.status === 'COMPLETED').length;

  const stats = {
    totalOrders,
    pendingOrders,
    pickingOrders,
    completedOrders,
    totalPickingTasks,
    completedPickingTasks,
    totalChecks,
    discrepancyChecks,
    completedChecks,
  };

  return (
    <Layout>
      <ClientPickingPage
        initialOrders={orders}
        initialInventoryChecks={inventoryChecks}
        initialStats={stats}
      />
    </Layout>
  );
}
