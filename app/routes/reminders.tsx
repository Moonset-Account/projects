import { useState } from 'react';
import type { LoaderFunctionArgs, MetaFunction, ActionFunctionArgs } from '@remix-run/node';
import { useLoaderData, useNavigation, Link, Form } from '@remix-run/react';
import { requireAdmin } from '~/utils/session.server';
import { prisma } from '~/utils/db.server';
import { PageHeader, Card, Badge, Button, Input, Select } from '~/components/Layout';
import { Loading, TableSkeleton } from '~/components/Loading';
import { Empty, NoResults } from '~/components/Empty';

export const meta: MetaFunction = () => {
  return [
    { title: '催缴管理 - 物业收费系统' },
  ];
};

function getBillStatusBadge(status: string) {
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

function getReminderStatusBadge(status: string) {
  switch (status) {
    case 'DELIVERED':
      return <Badge variant="success">已送达</Badge>;
    case 'SENT':
      return <Badge variant="info">已发送</Badge>;
    case 'PENDING':
      return <Badge variant="warning">待发送</Badge>;
    case 'RESPONDED':
      return <Badge variant="success">已响应</Badge>;
    default:
      return <Badge>{status}</Badge>;
  }
}

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await requireAdmin(request);
  
  const url = new URL(request.url);
  const search = url.searchParams.get('search') || '';
  const buildingId = url.searchParams.get('buildingId') || '';
  const status = url.searchParams.get('status') || '';

  const buildings = await prisma.building.findMany({
    orderBy: { name: 'asc' },
  });

  let whereClause: any = {
    status: { in: ['PENDING', 'OVERDUE'] },
  };

  if (buildingId) {
    whereClause.property = { buildingId };
  }
  if (status) {
    whereClause.status = status;
  }
  if (search) {
    whereClause.OR = [
      { property: { unitNumber: { contains: search, mode: 'insensitive' } } },
      { property: { resident: { name: { contains: search, mode: 'insensitive' } } } },
      { property: { resident: { phone: { contains: search, mode: 'insensitive' } } } },
    ];
  }

  const overdueBills = await prisma.bill.findMany({
    where: whereClause,
    include: {
      property: {
        include: { building: true, resident: true },
      },
      reminders: {
        orderBy: { reminderDate: 'desc' },
        take: 1,
      },
    },
    orderBy: [
      { totalAmount: 'desc' },
      { dueDate: 'asc' },
    ],
  });

  const buildingsWithArrears = await prisma.building.findMany({
    include: {
      properties: {
        include: {
          bills: {
            where: { status: { in: ['PENDING', 'OVERDUE'] } },
          },
        },
      },
    },
    orderBy: { name: 'asc' },
  });

  const buildingStats = buildingsWithArrears.map(building => {
    const totalAmount = building.properties.reduce((sum, p) => 
      sum + p.bills.reduce((s, b) => s + b.totalAmount, 0), 0);
    const billCount = building.properties.reduce((sum, p) => sum + p.bills.length, 0);
    return {
      ...building,
      totalAmount,
      billCount,
    };
  }).filter(b => b.billCount > 0).sort((a, b) => b.totalAmount - a.totalAmount);

  const stats = {
    total: overdueBills.length,
    pending: overdueBills.filter(b => b.status === 'PENDING').length,
    overdue: overdueBills.filter(b => b.status === 'OVERDUE').length,
    totalAmount: overdueBills.reduce((sum, b) => sum + b.totalAmount, 0),
  };

  return {
    buildings,
    overdueBills,
    buildingStats,
    stats,
    search,
    selectedBuildingId: buildingId,
    selectedStatus: status,
  };
}

