import { useState } from 'react';
import type { LoaderFunctionArgs, MetaFunction, ActionFunctionArgs } from '@remix-run/node';
import { useLoaderData, useNavigation, Link, Form } from '@remix-run/react';
import { requireUserId, getUser, requireAdmin } from '~/utils/session.server';
import { prisma } from '~/utils/db.server';
import { PageHeader, Card, Badge, Button, Input, Select } from '~/components/Layout';
import { Loading, TableSkeleton } from '~/components/Loading';
import { Empty, NoResults } from '~/components/Empty';

export const meta: MetaFunction = () => {
  return [
    { title: '账单管理 - 物业收费系统' },
  ];
};

function getStatusBadge(status: string) {
  switch (status) {
    case 'PAID':
      return <Badge variant="success">已支付</Badge>;
    case 'PENDING':
      return <Badge variant="warning">待支付</Badge>;
    case 'OVERDUE':
      return <Badge variant="error">已逾期</Badge>;
    default:
      return <Badge>{status}</Badge>;
  }
}

export async function loader({ request }: LoaderFunctionArgs) {
  const userId = await requireUserId(request);
  const user = await getUser(request);
  
  const url = new URL(request.url);
  const search = url.searchParams.get('search') || '';
  const buildingId = url.searchParams.get('buildingId') || '';
  const status = url.searchParams.get('status') || '';
  const billingMonth = url.searchParams.get('billingMonth') || '';

  const buildings = await prisma.building.findMany({
    orderBy: { name: 'asc' },
  });

  const isAdmin = user?.role === 'ADMIN';

  let whereClause: any = {};

  if (isAdmin) {
    if (buildingId) {
      whereClause.property = { buildingId };
    }
    if (status) {
      whereClause.status = status;
    }
    if (billingMonth) {
      whereClause.billingMonth = billingMonth;
    }
    if (search) {
      whereClause.OR = [
        { property: { unitNumber: { contains: search, mode: 'insensitive' } } },
        { property: { resident: { name: { contains: search, mode: 'insensitive' } } } },
        { property: { resident: { phone: { contains: search, mode: 'insensitive' } } } },
      ];
    }
  } else {
    const resident = await prisma.resident.findUnique({
      where: { userId },
      select: { propertyId: true },
    });
    if (resident?.propertyId) {
      whereClause.propertyId = resident.propertyId;
    } else {
      whereClause.id = 'none';
    }
  }

  const bills = await prisma.bill.findMany({
    where: whereClause,
    include: {
      property: {
        include: { building: true, resident: true },
      },
      items: true,
      receipt: true,
    },
    orderBy: [
      { billingMonth: 'desc' },
      { createdAt: 'desc' },
    ],
  });

  const stats = {
    total: bills.length,
    pending: bills.filter(b => b.status === 'PENDING').length,
    overdue: bills.filter(b => b.status === 'OVERDUE').length,
    paid: bills.filter(b => b.status === 'PAID').length,
    totalAmount: bills.reduce((sum, b) => sum + b.totalAmount, 0),
    pendingAmount: bills
      .filter(b => b.status === 'PENDING' || b.status === 'OVERDUE')
      .reduce((sum, b) => sum + b.totalAmount, 0),
  };

  return {
    isAdmin,
    buildings,
    bills,
    stats,
    search,
    selectedBuildingId: buildingId,
    selectedStatus: status,
    selectedBillingMonth: billingMonth,
  };
}

