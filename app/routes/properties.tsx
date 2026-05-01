import { useState } from 'react';
import type { LoaderFunctionArgs, MetaFunction, ActionFunctionArgs } from '@remix-run/node';
import { useLoaderData, useNavigation, Link, Form } from '@remix-run/react';
import { requireAdmin, getUser } from '~/utils/session.server';
import { prisma } from '~/utils/db.server';
import { PageHeader, Card, Badge, Button, Input, Select } from '~/components/Layout';
import { Loading, TableSkeleton } from '~/components/Loading';
import { Empty, NoResults } from '~/components/Empty';
import { Alert } from '~/components/Error';

export const meta: MetaFunction = () => {
  return [
    { title: '房产管理 - 物业收费系统' },
  ];
};

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await requireAdmin(request);
  
  const url = new URL(request.url);
  const search = url.searchParams.get('search') || '';
  const buildingId = url.searchParams.get('buildingId') || '';

  const buildings = await prisma.building.findMany({
    orderBy: { name: 'asc' },
  });

  const properties = await prisma.property.findMany({
    where: {
      buildingId: buildingId ? buildingId : undefined,
      OR: search ? [
        { unitNumber: { contains: search, mode: 'insensitive' } },
        { resident: { name: { contains: search, mode: 'insensitive' } } },
        { resident: { phone: { contains: search, mode: 'insensitive' } } },
      ] : undefined,
    },
    include: {
      building: true,
      resident: true,
      meters: true,
      _count: {
        select: { bills: true },
      },
    },
    orderBy: [
      { building: { name: 'asc' } },
      { unitNumber: 'asc' },
    ],
  });

  return {
    buildings,
    properties,
    search,
    selectedBuildingId: buildingId,
  };
}

export default function Properties() {
  const data = useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const isLoading = navigation.state === 'loading';

  return (
    <div className="space-y-6">
      <PageHeader
        title="房产管理"
        subtitle="管理住户档案、房产信息绑定"
      />

      <Card>
        <Form method="get" className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input
              name="search"
              placeholder="搜索房号、住户姓名、电话..."
              defaultValue={data.search}
            />
          </div>
          <div className="w-full sm:w-48">
            <Select
              name="buildingId"
              options={[
                { value: '', label: '全部楼栋' },
                ...data.buildings.map(b => ({ value: b.id, label: b.name })),
              ]}
              defaultValue={data.selectedBuildingId}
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
        <TableSkeleton columns={5} rows={5} />
      ) : data.properties.length === 0 ? (
        data.search ? (
          <Card>
            <NoResults searchTerm={data.search} />
          </Card>
        ) : (
          <Card>
            <Empty
              title="暂无房产数据"
              description="还没有添加任何房产信息"
            />
          </Card>
        )
      ) : (
        <Card padding={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">楼栋</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">房号</th>
                  <th className="text-left py-3 px-4 font-medium text-gray-600">住户信息</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-600">水电表</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-600">账单数</th>
                  <th className="text-center py-3 px-4 font-medium text-gray-600">状态</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {data.properties.map((property: any) => (
                  <tr key={property.id} className="hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <span className="font-medium text-gray-900">{property.building?.name}</span>
                    </td>
                    <td className="py-3 px-4">
                      <div>
                        <span className="font-medium text-gray-900">{property.unitNumber}</span>
                        {property.area && (
                          <span className="text-xs text-gray-500 ml-2">{property.area}㎡</span>
                        )}
                      </div>
                      {property.rentAmount > 0 && (
                        <p className="text-xs text-gray-500">月租金: ¥{property.rentAmount}</p>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {property.resident ? (
                        <div>
                          <p className="font-medium text-gray-900">
                            {property.resident.name}
                            {property.resident.isOwner && (
                              <Badge variant="success" className="ml-2">业主</Badge>
                            )}
                          </p>
                          <p className="text-sm text-gray-500">{property.resident.phone}</p>
                          {property.resident.moveInDate && (
                            <p className="text-xs text-gray-400">
                              入住: {new Date(property.resident.moveInDate).toLocaleDateString('zh-CN')}
                            </p>
                          )}
                        </div>
                      ) : (
                        <Badge variant="warning">未绑定住户</Badge>
                      )}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex justify-center gap-2">
                        {property.meters.map((meter: any) => (
                          <Badge key={meter.id} variant="default">
                            {meter.type === 'ELECTRICITY' ? '电' : '水'}: {meter.meterNumber}
                          </Badge>
                        ))}
                        {property.meters.length === 0 && (
                          <span className="text-gray-400">-</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="font-medium text-gray-900">{property._count.bills}</span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      {property.resident ? (
                        <Badge variant="success">已入住</Badge>
                      ) : (
                        <Badge variant="warning">空置</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 bg-gray-50 border-t">
            <p className="text-sm text-gray-500">共 {data.properties.length} 条记录</p>
          </div>
        </Card>
      )}

      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">使用说明</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">1. 房产绑定</h4>
            <p className="text-sm text-gray-600">每个房产可以绑定一个住户。住户可以是业主或租户。</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">2. 水电表配置</h4>
            <p className="text-sm text-gray-600">每个房产需要配置电表和水表，支持阶梯定价。</p>
          </div>
          <div className="p-4 bg-yellow-50 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">3. 账单生成</h4>
            <p className="text-sm text-gray-600">每月抄表后，系统自动计算阶梯费用并生成账单。</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
