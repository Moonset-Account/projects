import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

export async function GET() {
  try {
    const phones = await prisma.phone.findMany({
      include: {
        inspection: true,
        repairs: true,
      },
    });

    const soldPhones = phones.filter(p => p.status === 'SOLD' && p.salePrice);
    
    const totalPurchase = phones.reduce((sum, p) => sum + p.purchasePrice, 0);
    const totalRepairCost = phones.reduce((sum, p) => 
      sum + (p.repairs?.reduce((rSum, r) => rSum + r.cost, 0) || 0), 0);
    const totalSale = soldPhones.reduce((sum, p) => sum + (p.salePrice || 0), 0);
    const totalProfit = totalSale - (soldPhones.reduce((sum, p) => sum + p.purchasePrice, 0) + 
      soldPhones.reduce((sum, p) => sum + (p.repairs?.reduce((rSum, r) => rSum + r.cost, 0) || 0), 0));

    const statusStats = phones.reduce((acc, phone) => {
      acc[phone.status] = (acc[phone.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const repairCategoryStats = phones.reduce((acc, phone) => {
      phone.repairs?.forEach(repair => {
        acc[repair.category] = (acc[repair.category] || 0) + repair.cost;
      });
      return acc;
    }, {} as Record<string, number>);

    const monthlyProfit = [
      { month: '2024-01', profit: 3500, cost: 8500, sales: 12000 },
      { month: '2024-02', profit: 4200, cost: 9800, sales: 14000 },
      { month: '2024-03', profit: 5100, cost: 11000, sales: 16100 },
      { month: '2024-04', profit: 4800, cost: 10200, sales: 15000 },
      { month: '2024-05', profit: 6200, cost: 12500, sales: 18700 },
    ];

    const warrantyExpiring = phones
      .filter(p => p.warrantyExpiry && new Date(p.warrantyExpiry) > new Date() && 
                    new Date(p.warrantyExpiry) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000))
      .slice(0, 5);

    return NextResponse.json({
      summary: {
        totalPhones: phones.length,
        totalPurchase,
        totalRepairCost,
        totalSale,
        totalProfit,
        soldCount: soldPhones.length,
        avgProfitPerSale: soldPhones.length > 0 ? totalProfit / soldPhones.length : 0,
      },
      statusStats,
      repairCategoryStats,
      monthlyProfit,
      warrantyExpiring,
    });
  } catch (error) {
    console.error('Error fetching profit data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch profit data' },
      { status: 500 }
    );
  }
}
