import type { LoaderFunctionArgs, MetaFunction } from '@remix-run/node';
import { useLoaderData, useNavigation, Link } from '@remix-run/react';
import { requireUserId, getUser } from '~/utils/session.server';
import { prisma } from '~/utils/db.server';
import { PageHeader, Card, Badge, Button } from '~/components/Layout';
import { Loading, TableSkeleton } from '~/components/Loading';
import { Empty } from '~/components/Empty';

export const meta: MetaFunction = () => {
  return [
    { title: '我的房产 - 物业收费系统' },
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

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await getUser(request);
  if (!user) throw new Response('未授权', { status: 401 });
  
  const resident = await prisma.resident.findUnique({
    where: { userId: user.id },
    include: {
      properties: {
        include: {
          building: true,
          meters: {
            orderBy: { type: 'asc' },
          },
          bills: {
            orderBy: { billingMonth: 'desc' },
            take: 5,
          },
        },
      },
    },
  });

  return {
    resident,
    isAdmin: user.role === 'ADMIN',
  };
}

export default function MyProperty() {
  const data = useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const isLoading = navigation.state === 'loading';

  const hasProperties = data.resident?.properties && data.resident.properties.length > 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title="我的房产"
        subtitle="查看您绑定的房产信息和水电表详情"
      />

      {isLoading ? (
        <Card>
          <Loading />
        </Card>
      ) : !hasProperties ? (
        <Card>
          <Empty
            title="暂无绑定房产"
            description="您还没有绑定任何房产信息，请联系物业管理员绑定"
          />
        </Card>
      ) : (
        <div className="space-y-6">
          {data.resident!.properties!.map((property: any) => (
            <div key={property.id} className="space-y-4">
              <Card>
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                      {property.building?.name} {property.unitNumber}
                      <Badge variant="info">住户</Badge>
                    </h3>
                    <div className="mt-2 grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">住户姓名</p>
                        <p className="font-medium text-gray-900">{data.resident?.name}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">联系电话</p>
                        <p className="font-medium text-gray-900">{data.resident?.phone}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">房屋面积</p>
                        <p className="font-medium text-gray-900">{property.area} ㎡</p>
                      </div>
                      <div>
                        <p className="text-gray-500">租金标准</p>
                        <p className="font-medium text-gray-900">¥{property.rentAmount?.toFixed(2) || 0}/月</p>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

              <Card>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">水电表信息</h3>
                {property.meters && property.meters.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {property.meters.map((meter: any) => (
                      <div key={meter.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium text-gray-900">
                            {meter.type === 'ELECTRICITY' ? '电表' : '水表'}
                          </h4>
                          <Badge variant={meter.type === 'ELECTRICITY' ? 'info' : 'success'}>
                            {meter.meterNumber}
                          </Badge>
                        </div>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-500">当前读数</span>
                            <span className="font-medium text-gray-900">{meter.currentReading} {meter.unit}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-500">抄表日期</span>
                            <span className="text-gray-900">{meter.lastReadingDate ? new Date(meter.lastReadingDate).toLocaleDateString('zh-CN') : '-'}</span>
                          </div>
                        </div>
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <p className="text-sm font-medium text-gray-700 mb-2">阶梯定价规则</p>
                          <div className="space-y-1 text-xs text-gray-600">
                            <div className="flex items-center gap-2">
                              <span className="bg-gray-100 px-2 py-0.5 rounded">第一阶梯</span>
                              <span>0 - {meter.tier1Limit} {meter.unit}：¥{meter.tier1Price}/{meter.unit}</span>
                            </div>
                            {meter.tier2Limit > 0 && (
                              <div className="flex items-center gap-2">
                                <span className="bg-yellow-50 px-2 py-0.5 rounded">第二阶梯</span>
                                <span>{meter.tier1Limit + 1} - {meter.tier2Limit} {meter.unit}：¥{meter.tier2Price}/{meter.unit}</span>
                              </div>
                            )}
                            {meter.tier3Price > 0 && (
                              <div className="flex items-center gap-2">
                                <span className="bg-red-50 px-2 py-0.5 rounded">第三阶梯</span>
                                <span>{meter.tier2Limit + 1}+ {meter.unit}：¥{meter.tier3Price}/{meter.unit}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Empty title="暂无水电表信息" description="该房产尚未绑定水电表" />
                )}
              </Card>

              <Card>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">最近账单</h3>
                  <Link to="/bills">
                    <Button size="sm" variant="ghost">查看全部</Button>
                  </Link>
                </div>
                {property.bills && property.bills.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="text-left py-2 px-3 font-medium text-gray-600">账单月份</th>
                          <th className="text-right py-2 px-3 font-medium text-gray-600">租金</th>
                          <th className="text-right py-2 px-3 font-medium text-gray-600">电费</th>
                          <th className="text-right py-2 px-3 font-medium text-gray-600">水费</th>
                          <th className="text-right py-2 px-3 font-medium text-gray-600">总计</th>
                          <th className="text-center py-2 px-3 font-medium text-gray-600">状态</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {property.bills.map((bill: any) => (
                          <tr key={bill.id} className="hover:bg-gray-50">
                            <td className="py-2 px-3 text-gray-900">{bill.billingMonth}</td>
                            <td className="py-2 px-3 text-right text-gray-700">¥{bill.rentAmount?.toFixed(2) || 0}</td>
                            <td className="py-2 px-3 text-right text-gray-700">¥{bill.electricityAmount?.toFixed(2) || 0}</td>
                            <td className="py-2 px-3 text-right text-gray-700">¥{bill.waterAmount?.toFixed(2) || 0}</td>
                            <td className="py-2 px-3 text-right font-medium text-gray-900">¥{bill.totalAmount.toFixed(2)}</td>
                            <td className="py-2 px-3 text-center">
                              {getBillStatusBadge(bill.status)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <Empty title="暂无账单记录" description="该房产尚未生成账单" />
                )}
              </Card>
            </div>
          ))}
        </div>
      )}

      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">温馨提示</h3>
        <div className="space-y-3 text-sm text-gray-600">
          <p>• 您的房产信息由物业管理员统一绑定，如需修改请联系物业</p>
          <p>• 水电表采用阶梯定价，具体收费标准请查看水电表详情</p>
          <p>• 每月账单会自动生成，请及时查看并支付</p>
          <p>• 如有疑问或遇到问题，请提交报修申请或联系物业客服</p>
        </div>
      </Card>
    </div>
  );
}
