'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Package,
  User,
  Truck,
  Clock,
  Image as ImageIcon,
  Edit3,
  Plus,
  Trash2,
  CheckCircle,
  FileText,
} from 'lucide-react';
import Loading from '@/components/Loading';
import Error from '@/components/Error';
import { NotFoundError } from '@/components/Error';
import {
  TICKET_STATUS_LABELS,
  TICKET_STATUS_COLORS,
  RETURN_REASON_LABELS,
  QUALITY_RATING_LABELS,
  QUALITY_RATING_COLORS,
  DISPOSITION_TYPE_LABELS,
  DISPOSITION_TYPE_COLORS,
  formatDate,
  formatRelativeDate,
  formatMoney,
  getNextStatus,
  getPreviousStatus,
} from '@/lib/utils';
import { TicketStatus } from '@prisma/client';

interface StatusHistoryEntry {
  id: string;
  status: TicketStatus;
  notes: string | null;
  operator: string | null;
  timestamp: string;
}

interface TicketImage {
  id: string;
  url: string;
  fileName: string;
}

interface Inspection {
  id: string;
  qualityRating: string;
  inspectionNotes: string | null;
  inspectorName: string | null;
  disposition: string;
  dispositionNotes: string | null;
  estimatedValue: number | null;
  costLoss: number | null;
  repairCost: number | null;
  createdAt: string;
}

interface Ticket {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string | null;
  customerPhone: string | null;
  productId: string;
  productName: string;
  productSku: string | null;
  productImageUrl: string | null;
  purchasePrice: number;
  returnReason: string;
  reasonDetails: string | null;
  trackingNumber: string | null;
  logisticsCompany: string | null;
  status: TicketStatus;
  statusHistory: StatusHistoryEntry[];
  images: TicketImage[];
  inspection: Inspection | null;
  createdAt: string;
  updatedAt: string;
}

