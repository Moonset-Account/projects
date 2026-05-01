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
    { title: '抄表录入 - 物业收费系统' },
  ];
};

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await requireAdmin(request);
  
  const url = new URL(request.url);
  const search = url.searchParams.get('search') || '';
  const buildingId = url.searchParams.get('buildingId') || '';
  const type = url.searchParams.get('type') || '';

  const buildings = await prisma.building.findMany({
    orderBy: { name: 'asc' },
  });

  const meters = await prisma.meter.findMany({
    where: {
      type: type ? (type as any) : undefined,
      property: {
        buildingId: buildingId ? buildingId : undefined,
        OR: search ? [
          { unitNumber: { contains: search, mode: 'insensitive' } },
          { resident: { name: { contains: search, mode: 'insensitive' } } },
        ] : undefined,
      },
    },
    include: {
      property: {
        include: { building: true, resident: true },
      },
      readings: {
        orderBy: { readingDate: 'desc' },
        take: 5,
      },
    },
    orderBy: [
      { property: { building: { name: 'asc' } } },
      { property: { unitNumber: 'asc' } },
      { type: 'asc' },
    ],
  });

  return {
    buildings,
    meters,
    search,
    selectedBuildingId: buildingId,
    selectedType: type,
  };
}

export default function Meters() {
  const data = useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const isLoading = navigation.state === 'loading';

  return (
    <div className="space-y-6">
      <PageHeader
        title="抄表录入"
        subtitle="管理水电表信息，录入每月抄表数据"
      />

      <Card>
        <Form method="get" className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input
              name="search"
              placeholder="搜索房号、住户姓名..."
              defaultValue={data.search}
            />
          </div>
          <div className="w-full sm:w-40">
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
              name="type"
              options={[
                { value: '', label: '全部类型' },
                { value: 'ELECTRICITY', label: '电表' },
                { value: 'WATER', label: '水表' },
              ]}
              defaultValue={data.selectedType}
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
      ) : data.meters.length === 0 ? (
        data.search ? (
          <Card>
            <NoResults searchTerm={data.search} />
          </Card>
        ) : (
          <Card>
            <Empty
              title="暂无水电表数据"
              description="还没有添加任何水电表信息"
            />
          </Card>
        )
      ) : (
        <div className="space-y-4">
          {data.meters.map((meter: any) => (
            <Card key={meter.id}>
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    meter.type === 'ELECTRICITY' ? 'bg-yellow-100' : 'bg-blue-100'
                  }`}>
                    {meter.type === 'ELECTRICITY' ? (
                      <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                    ) : (
                      <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-gray-900">
                        {meter.property?.building?.name} {meter.property?.unitNumber}
                      </h3>
                      <Badge variant={meter.type === 'ELECTRICITY' ? 'warning' : 'info'}>
                        {meter.type === 'ELECTRICITY' ? '电表' : '水表'}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-500">
                      表号: {meter.meterNumber} · {meter.property?.resident?.name || '未绑定住户'}
                    </p>
                    <p className="text-sm text-gray-500">
                      初始读数: {meter.initialReading}
                      {meter.lastReading && (
                        <>
                          {' · '}上次读数: {meter.lastReading}
                          {meter.lastReadDate && (
                            <>
                              {' ('}
                              {new Date(meter.lastReadDate).toLocaleDateString('zh-CN')}
                              {')'}
                            </>
                          )}
                        </>
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="secondary">
                    录入抄表
                  </Button>
                  <Button size="sm" variant="ghost">
                    查看历史
                  </Button>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t">
                <h4 className="text-sm font-medium text-gray-700 mb-3">阶梯定价配置</h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500">第一阶梯</p>
                    <p className="font-medium text-gray-900">
                      {meter.type === 'ELECTRICITY' ? '0-200度' : '0-15吨'}
                    </p>
                    <p className="text-sm text-blue-600 font-medium">
                      ¥{meter.tier1Price}/{meter.type === 'ELECTRICITY' ? '度' : '吨'}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500">第二阶梯</p>
                    <p className="font-medium text-gray-900">
                      {meter.type === 'ELECTRICITY' ? '201-400度' : '16-30吨'}
                    </p>
                    <p className="text-sm text-orange-600 font-medium">
                      ¥{meter.tier2Price}/{meter.type === 'ELECTRICITY' ? '度' : '吨'}
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs text-gray-500">第三阶梯</p>
                    <p className="font-medium text-gray-900">
                      {meter.type === 'ELECTRICITY' ? '401度以上' : '31吨以上'}
                    </p>
                    <p className="text-sm text-red-600 font-medium">
                      ¥{meter.tier3Price}/{meter.type === 'ELECTRICITY' ? '度' : '吨'}
                    </p>
                  </div>
                </div>
              </div>

              {meter.readings && meter.readings.length > 0 && (
                <div className="mt-4 pt-4 border-t">
                  <h4 className="text-sm font-medium text-gray-700 mb-3">最近抄表记录</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="text-left py-2 px-3 text-xs font-medium text-gray-500">日期</th>
                          <th className="text-right py-2 px-3 text-xs font-medium text-gray-500">读数</th>
                          <th className="text-right py-2 px-3 text-xs font-medium text-gray-500">用量</th>
                          <th className="text-left py-2 px-3 text-xs font-medium text-gray-500">抄表员</th>
                        </tr>
                      </thead>
                      <tbody>
                        {meter.readings.map((reading: any, index: number) => {
                          const nextReading = meter.readings[index + 1];
                          const usage = nextReading ? reading.reading - nextReading.reading : null;
                          return (
                            <tr key={reading.id} className="border-t">
                              <td className="py-2 px-3 text-gray-900">
                                {new Date(reading.readingDate).toLocaleDateString('zh-CN')}
                              </td>
                              <td className="py-2 px-3 text-right font-medium text-gray-900">
                                {reading.reading}
                              </td>
                              <td className="py-2 px-3 text-right text-gray-600">
                                {usage !== null ? `${usage} ${meter.type === 'ELECTRICITY' ? '度' : '吨'}` : '-'}
                              </td>
                              <td className="py-2 px-3 text-gray-500">{reading.operator || '-'}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">抄表录入说明</h3>
        <div className="space-y-3 text-sm text-gray-600">
          <div className="flex items-start gap-2">
            <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-medium">1</span>
            <p><strong>录入本期读数</strong>：输入水电表当前显示的整数读数，系统会自动计算与上期读数的差值</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-medium">2</span>
            <p><strong>阶梯计费</strong>：电费按"0-200度0.6元/度、201-400度0.8元/度、401度以上1.0元/度"阶梯计算；水费按"0-15吨5元/吨、16-30吨7元/吨、31吨以上9元/吨"阶梯计算</p>
          </div>
          <div className="flex items-start gap-2">
            <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-medium">3</span>
            <p><strong>账单生成</strong>：抄表录入后，系统会自动生成包含租金、电费（阶梯明细）、水费（阶梯明细）的完整账单</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
