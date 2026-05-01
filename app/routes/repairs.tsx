import { useState } from 'react';
import type { LoaderFunctionArgs, MetaFunction, ActionFunctionArgs } from '@remix-run/node';
import { useLoaderData, useNavigation, Link, Form } from '@remix-run/react';
import { requireAdmin, requireUserId, getUser } from '~/utils/session.server';
import { prisma } from '~/utils/db.server';
import { PageHeader, Card, Badge, Button, Input, Select } from '~/components/Layout';
import { Loading, TableSkeleton } from '~/components/Loading';
import { Empty, NoResults } from '~/components/Empty';
import { Alert } from '~/components/Error';

export const meta: MetaFunction = () => {
  return [
    { title: '报修管理 - 物业收费系统' },
  ];
};

function getRepairStatusBadge(status: string) {
  switch (status) {
    case 'PENDING':
      return <Badge variant="warning">待处理</Badge>;
    case 'IN_PROGRESS':
      return <Badge variant="info">处理中</Badge>;
    case 'COMPLETED':
      return <Badge variant="success">已完成</Badge>;
    case 'CANCELLED':
      return <Badge variant="default">已取消</Badge>;
    default:
      return <Badge>{status}</Badge>;
  }
}

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await getUser(request);
  if (!user) throw new Response('未授权', { status: 401 });
  
  const url = new URL(request.url);
  const search = url.searchParams.get('search') || '';
  const buildingId = url.searchParams.get('buildingId') || '';
  const status = url.searchParams.get('status') || '';

  const buildings = await prisma.building.findMany({
    orderBy: { name: 'asc' },
  });

  let whereClause: any = {};

  if (user.role === 'RESIDENT') {
    const resident = await prisma.resident.findUnique({
      where: { userId: user.id },
    });
    if (resident) {
      whereClause.residentId = resident.id;
    } else {
      return {
        isAdmin: false,
        buildings,
        repairs: [],
        stats: { total: 0, pending: 0, inProgress: 0, completed: 0 },
        search,
        selectedBuildingId: buildingId,
        selectedStatus: status,
      };
    }
  }

  if (buildingId) {
    whereClause.property = { buildingId };
  }
  if (status) {
    whereClause.status = status;
  }
  if (search) {
    whereClause.OR = [
      { property: { unitNumber: { contains: search, mode: 'insensitive' } } },
      { title: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  const repairs = await prisma.repairRequest.findMany({
    where: whereClause,
    include: {
      resident: true,
      property: {
        include: { building: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const stats = {
    total: repairs.length,
    pending: repairs.filter(r => r.status === 'PENDING').length,
    inProgress: repairs.filter(r => r.status === 'IN_PROGRESS').length,
    completed: repairs.filter(r => r.status === 'COMPLETED').length,
  };

  return {
    isAdmin: user.role === 'ADMIN',
    buildings,
    repairs,
    stats,
    search,
    selectedBuildingId: buildingId,
    selectedStatus: status,
  };
}

export default function Repairs() {
  const data = useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const isLoading = navigation.state === 'loading';

  return (
    <div className="space-y-6">
      <PageHeader
        title={data.isAdmin ? '报修管理' : '我的报修'}
        subtitle={data.isAdmin ? '管理所有报修申请，跟踪处理进度' : '查看和管理我的报修申请'}
        actions={
          !data.isAdmin ? (
            <Button>
              申请报修
            </Button>
          ) : null
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <p className="text-sm text-gray-500">报修总数</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{data.stats.total}</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">待处理</p>
          <p className="text-2xl font-bold text-yellow-600 mt-1">{data.stats.pending}</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">处理中</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">{data.stats.inProgress}</p>
        </Card>
        <Card>
          <p className="text-sm text-gray-500">已完成</p>
          <p className="text-2xl font-bold text-green-600 mt-1">{data.stats.completed}</p>
        </Card>
      </div>

      {data.isAdmin ? (
        <Card>
          <Form method="get" className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <Input
                name="search"
                placeholder="搜索房号、报修标题..."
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
                  { value: 'PENDING', label: '待处理' },
                  { value: 'IN_PROGRESS', label: '处理中' },
                  { value: 'COMPLETED', label: '已完成' },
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
      ) : null}

      {isLoading ? (
        <TableSkeleton columns={5} rows={5} />
      ) : data.repairs.length === 0 ? (
        data.search ? (
          <Card>
            <NoResults searchTerm={data.search} />
          </Card>
        ) : (
          <Card>
            <Empty
              title={data.isAdmin ? '暂无报修申请' : '暂无我的报修记录'}
              description={data.isAdmin ? '所有报修申请都已处理完成' : '您可以点击"申请报修"按钮提交新的报修申请'}
            />
          </Card>
        )
      ) : (
        <div className="space-y-4">
          <div className="hidden md:block">
            <Card padding={false}>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="text-left py-3 px-4 font-medium text-gray-600">房产信息</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-600">报修标题</th>
                      <th className="text-center py-3 px-4 font-medium text-gray-600">状态</th>
                      <th className="text-left py-3 px-4 font-medium text-gray-600">申请时间</th>
                      <th className="text-center py-3 px-4 font-medium text-gray-600">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {data.repairs.map((repair: any) => (
                      <tr key={repair.id} className="hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div>
                            <p className="font-medium text-gray-900">
                              {repair.property?.building?.name} {repair.property?.unitNumber}
                            </p>
                            {data.isAdmin && (
                              <p className="text-sm text-gray-500">
                                {repair.resident?.name || '未知住户'}
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <p className="font-medium text-gray-900">{repair.title}</p>
                          <p className="text-sm text-gray-500 truncate max-w-xs">
                            {repair.description}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-center">
                          {getRepairStatusBadge(repair.status)}
                        </td>
                        <td className="py-3 px-4 text-gray-700">
                          {new Date(repair.createdAt).toLocaleString('zh-CN')}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <Button size="sm" variant="ghost">
                            查看详情
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-4 py-3 bg-gray-50 border-t">
                <p className="text-sm text-gray-500">共 {data.repairs.length} 条记录</p>
              </div>
            </Card>
          </div>

          <div className="md:hidden space-y-3">
            {data.repairs.map((repair: any) => (
              <Card key={repair.id}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-medium text-gray-900">
                        {repair.property?.building?.name} {repair.property?.unitNumber}
                      </span>
                      {getRepairStatusBadge(repair.status)}
                    </div>
                    <p className="font-medium text-gray-900">{repair.title}</p>
                    <p className="text-sm text-gray-500 mt-1">{repair.description}</p>
                    <p className="text-xs text-gray-400 mt-2">
                      {new Date(repair.createdAt).toLocaleString('zh-CN')}
                    </p>
                  </div>
                  <Button size="sm" variant="ghost">
                    详情
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">报修流程说明</h3>
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-blue-600 font-bold">1</span>
            </div>
            <div>
              <p className="font-medium text-gray-900">提交报修申请</p>
              <p className="text-sm text-gray-500">住户通过系统提交报修申请，描述问题和紧急程度</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-yellow-600 font-bold">2</span>
            </div>
            <div>
              <p className="font-medium text-gray-900">物业受理派单</p>
              <p className="text-sm text-gray-500">管理员查看报修申请，安排维修人员上门处理</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-blue-600 font-bold">3</span>
            </div>
            <div>
              <p className="font-medium text-gray-900">维修处理</p>
              <p className="text-sm text-gray-500">维修人员上门维修，更新处理状态和备注</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-green-600 font-bold">4</span>
            </div>
            <div>
              <p className="font-medium text-gray-900">验收完成</p>
              <p className="text-sm text-gray-500">住户验收后，管理员标记报修为已完成</p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
