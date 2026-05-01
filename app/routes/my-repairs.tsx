import { useState } from 'react';
import type { LoaderFunctionArgs, MetaFunction } from '@remix-run/node';
import { useLoaderData, useNavigation, Link, Form } from '@remix-run/react';
import { getUser } from '~/utils/session.server';
import { prisma } from '~/utils/db.server';
import { PageHeader, Card, Badge, Button, Input, Select } from '~/components/Layout';
import { Loading, TableSkeleton } from '~/components/Loading';
import { Empty, NoResults } from '~/components/Empty';

export const meta: MetaFunction = () => {
  return [
    { title: '我的报修 - 物业收费系统' },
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
  const status = url.searchParams.get('status') || '';

  const resident = await prisma.resident.findUnique({
    where: { userId: user.id },
  });

  if (!resident) {
    return {
      repairs: [],
      stats: { total: 0, pending: 0, inProgress: 0, completed: 0 },
      status,
    };
  }

  let whereClause: any = { residentId: resident.id };

  if (status) {
    whereClause.status = status;
  }

  const repairs = await prisma.repairRequest.findMany({
    where: whereClause,
    include: {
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
    repairs,
    stats,
    status,
  };
}

export default function MyRepairs() {
  const data = useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const isLoading = navigation.state === 'loading';

  return (
    <div className="space-y-6">
      <PageHeader
        title="我的报修"
        subtitle="查看和管理我的报修申请"
        actions={
          <Button>
            申请报修
          </Button>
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

      <Card>
        <Form method="get" className="flex flex-col sm:flex-row gap-3">
          <div className="w-full sm:w-40">
            <Select
              name="status"
              options={[
                { value: '', label: '全部状态' },
                { value: 'PENDING', label: '待处理' },
                { value: 'IN_PROGRESS', label: '处理中' },
                { value: 'COMPLETED', label: '已完成' },
              ]}
              defaultValue={data.status}
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit">筛选</Button>
            <Link to=".">
              <Button type="button" variant="secondary">重置</Button>
            </Link>
          </div>
        </Form>
      </Card>

      {isLoading ? (
        <TableSkeleton columns={5} rows={5} />
      ) : data.repairs.length === 0 ? (
        data.status ? (
          <Card>
            <Empty
              title="暂无符合条件的报修记录"
              description="请尝试选择其他状态筛选条件"
            />
          </Card>
        ) : (
          <Card>
            <Empty
              title="暂无我的报修记录"
              description="您可以点击'申请报修'按钮提交新的报修申请"
            />
          </Card>
        )
      ) : (
        <div className="space-y-4">
          {data.repairs.map((repair: any) => (
            <Card key={repair.id}>
              <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <h4 className="font-medium text-gray-900">{repair.title}</h4>
                    {getRepairStatusBadge(repair.status)}
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{repair.description}</p>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                    <span>房产：{repair.property?.building?.name} {repair.property?.unitNumber}</span>
                    <span>申请时间：{new Date(repair.createdAt).toLocaleString('zh-CN')}</span>
                  </div>
                  {repair.notes && (
                    <div className="mt-2 pt-2 border-t border-gray-100">
                      <p className="text-sm text-gray-600">
                        <span className="font-medium">物业备注：</span>
                        {repair.notes}
                      </p>
                    </div>
                  )}
                </div>
                <Button size="sm" variant="ghost">
                  查看详情
                </Button>
              </div>
            </Card>
          ))}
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
              <p className="text-sm text-gray-500">描述问题详情和紧急程度，提交报修申请</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-yellow-600 font-bold">2</span>
            </div>
            <div>
              <p className="font-medium text-gray-900">物业受理派单</p>
              <p className="text-sm text-gray-500">管理员查看申请，安排维修人员处理</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-blue-600 font-bold">3</span>
            </div>
            <div>
              <p className="font-medium text-gray-900">维修处理</p>
              <p className="text-sm text-gray-500">维修人员上门维修，更新处理状态</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-green-600 font-bold">4</span>
            </div>
            <div>
              <p className="font-medium text-gray-900">验收完成</p>
              <p className="text-sm text-gray-500">验收维修结果，物业标记报修为已完成</p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