export default function TicketDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [activeTab, setActiveTab] = useState<'details' | 'timeline' | 'images'>('details');

  const fetchTicket = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/tickets/${params.id}`);
      const data = await response.json();
      
      if (response.status === 404) {
        setNotFound(true);
        return;
      }
      
      if (data.success) {
        setTicket(data.data);
      } else {
        setError(data.error || '获取工单详情失败');
      }
    } catch (err) {
      setError('网络连接失败，请检查网络');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTicket();
  }, [params.id]);

  const handleStatusChange = async (newStatus: TicketStatus) => {
    try {
      const response = await fetch(`/api/tickets/${params.id}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          newStatus,
          operator: '管理员',
        }),
      });
      
      if (response.ok) {
        fetchTicket();
      }
    } catch (err) {
      alert('状态更新失败');
    }
  };

  if (notFound) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          返回工单列表
        </button>
        <NotFoundError resource="工单" onBack={() => router.back()} />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          返回工单列表
        </button>
        <Loading fullPage message="正在加载工单详情..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          返回工单列表
        </button>
        <Error message={error} onRetry={fetchTicket} fullPage />
      </div>
    );
  }

  if (!ticket) {
    return null;
  }

  const nextStatus = getNextStatus(ticket.status);
  const prevStatus = getPreviousStatus(ticket.status);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{ticket.orderNumber}</h1>
            <p className="text-gray-500 mt-1">{ticket.productName}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium ${TICKET_STATUS_COLORS[ticket.status]}`}>
            {TICKET_STATUS_LABELS[ticket.status]}
          </span>
          {(nextStatus || prevStatus) && (
            <div className="flex items-center gap-2">
              {prevStatus && (
                <button
                  onClick={() => handleStatusChange(prevStatus)}
                  className="px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors border border-gray-200"
                >
                  上一状态
                </button>
              )}
              {nextStatus && (
                <button
                  onClick={() => handleStatusChange(nextStatus)}
                  className="px-3 py-1.5 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors flex items-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  推进到 {TICKET_STATUS_LABELS[nextStatus]}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-50 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">商品金额</p>
              <p className="text-lg font-semibold text-gray-900">{formatMoney(ticket.purchasePrice)}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">退货原因</p>
              <p className="text-sm font-semibold text-gray-900">{RETURN_REASON_LABELS[ticket.returnReason as keyof typeof RETURN_REASON_LABELS]}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">创建时间</p>
              <p className="text-sm font-semibold text-gray-900" title={formatDate(ticket.createdAt)}>
                {formatRelativeDate(ticket.createdAt)}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-50 rounded-lg flex items-center justify-center">
              <ImageIcon className="w-5 h-5 text-orange-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">图片数量</p>
              <p className="text-lg font-semibold text-gray-900">{ticket.images.length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="flex items-center border-b border-gray-100">
          <button
            onClick={() => setActiveTab('details')}
            className={`px-6 py-4 text-sm font-medium transition-colors border-b-2 ${
              activeTab === 'details'
                ? 'text-primary-600 border-primary-600'
                : 'text-gray-500 hover:text-gray-700 border-transparent'
            }`}
          >
            基本信息
          </button>
          <button
            onClick={() => setActiveTab('timeline')}
            className={`px-6 py-4 text-sm font-medium transition-colors border-b-2 ${
              activeTab === 'timeline'
                ? 'text-primary-600 border-primary-600'
                : 'text-gray-500 hover:text-gray-700 border-transparent'
            }`}
          >
            状态时间线
            <span className="ml-2 px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs">
              {ticket.statusHistory.length}
            </span>
          </button>
          <button
            onClick={() => setActiveTab('images')}
            className={`px-6 py-4 text-sm font-medium transition-colors border-b-2 ${
              activeTab === 'images'
                ? 'text-primary-600 border-primary-600'
                : 'text-gray-500 hover:text-gray-700 border-transparent'
            }`}
          >
            图片证据
            <span className="ml-2 px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs">
              {ticket.images.length}
            </span>
          </button>
        </div>

        <div className="p-6">
          {activeTab === 'details' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-4 flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-400" />
                    客户信息
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">客户姓名</span>
                      <span className="text-sm font-medium text-gray-900">{ticket.customerName}</span>
                    </div>
                    {ticket.customerEmail && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">联系邮箱</span>
                        <span className="text-sm text-gray-900">{ticket.customerEmail}</span>
                      </div>
                    )}
                    {ticket.customerPhone && (
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">联系电话</span>
                        <span className="text-sm text-gray-900">{ticket.customerPhone}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-4 flex items-center gap-2">
                    <Package className="w-4 h-4 text-gray-400" />
                    商品信息
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                    <div className="flex items-center gap-4">
                      {ticket.productImageUrl && (
                        <img
                          src={ticket.productImageUrl}
                          alt={ticket.productName}
                          className="w-16 h-16 rounded-lg object-cover"
                        />
                      )}
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{ticket.productName}</p>
                        {ticket.productSku && (
                          <p className="text-sm text-gray-500">SKU: {ticket.productSku}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                      <span className="text-sm text-gray-500">商品ID</span>
                      <span className="text-sm text-gray-900">{ticket.productId}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">购买价格</span>
                      <span className="text-sm font-medium text-gray-900">{formatMoney(ticket.purchasePrice)}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-4 flex items-center gap-2">
                    <Edit3 className="w-4 h-4 text-gray-400" />
                    退货原因
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">退货类型</span>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {RETURN_REASON_LABELS[ticket.returnReason as keyof typeof RETURN_REASON_LABELS]}
                      </span>
                    </div>
                    {ticket.reasonDetails && (
                      <div className="pt-2 border-t border-gray-200">
                        <span className="text-sm text-gray-500 block mb-1">详细说明</span>
                        <p className="text-sm text-gray-900">{ticket.reasonDetails}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-4 flex items-center gap-2">
                    <Truck className="w-4 h-4 text-gray-400" />
                    物流信息
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                    {ticket.trackingNumber ? (
                      <>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-500">物流单号</span>
                          <span className="text-sm font-medium text-gray-900 font-mono">{ticket.trackingNumber}</span>
                        </div>
                        {ticket.logisticsCompany && (
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-500">物流公司</span>
                            <span className="text-sm text-gray-900">{ticket.logisticsCompany}</span>
                          </div>
                        )}
                      </>
                    ) : (
                      <p className="text-sm text-gray-400 text-center py-2">暂无物流信息</p>
                    )}
                  </div>
                </div>

                {ticket.inspection && (
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 mb-4 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-gray-400" />
                      质检记录
                    </h3>
                    <div className="bg-green-50 rounded-lg p-4 border border-green-100 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">质检评级</span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${QUALITY_RATING_COLORS[ticket.inspection.qualityRating as keyof typeof QUALITY_RATING_COLORS]}`}>
                          {QUALITY_RATING_LABELS[ticket.inspection.qualityRating as keyof typeof QUALITY_RATING_LABELS]}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">处置建议</span>
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${DISPOSITION_TYPE_COLORS[ticket.inspection.disposition as keyof typeof DISPOSITION_TYPE_COLORS]}`}>
                          {DISPOSITION_TYPE_LABELS[ticket.inspection.disposition as keyof typeof DISPOSITION_TYPE_LABELS]}
                        </span>
                      </div>
                      {ticket.inspection.costLoss != null && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-500">成本损失</span>
                          <span className="text-sm font-medium text-red-600">{formatMoney(ticket.inspection.costLoss)}</span>
                        </div>
                      )}
                      <button
                        onClick={() => router.push(`/inspections/${ticket.inspection!.id}`)}
                        className="w-full mt-2 text-sm text-primary-600 hover:text-primary-700 font-medium"
                      >
                        查看完整质检报告 →
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'timeline' && (
            <div className="space-y-4">
              {ticket.statusHistory.length === 0 ? (
                <p className="text-center text-gray-400 py-8">暂无状态记录</p>
              ) : (
                <div className="relative">
                  {ticket.statusHistory.map((entry, index) => (
                    <div
                      key={entry.id}
                      className={`relative pl-10 pb-8 ${
                        index === ticket.statusHistory.length - 1 ? '' : 'timeline-item'
                      }`}
                    >
                      <div className={`absolute left-0 top-0 w-6 h-6 rounded-full flex items-center justify-center ${
                        index === ticket.statusHistory.length - 1
                          ? 'bg-primary-600'
                          : 'bg-gray-200'
                      }`}>
                        <CheckCircle className={`w-3.5 h-3.5 ${
                          index === ticket.statusHistory.length - 1
                            ? 'text-white'
                            : 'text-gray-400'
                        }`} />
                      </div>
                      <div className="bg-gray-50 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            TICKET_STATUS_COLORS[entry.status]
                          }`}>
                            {TICKET_STATUS_LABELS[entry.status]}
                          </span>
                          <span className="text-xs text-gray-400" title={formatDate(entry.timestamp)}>
                            {formatRelativeDate(entry.timestamp)}
                          </span>
                        </div>
                        {entry.notes && (
                          <p className="text-sm text-gray-600 mb-2">{entry.notes}</p>
                        )}
                        {entry.operator && (
                          <p className="text-xs text-gray-400">操作人：{entry.operator}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'images' && (
            <div className="space-y-6">
              {ticket.images.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ImageIcon className="w-8 h-8 text-gray-300" />
                  </div>
                  <p className="text-gray-500">暂无图片证据</p>
                  <button className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors text-sm">
                    <Plus className="w-4 h-4" />
                    上传图片
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                  {ticket.images.map((image) => (
                    <div
                      key={image.id}
                      className="relative group rounded-lg overflow-hidden border border-gray-200 aspect-square"
                    >
                      <img
                        src={image.url}
                        alt={image.fileName}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <button className="p-2 bg-white rounded-lg hover:bg-gray-100 transition-colors">
                          <Edit3 className="w-4 h-4 text-gray-600" />
                        </button>
                        <button className="p-2 bg-white rounded-lg hover:bg-red-50 transition-colors">
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </div>
                  ))}
                  <button className="relative border-2 border-dashed border-gray-200 rounded-lg aspect-square flex flex-col items-center justify-center hover:border-primary-400 hover:bg-primary-50 transition-colors">
                    <Plus className="w-8 h-8 text-gray-400" />
                    <span className="text-sm text-gray-500 mt-2">添加图片</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
