import type { LoaderFunctionArgs, MetaFunction } from '@remix-run/node';
import { useLoaderData, Link, Outlet, useNavigation } from '@remix-run/react';
import { requireUserId, getUser } from '~/utils/session.server';
import { prisma } from '~/utils/db.server';
import { PageHeader, Card, StatCard, Badge, Button } from '~/components/Layout';
import { Loading, TableSkeleton } from '~/components/Loading';
import { Empty } from '~/components/Empty';

export const meta: MetaFunction = () => {
  return [
    { title: '首页 - 物业收费系统' },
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

function getRepairStatusBadge(status: string) {
  switch (status) {
    case 'COMPLETED':
      return <Badge variant="success">已完成</Badge>;
    case 'IN_PROGRESS':
      return <Badge variant="info">处理中</Badge>;
    case 'PENDING':
      return <Badge variant="warning">待处理</Badge>;
    case 'CANCELLED':
      return <Badge variant="default">已取消</Badge>;
    default:
      return <Badge>{status}</Badge>;
  }
}

export async function loader({ request }: LoaderFunctionArgs) {
  const userId = await requireUserId(request);
  const user = await getUser(request);

  if (user?.role === 'ADMIN') {
    const [
      totalProperties,
      totalBills,
      pendingBills,
      overdueBills,
      totalAmount,
      pendingRepairs,
      buildings,
      recentBills,
    ] = await Promise.all([
      prisma.property.count(),
      prisma.bill.count(),
      prisma.bill.count({ where: { status: 'PENDING' } }),
      prisma.bill.count({ where: { status: 'OVERDUE' } }),
      prisma.bill.aggregate({
        _sum: { totalAmount: true },
        where: { status: { in: ['PENDING', 'OVERDUE'] } },
      }),
      prisma.repairRequest.count({ where: { status: 'PENDING' } }),
      prisma.building.findMany({
        include: {
          properties: {
            include: {
              bills: {
                where: { status: { in: ['PENDING', 'OVERDUE'] } },
              },
            },
          },
        },
      }),
      prisma.bill.findMany({
        take: 10,
        orderBy: { createdAt: 'desc' },
        include: {
          property: {
            include: { building: true, resident: true },
          },
          items: true,
        },
      }),
    ]);

    return {
      user,
      isAdmin: true,
      stats: {
        totalProperties,
        totalBills,
        pendingBills,
        overdueBills,
        pendingAmount: totalAmount._sum.totalAmount || 0,
        pendingRepairs,
      },
      buildings,
      recentBills,
    };
  } else {
    const resident = await prisma.resident.findUnique({
      where: { userId },
      include: {
        property: {
          include: {
            building: true,
            meters: {
              include: { readings: { orderBy: { readingDate: 'desc' }, take: 5 } },
            },
            bills: {
              orderBy: { billingMonth: 'desc' },
              include: { items: true, receipt: true },
            },
          },
        },
      },
    });

    const myRepairs = await prisma.repairRequest.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });

    return {
      user,
      isAdmin: false,
      resident,
      myRepairs,
    };
  }
}

export default function Index() {
  const data = useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const isLoading = navigation.state === 'loading';

  if (data.isAdmin) {
    return <AdminDashboard data={data} isLoading={isLoading} />;
  }

  return <ResidentDashboard data={data} isLoading={isLoading} />;
}