export default function Bills() {
  const data = useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const isLoading = navigation.state === 'loading';
  const [selectedBill, setSelectedBill] = useState<any>(null);

  return (
    <div className="space-y-6">
      <PageHeader
        title="账单管理"
        subtitle="查看和管理所有账单，支持阶梯费用明细查看"
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <p className="text-sm text-gray-500">总账单数</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{data.stats.total}</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">待支付</p>
          <p className="text-2xl font-bold text-yellow-600 mt-1">{data.stats.pending}</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">已逾期</p>
          <p className="text-2xl font-bold text-red-600 mt-1">{data.stats.overdue}</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">待收金额</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">¥{data.stats.pendingAmount.toFixed(2)}</p>
        </Card>
      </div>

      {data.isAdmin && (
        <Card>
          <Form method="get" className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Input
                name="search"
                placeholder="搜索房号、住户姓名、电话..."
                defaultValue={data.search}
              />
            </div>
            <div className="w-full sm:w-36">
              <Select
                name="buildingId"
                options={[
                  { value: '', label: '全部楼栋' },
                  ...data.buildings.map(b => ({ value: b.id, label: b.name })),
                ]}
                defaultValue={data.selectedBuildingId}
              />
            </div>
            <div className="w-full sm:w-32">
              <Select
                name="status"
                options={[
                  { value: '', label: '全部状态' },
                  { value: 'PENDING', label: '待支付' },
                  { value: 'OVERDUE', label: '已逾期' },
                  { value: 'PAID', label: '已支付' },
                ]}
                defaultValue={data.selectedStatus}
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit">搜索</Button>
              <Link to=".">
                <Button type="button" variant="secondary">重置</Button>
              </Link>
            </div>
          </Form>
        </Card>
      )}

      {isLoading ? (
        <TableSkeleton columns={6} rows={5} />
      ) : data.bills.length === 0 ? (
        data.search ? (
          <Card>
            <NoResults searchTerm={data.search} />
          </Card>
        ) : (
          <Card>
            <Empty
              title="暂无账单数据"
              description="还没有生成任何账单"
            />
          </Card>
        )
      ) : (
        <div className="space-y-4">
          {data.bills.map((bill: any) => {
            const rentItem = bill.items?.find((item: any) => item.type === 'RENT');
            const elecItem = bill.items?.find((item: any) => item.type === 'ELECTRICITY');
            const waterItem = bill.items?.find((item: any) => item.type === 'WATER');

            let tierDetails = {
              electricity: elecItem?.tierDetails ? JSON.parse(elecItem.tierDetails) : null,
              water: waterItem?.tierDetails ? JSON.parse(waterItem.tierDetails) : null,
            };

            return (
              <Card key={bill.id}>
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <h3 className="font-semibold text-gray-900">
                        {bill.property?.building?.name} {bill.property?.unitNumber}
                      </h3>
                      <Badge variant="info">{bill.billingMonth}</Badge>
                      {getStatusBadge(bill.status)}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">
                      {bill.property?.resident?.name || '未绑定住户'}
                      {bill.property?.resident?.phone && ` · ${bill.property.resident.phone}`}
                    </p>
                    <p className="text-sm text-gray-500">
                      截止日期: {new Date(bill.dueDate).toLocaleDateString('zh-CN')}
                      {bill.paidDate && (
                        <>
                          {' · '}支付日期: {new Date(bill.paidDate).toLocaleDateString('zh-CN')}
                        </>
                      )}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">账单金额</p>
                    <p className="text-2xl font-bold text-gray-900">¥{bill.totalAmount.toFixed(2)}</p>
                    {bill.paidAmount > 0 && (
                      <p className="text-sm text-gray-500">已支付: ¥{bill.paidAmount.toFixed(2)}</p>
                    )}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-4">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500">房屋租金</p>
                    <p className="text-lg font-semibold text-gray-900">
                      ¥{(rentItem?.amount || 0).toFixed(2)}
                    </p>
                  </div>
                  <div className="bg-yellow-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500">电费</p>
                    <p className="text-lg font-semibold text-yellow-700">
                      ¥{(elecItem?.amount || 0).toFixed(2)}
                    </p>
                    {elecItem?.quantity && (
                      <p className="text-xs text-gray-500">{elecItem.quantity} 度</p>
                    )}
                  </div>
                  <div className="bg-blue-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500">水费</p>
                    <p className="text-lg font-semibold text-blue-700">
                      ¥{(waterItem?.amount || 0).toFixed(2)}
                    </p>
                    {waterItem?.quantity && (
                      <p className="text-xs text-gray-500">{waterItem.quantity} 吨</p>
                    )}
                  </div>
                </div>

                {(tierDetails.electricity || tierDetails.water) && (
                  <div className="mt-4 pt-4 border-t">
                    <h4 className="text-sm font-medium text-gray-700 mb-3">阶梯费用明细</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {tierDetails.electricity && (
                        <div className="border border-yellow-200 rounded-lg p-3">
                          <p className="text-sm font-medium text-yellow-700 mb-2">电费阶梯明细</p>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-600">
                                第一阶梯 ({tierDetails.electricity.tier1.usage} 度 × ¥{tierDetails.electricity.tier1.price})
                              </span>
                              <span className="font-medium">¥{tierDetails.electricity.tier1.amount.toFixed(2)}</span>
                            </div>
                            {tierDetails.electricity.tier2.usage > 0 && (
                              <div className="flex justify-between">
                                <span className="text-gray-600">
                                  第二阶梯 ({tierDetails.electricity.tier2.usage} 度 × ¥{tierDetails.electricity.tier2.price})
                                </span>
                                <span className="font-medium">¥{tierDetails.electricity.tier2.amount.toFixed(2)}</span>
                              </div>
                            )}
                            {tierDetails.electricity.tier3.usage > 0 && (
                              <div className="flex justify-between">
                                <span className="text-gray-600">
                                  第三阶梯 ({tierDetails.electricity.tier3.usage} 度 × ¥{tierDetails.electricity.tier3.price})
                                </span>
                                <span className="font-medium">¥{tierDetails.electricity.tier3.amount.toFixed(2)}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                      {tierDetails.water && (
                        <div className="border border-blue-200 rounded-lg p-3">
                          <p className="text-sm font-medium text-blue-700 mb-2">水费阶梯明细</p>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-600">
                                第一阶梯 ({tierDetails.water.tier1.usage} 吨 × ¥{tierDetails.water.tier1.price})
                              </span>
                              <span className="font-medium">¥{tierDetails.water.tier1.amount.toFixed(2)}</span>
                            </div>
                            {tierDetails.water.tier2.usage > 0 && (
                              <div className="flex justify-between">
                                <span className="text-gray-600">
                                  第二阶梯 ({tierDetails.water.tier2.usage} 吨 × ¥{tierDetails.water.tier2.price})
                                </span>
                                <span className="font-medium">¥{tierDetails.water.tier2.amount.toFixed(2)}</span>
                              </div>
                            )}
                            {tierDetails.water.tier3.usage > 0 && (
                              <div className="flex justify-between">
                                <span className="text-gray-600">
                                  第三阶梯 ({tierDetails.water.tier3.usage} 吨 × ¥{tierDetails.water.tier3.price})
                                </span>
                                <span className="font-medium">¥{tierDetails.water.tier3.amount.toFixed(2)}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="mt-4 pt-4 border-t flex flex-wrap gap-2">
                  {bill.receipt && (
                    <Link to={`/bills/${bill.id}/receipt`}>
                      <Button size="sm" variant="primary">
                        查看收据
                      </Button>
                    </Link>
                  )}
                  {data.isAdmin && bill.status !== 'PAID' && (
                    <Button size="sm" variant="secondary">
                      生成催缴
                    </Button>
                  )}
                  <Button size="sm" variant="ghost">
                    查看详情
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">账单说明</h3>
        <div className="space-y-3 text-sm text-gray-600">
          <p><strong>账单组成：</strong>每月账单包含房屋租金、电费（按阶梯计费）、水费（按阶梯计费）三部分</p>
          <p><strong>阶梯电费：</strong>0-200度 0.6元/度、201-400度 0.8元/度、401度以上 1.0元/度</p>
          <p><strong>阶梯水费：</strong>0-15吨 5元/吨、16-30吨 7元/吨、31吨以上 9元/吨</p>
          <p><strong>支付期限：</strong>每月15日前支付上月账单，逾期后将发送催缴通知</p>
        </div>
      </Card>
    </div>
  );
}