export default function Reminders() {
  const data = useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const isLoading = navigation.state === 'loading';

  return (
    <div className="space-y-6">
      <PageHeader
        title="催缴管理"
        subtitle="查看欠费名单，进行一键催缴和状态跟踪"
        actions={
          <Button>
            一键催缴所有
          </Button>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <p className="text-sm text-gray-500">欠费笔数</p>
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
          <p className="text-sm text-gray-500">欠费总额</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">¥{data.stats.totalAmount.toFixed(2)}</p>
        </Card>
      </div>

      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">楼栋欠费排行</h3>
        {data.buildingStats.length === 0 ? (
          <Empty title="暂无欠费数据" description="所有楼栋都已结清费用" />
        ) : (
          <div className="space-y-3">
            {data.buildingStats.map((building: any, index: number) => (
              <div key={building.id} className="flex items-center gap-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  index === 0 ? 'bg-yellow-100 text-yellow-700' :
                  index === 1 ? 'bg-gray-200 text-gray-700' :
                  index === 2 ? 'bg-orange-100 text-orange-700' :
                  'bg-gray-100 text-gray-600'
                }`}>
                  {index + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-gray-900">{building.name}</span>
                    <span className="font-bold text-red-600">¥{building.totalAmount.toFixed(2)}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-red-500 h-2 rounded-full transition-all"
                      style={{ 
                        width: `${Math.min((building.totalAmount / data.buildingStats[0].totalAmount) * 100, 100)}%` 
                      }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {building.billCount} 笔欠费 · {building.properties.length} 套房产
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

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
                { value: 'OVERDUE', label: '已逾期' },
                { value: 'PENDING', label: '待支付' },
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

      {isLoading ? (
        <TableSkeleton columns={6} rows={5} />
      ) : data.overdueBills.length === 0 ? (
        data.search ? (
          <Card>
            <NoResults searchTerm={data.search} />
          </Card>
        ) : (
          <Card>
            <Empty
              title="暂无欠费数据"
              description="所有账单都已结清"
            />
          </Card>
        )
      ) : (
        <Card padding={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">房产信息</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">账单月份</th>
                  <th className="text-right py-3 px-4 font-medium text-gray-600">欠费金额</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-600">账单状态</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-600">催缴状态</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-600">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.overdueBills.map((bill: any) => (
                  <tr key={bill.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-gray-900">
                          {bill.property?.building?.name} {bill.property?.unitNumber}
                        </p>
                        <p className="text-sm text-gray-500">
                          {bill.property?.resident?.name || '未绑定住户'}
                          {bill.property?.resident?.phone && ` · ${bill.property.resident.phone}`}
                        </p>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-gray-700">{bill.billingMonth}</td>
                    <td className="py-3 px-4 text-right">
                      <p className="font-bold text-red-600">¥{bill.totalAmount.toFixed(2)}</p>
                      <p className="text-xs text-gray-500">
                        截止: {new Date(bill.dueDate).toLocaleDateString('zh-CN')}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {getBillStatusBadge(bill.status)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      {bill.reminders && bill.reminders.length > 0 ? (
                        getReminderStatusBadge(bill.reminders[0].status)
                      ) : (
                        <Badge variant="default">未催缴</Badge>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Button size="sm" variant="primary">
                          催缴
                        </Button>
                        <Button size="sm" variant="ghost">
                          详情
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 bg-gray-50 border-t">
            <p className="text-sm text-gray-500">共 {data.overdueBills.length} 条记录</p>
          </div>
        </Card>
      )}

      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">催缴说明</h3>
        <div className="space-y-3 text-sm text-gray-600">
          <div className="flex items-start gap-2">
            <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-medium">1</span>
            <p><strong>催缴方式：</strong>支持短信催缴、电话催缴、上门催缴三种方式，系统会记录每次催缴的时间和状态</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-medium">2</span>
            <p><strong>一键催缴：</strong>可以选择多个欠费用户进行批量催缴，提高工作效率，适合老旧小区大量欠费情况</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-medium">3</span>
            <p><strong>催缴状态：</strong>待发送 → 已发送 → 已送达 → 已响应，全流程跟踪，便于管理员掌握催缴进度</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