function AdminDashboard({ data, isLoading }: { data: any; isLoading: boolean }) {
  if (isLoading) {
    return <Loading text="加载中..." />;
  }

  const { stats, buildings, recentBills } = data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="仪表盘"
        subtitle="老旧小区物业收费管理概览"
        actions={
          <Link to="/meters">
            <Button>抄表录入</Button>
          </Link>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard
          title="房产总数"
          value={stats.totalProperties}
          icon={
            <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          }
        />
        <StatCard
          title="待支付"
          value={stats.pendingBills}
          icon={
            <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          title="已逾期"
          value={stats.overdueBills}
          icon={
            <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          }
        />
        <StatCard
          title="待收金额"
          value={`¥${stats.pendingAmount.toFixed(2)}`}
          icon={
            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <StatCard
          title="待维修"
          value={stats.pendingRepairs}
          icon={
            <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          }
        />
        <StatCard
          title="楼栋数"
          value={buildings.length}
          icon={
            <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5" />
            </svg>
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">楼栋欠费情况</h3>
            <Link to="/reminders" className="text-sm text-blue-600 hover:text-blue-700">
              查看全部 →
            </Link>
          </div>
          <div className="space-y-3">
            {buildings.map((building: any) => {
              const pendingCount = building.properties.reduce((acc: number, p: any) => acc + p.bills.length, 0);
              const pendingAmount = building.properties.reduce(
                (acc: number, p: any) => acc + p.bills.reduce((sum: number, b: any) => sum + b.totalAmount, 0),
                0
              );

              return (
                <div key={building.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{building.name}</p>
                    <p className="text-sm text-gray-500">
                      {building.properties.length} 套房产
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">¥{pendingAmount.toFixed(2)}</p>
                    <p className="text-sm text-gray-500">
                      {pendingCount} 笔待缴
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">最近账单</h3>
            <Link to="/bills" className="text-sm text-blue-600 hover:text-blue-700">
              查看全部 →
            </Link>
          </div>
          <div className="overflow-x-auto">
            {recentBills.length === 0 ? (
              <Empty title="暂无账单" description="还没有创建账单" />
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-2 font-medium text-gray-600">房产</th>
                    <th className="text-left py-2 px-2 font-medium text-gray-600">月份</th>
                    <th className="text-right py-2 px-2 font-medium text-gray-600">金额</th>
                    <th className="text-center py-2 px-2 font-medium text-gray-600">状态</th>
                  </tr>
                </thead>
                <tbody>
                  {recentBills.map((bill: any) => (
                    <tr key={bill.id} className="border-b last:border-0 hover:bg-gray-50">
                      <td className="py-3 px-2">
                        <div>
                          <p className="font-medium text-gray-900">
                            {bill.property?.building?.name} {bill.property?.unitNumber}
                          </p>
                          <p className="text-xs text-gray-500">
                            {bill.property?.resident?.name || '未绑定住户'}
                          </p>
                        </div>
                      </td>
                      <td className="py-3 px-2 text-gray-700">{bill.billingMonth}</td>
                      <td className="py-3 px-2 text-right font-medium text-gray-900">
                        ¥{bill.totalAmount.toFixed(2)}
                      </td>
                      <td className="py-3 px-2 text-center">
                        {getStatusBadge(bill.status)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Card>
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">快捷操作</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link
            to="/properties"
            className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors text-center"
          >
            <svg className="w-8 h-8 text-blue-600 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            <p className="text-sm font-medium text-gray-900">房产管理</p>
          </Link>
          <Link
            to="/meters"
            className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors text-center"
          >
            <svg className="w-8 h-8 text-green-600 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            <p className="text-sm font-medium text-gray-900">抄表录入</p>
          </Link>
          <Link
            to="/bills"
            className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors text-center"
          >
            <svg className="w-8 h-8 text-yellow-600 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
            <p className="text-sm font-medium text-gray-900">账单管理</p>
          </Link>
          <Link
            to="/reminders"
            className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors text-center"
          >
            <svg className="w-8 h-8 text-red-600 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <p className="text-sm font-medium text-gray-900">催缴管理</p>
          </Link>
        </div>
      </Card>
    </div>
  );
}

function ResidentDashboard({ data, isLoading }: { data: any; isLoading: boolean }) {
  const { resident, myRepairs } = data;

  if (isLoading) {
    return <Loading text="加载中..." />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="我的账单"
        subtitle="查看您的水电费用和租金账单"
      />

      {resident?.property ? (
        <>
          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">我的房产</h3>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-500">楼栋</p>
                <p className="font-medium text-gray-900">{resident.property.building?.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">单元</p>
                <p className="font-medium text-gray-900">{resident.property.unitNumber}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">面积</p>
                <p className="font-medium text-gray-900">{resident.property.area}㎡</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">月租金</p>
                <p className="font-medium text-gray-900">¥{resident.property.rentAmount.toFixed(2)}</p>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {resident.property.bills && (
              <>
                <StatCard
                  title="待支付"
                  value={resident.property.bills.filter((b: any) => b.status === 'PENDING').length}
                  icon={
                    <svg className="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  }
                />
                <StatCard
                  title="已逾期"
                  value={resident.property.bills.filter((b: any) => b.status === 'OVERDUE').length}
                  icon={
                    <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  }
                />
                <StatCard
                  title="已支付"
                  value={resident.property.bills.filter((b: any) => b.status === 'PAID').length}
                  icon={
                    <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  }
                />
              </>
            )}
          </div>

          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">账单列表</h3>
            </div>
            <div className="overflow-x-auto">
              {!resident.property.bills || resident.property.bills.length === 0 ? (
                <Empty title="暂无账单" description="您还没有账单记录" />
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-3 font-medium text-gray-600">月份</th>
                      <th className="text-right py-3 px-3 font-medium text-gray-600">租金</th>
                      <th className="text-right py-3 px-3 font-medium text-gray-600">电费</th>
                      <th className="text-right py-3 px-3 font-medium text-gray-600">水费</th>
                      <th className="text-right py-3 px-3 font-medium text-gray-600">合计</th>
                      <th className="text-center py-3 px-3 font-medium text-gray-600">状态</th>
                      <th className="text-center py-3 px-3 font-medium text-gray-600">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resident.property.bills.map((bill: any) => {
                      const rentItem = bill.items.find((item: any) => item.type === 'RENT');
                      const elecItem = bill.items.find((item: any) => item.type === 'ELECTRICITY');
                      const waterItem = bill.items.find((item: any) => item.type === 'WATER');

                      return (
                        <tr key={bill.id} className="border-b last:border-0 hover:bg-gray-50">
                          <td className="py-3 px-3 font-medium text-gray-900">{bill.billingMonth}</td>
                          <td className="py-3 px-3 text-right text-gray-700">
                            ¥{(rentItem?.amount || 0).toFixed(2)}
                          </td>
                          <td className="py-3 px-3 text-right text-gray-700">
                            ¥{(elecItem?.amount || 0).toFixed(2)}
                          </td>
                          <td className="py-3 px-3 text-right text-gray-700">
                            ¥{(waterItem?.amount || 0).toFixed(2)}
                          </td>
                          <td className="py-3 px-3 text-right font-medium text-gray-900">
                            ¥{bill.totalAmount.toFixed(2)}
                          </td>
                          <td className="py-3 px-3 text-center">
                            {getStatusBadge(bill.status)}
                          </td>
                          <td className="py-3 px-3 text-center">
                            {bill.receipt && (
                              <Link
                                to={`/bills/${bill.id}/receipt`}
                                className="text-sm text-blue-600 hover:text-blue-700"
                              >
                                查看收据
                              </Link>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">我的报修</h3>
              <Link to="/my-repairs">
                <Button variant="secondary" size="sm">
                  新建报修
                </Button>
              </Link>
            </div>
            {myRepairs.length === 0 ? (
              <Empty title="暂无报修" description="您还没有报修记录" />
            ) : (
              <div className="space-y-3">
                {myRepairs.slice(0, 5).map((repair: any) => (
                  <div key={repair.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{repair.subject}</p>
                      <p className="text-sm text-gray-500 line-clamp-1">{repair.description}</p>
                    </div>
                    <div className="text-right">
                      {getRepairStatusBadge(repair.status)}
                      <p className="text-xs text-gray-500 mt-1">
                        {new Date(repair.createdAt).toLocaleDateString('zh-CN')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      ) : (
        <Card>
          <Empty
            title="未绑定房产"
            description="您的账户还未绑定房产，请联系管理员绑定"
          />
        </Card>
      )}
    </div>
  );
}
