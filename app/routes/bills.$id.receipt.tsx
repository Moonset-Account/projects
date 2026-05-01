import type { LoaderFunctionArgs, MetaFunction } from '@remix-run/node';
import { useLoaderData, Link } from '@remix-run/react';
import { requireUserId } from '~/utils/session.server';
import { prisma } from '~/utils/db.server';
import { Card, Button, Badge } from '~/components/Layout';

export const meta: MetaFunction = ({ data }) => {
  return [
    { title: `收据 - 物业收费系统` },
  ];
};

export async function loader({ request, params }: LoaderFunctionArgs) {
  const userId = await requireUserId(request);
  const billId = params.id;

  if (!billId) {
    throw new Response('Not Found', { status: 404 });
  }

  const receipt = await prisma.receipt.findUnique({
    where: { billId },
    include: {
      bill: {
        include: {
          property: {
            include: { building: true, resident: true },
          },
          items: true,
        },
      },
    },
  });

  if (!receipt) {
    throw new Response('收据不存在', { status: 404 });
  }

  return { receipt };
}

export default function ReceiptPage() {
  const { receipt } = useLoaderData<typeof loader>();
  const bill = receipt.bill;

  const rentItem = bill.items?.find((item: any) => item.type === 'RENT');
  const elecItem = bill.items?.find((item: any) => item.type === 'ELECTRICITY');
  const waterItem = bill.items?.find((item: any) => item.type === 'WATER');

  let tierDetails = {
    electricity: elecItem?.tierDetails ? JSON.parse(elecItem.tierDetails) : null,
    water: waterItem?.tierDetails ? JSON.parse(waterItem.tierDetails) : null,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/bills">
          <Button variant="secondary" size="sm">
            ← 返回账单列表
          </Button>
        </Link>
        <Button variant="secondary" size="sm">
          打印收据
        </Button>
      </div>

      <Card className="max-w-2xl mx-auto">
        <div className="text-center border-b pb-6">
          <h1 className="text-2xl font-bold text-gray-900">物业收费收据</h1>
          <p className="text-sm text-gray-500 mt-2">PROPERTY BILLING RECEIPT</p>
          
          <div className="mt-6 flex items-center justify-center gap-8">
            <div className="text-left">
              <p className="text-xs text-gray-500">收据编号</p>
              <p className="font-mono font-medium text-gray-900">{receipt.receiptNo}</p>
            </div>
            <div className="text-left">
              <p className="text-xs text-gray-500">开票日期</p>
              <p className="font-medium text-gray-900">
                {new Date(receipt.paidDate).toLocaleDateString('zh-CN')}
              </p>
            </div>
          </div>
        </div>

        <div className="py-6 border-b">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">住户姓名</p>
              <p className="font-medium text-gray-900">{receipt.payer || bill.property?.resident?.name || '-'}</p>
            </div>
            <div>
              <p className="text-gray-500">联系电话</p>
              <p className="font-medium text-gray-900">{bill.property?.resident?.phone || '-'}</p>
            </div>
            <div>
              <p className="text-gray-500">房产地址</p>
              <p className="font-medium text-gray-900">
                {bill.property?.building?.name} {bill.property?.unitNumber}
              </p>
            </div>
            <div>
              <p className="text-gray-500">账单月份</p>
              <p className="font-medium text-gray-900">{bill.billingMonth}</p>
            </div>
          </div>
        </div>

        <div className="py-6 border-b">
          <h3 className="text-sm font-medium text-gray-700 mb-4">收费明细</h3>
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-2 px-3 text-xs font-medium text-gray-500">项目</th>
                <th className="text-center py-2 px-3 text-xs font-medium text-gray-500">数量</th>
                <th className="text-right py-2 px-3 text-xs font-medium text-gray-500">单价</th>
                <th className="text-right py-2 px-3 text-xs font-medium text-gray-500">金额</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rentItem && (
                <tr>
                  <td className="py-3 px-3 text-gray-900">房屋租金</td>
                  <td className="py-3 px-3 text-center text-gray-600">1月</td>
                  <td className="py-3 px-3 text-right text-gray-600">¥{rentItem.unitPrice?.toFixed(2)}</td>
                  <td className="py-3 px-3 text-right font-medium text-gray-900">¥{rentItem.amount.toFixed(2)}</td>
                </tr>
              )}
              {elecItem && (
                <tr>
                  <td className="py-3 px-3 text-gray-900">
                    电费
                    {tierDetails.electricity && (
                      <span className="text-xs text-gray-500 ml-2">
                        (阶梯计费: {tierDetails.electricity.tier1.usage}+{tierDetails.electricity.tier2.usage || 0}+{tierDetails.electricity.tier3.usage || 0}度)
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-center text-gray-600">{elecItem.quantity}度</td>
                  <td className="py-3 px-3 text-right text-gray-600">阶梯价</td>
                  <td className="py-3 px-3 text-right font-medium text-gray-900">¥{elecItem.amount.toFixed(2)}</td>
                </tr>
              )}
              {waterItem && (
                <tr>
                  <td className="py-3 px-3 text-gray-900">
                    水费
                    {tierDetails.water && (
                      <span className="text-xs text-gray-500 ml-2">
                        (阶梯计费: {tierDetails.water.tier1.usage}+{tierDetails.water.tier2.usage || 0}+{tierDetails.water.tier3.usage || 0}吨)
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-center text-gray-600">{waterItem.quantity}吨</td>
                  <td className="py-3 px-3 text-right text-gray-600">阶梯价</td>
                  <td className="py-3 px-3 text-right font-medium text-gray-900">¥{waterItem.amount.toFixed(2)}</td>
                </tr>
              )}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-gray-200">
                <td colSpan={3} className="py-3 px-3 text-right font-medium text-gray-900">
                  合计金额 (大写):
                </td>
                <td className="py-3 px-3 text-right text-lg font-bold text-gray-900">
                  ¥{receipt.amount.toFixed(2)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {(tierDetails.electricity || tierDetails.water) && (
          <div className="py-6 border-b">
            <h3 className="text-sm font-medium text-gray-700 mb-4">阶梯计费明细</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {tierDetails.electricity && (
                <div className="bg-yellow-50 rounded-lg p-4">
                  <p className="text-sm font-medium text-yellow-700 mb-2">电费阶梯明细</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">
                        第一阶梯: {tierDetails.electricity.tier1.usage} 度 × ¥{tierDetails.electricity.tier1.price}
                      </span>
                      <span className="font-medium">¥{tierDetails.electricity.tier1.amount.toFixed(2)}</span>
                    </div>
                    {tierDetails.electricity.tier2.usage > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">
                          第二阶梯: {tierDetails.electricity.tier2.usage} 度 × ¥{tierDetails.electricity.tier2.price}
                        </span>
                        <span className="font-medium">¥{tierDetails.electricity.tier2.amount.toFixed(2)}</span>
                      </div>
                    )}
                    {tierDetails.electricity.tier3.usage > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">
                          第三阶梯: {tierDetails.electricity.tier3.usage} 度 × ¥{tierDetails.electricity.tier3.price}
                        </span>
                        <span className="font-medium">¥{tierDetails.electricity.tier3.amount.toFixed(2)}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
              {tierDetails.water && (
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-sm font-medium text-blue-700 mb-2">水费阶梯明细</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">
                        第一阶梯: {tierDetails.water.tier1.usage} 吨 × ¥{tierDetails.water.tier1.price}
                      </span>
                      <span className="font-medium">¥{tierDetails.water.tier1.amount.toFixed(2)}</span>
                    </div>
                    {tierDetails.water.tier2.usage > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">
                          第二阶梯: {tierDetails.water.tier2.usage} 吨 × ¥{tierDetails.water.tier2.price}
                        </span>
                        <span className="font-medium">¥{tierDetails.water.tier2.amount.toFixed(2)}</span>
                      </div>
                    )}
                    {tierDetails.water.tier3.usage > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">
                          第三阶梯: {tierDetails.water.tier3.usage} 吨 × ¥{tierDetails.water.tier3.price}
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

        <div className="pt-6">
          <div className="grid grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-gray-500">支付方式</p>
              <p className="font-medium text-gray-900">{receipt.paymentMethod || '微信支付'}</p>
            </div>
            <div>
              <p className="text-gray-500">开票人</p>
              <p className="font-medium text-gray-900">系统管理员</p>
            </div>
            <div>
              <p className="text-gray-500">备注</p>
              <p className="font-medium text-gray-900">{receipt.note || '-'}</p>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t text-center">
          <p className="text-xs text-gray-400">本收据由系统自动生成，具有同等法律效力</p>
          <p className="text-xs text-gray-400 mt-1">
            收费单位: 老旧小区物业管理处 | 联系电话: 400-123-4567
          </p>
        </div>
      </Card>
    </div>
  );
}
