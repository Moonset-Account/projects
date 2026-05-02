'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Package,
  User,
  CheckCircle,
  AlertTriangle,
  TrendingDown,
  Tag,
  Edit3,
  FileText,
  Image as ImageIcon,
  Plus,
  Trash2,
} from 'lucide-react';
import Loading from '@/components/Loading';
import Error from '@/components/Error';
import { NotFoundError } from '@/components/Error';
import {
  QUALITY_RATING_LABELS,
  QUALITY_RATING_COLORS,
  DISPOSITION_TYPE_LABELS,
  DISPOSITION_TYPE_COLORS,
  TICKET_STATUS_LABELS,
  TICKET_STATUS_COLORS,
  formatDate,
  formatRelativeDate,
  formatMoney,
} from '@/lib/utils';

interface Inspection {
  id: string;
  ticketId: string;
  qualityRating: string;
  inspectionNotes: string | null;
  inspectorName: string | null;
  disposition: string;
  dispositionNotes: string | null;
  estimatedValue: number | null;
  costLoss: number | null;
  repairCost: number | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  ticket: {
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
    status: string;
    images: Array<{
      id: string;
      url: string;
      fileName: string;
      annotation?: {
        markings: Array<{
          id: string;
          defectType: string;
          x: number;
          y: number;
          width: number;
          height: number;
          notes: string | null;
          severity: number | null;
        }>;
        overallNotes: string | null;
      };
    }>;
  };
}

export default function InspectionDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [selectedImage, setSelectedImage] = useState<number>(0);

  const fetchInspection = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await fetch(`/api/inspections/${params.id}`);
      const data = await response.json();
      
      if (response.status === 404) {
        setNotFound(true);
        return;
      }
      
      if (data.success) {
        setInspection(data.data);
      } else {
        setError(data.error || '获取质检记录失败');
      }
    } catch (err) {
      setError('网络连接失败，请检查网络');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInspection();
  }, [params.id]);

  if (notFound) {
    return (
      <div className="space-y-6">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          返回质检列表
        </button>
        <NotFoundError resource="质检记录" onBack={() => router.back()} />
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
          返回质检列表
        </button>
        <Loading fullPage message="正在加载质检记录详情..." />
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
          返回质检列表
        </button>
        <Error message={error} onRetry={fetchInspection} fullPage />
      </div>
    );
  }

  if (!inspection) {
    return null;
  }

  const currentImage = inspection.ticket.images[selectedImage];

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
            <h1 className="text-2xl font-bold text-gray-900">质检报告</h1>
            <p className="text-gray-500 mt-1">工单: {inspection.ticket.orderNumber}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium ${
            QUALITY_RATING_COLORS[inspection.qualityRating as keyof typeof QUALITY_RATING_COLORS]
          }`}>
            {QUALITY_RATING_LABELS[inspection.qualityRating as keyof typeof QUALITY_RATING_LABELS]}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">质检评级</p>
              <p className="text-lg font-semibold text-gray-900">
                {QUALITY_RATING_LABELS[inspection.qualityRating as keyof typeof QUALITY_RATING_LABELS]}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <Tag className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">处置建议</p>
              <p className="text-lg font-semibold text-gray-900">
                {DISPOSITION_TYPE_LABELS[inspection.disposition as keyof typeof DISPOSITION_TYPE_LABELS]}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">成本损失</p>
              <p className="text-lg font-semibold text-red-600">
                {formatMoney(inspection.costLoss)}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center">
              <Package className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">预估剩余价值</p>
              <p className="text-lg font-semibold text-emerald-600">
                {formatMoney(inspection.estimatedValue)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-4 border-b border-gray-100">
              <h3 className="text-sm font-medium text-gray-900 flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-gray-400" />
                商品图片与缺陷标注
              </h3>
            </div>
            <div className="p-4">
              {inspection.ticket.images.length > 0 ? (
                <div className="space-y-4">
                  <div className="relative aspect-video bg-gray-100 rounded-lg overflow-hidden">
                    {currentImage ? (
                      <img
                        src={currentImage.url}
                        alt={currentImage.fileName}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <ImageIcon className="w-12 h-12 text-gray-300" />
                      </div>
                    )}
                    
                    {currentImage?.annotation?.markings?.map((marking) => (
                      <div
                        key={marking.id}
                        className="absolute border-2 border-red-500 bg-red-500/20 rounded cursor-pointer"
                        style={{
                          left: `${marking.x * 100}%`,
                          top: `${marking.y * 100}%`,
                          width: `${marking.width * 100}%`,
                          height: `${marking.height * 100}%`,
                        }}
                        title={`${marking.defectType}: ${marking.notes || '无备注'}`}
                      />
                    ))}
                  </div>
                  
                  {inspection.ticket.images.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-2">
                      {inspection.ticket.images.map((image, index) => (
                        <button
                          key={image.id}
                          onClick={() => setSelectedImage(index)}
                          className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                            selectedImage === index
                              ? 'border-primary-500'
                              : 'border-transparent hover:border-gray-300'
                          }`}
                        >
                          <img
                            src={image.url}
                            alt={image.fileName}
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                      <button
                        className="flex-shrink-0 w-20 h-20 rounded-lg border-2 border-dashed border-gray-200 flex items-center justify-center hover:border-primary-400 hover:bg-primary-50 transition-colors"
                        title="添加图片"
                      >
                        <Plus className="w-6 h-6 text-gray-400" />
                      </button>
                    </div>
                  )}
                  
                  {currentImage?.annotation && (
                    <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                      <h4 className="text-sm font-medium text-gray-900 mb-2">缺陷标注说明</h4>
                      {currentImage.annotation.markings.length > 0 ? (
                        <div className="space-y-2">
                          {currentImage.annotation.markings.map((marking) => (
                            <div
                              key={marking.id}
                              className="flex items-start gap-3 p-2 bg-white rounded border border-gray-200"
                            >
                              <div className="w-6 h-6 bg-red-500 rounded flex items-center justify-center flex-shrink-0">
                                <AlertTriangle className="w-3 h-3 text-white" />
                              </div>
                              <div className="flex-1">
                                <p className="text-sm font-medium text-gray-900">
                                  {marking.defectType}
                                </p>
                                {marking.notes && (
                                  <p className="text-xs text-gray-500 mt-0.5">{marking.notes}</p>
                                )}
                                {marking.severity != null && (
                                  <p className="text-xs text-gray-500 mt-1">
                                    严重程度: {marking.severity}/10
                                  </p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-400">暂无缺陷标注</p>
                      )}
                      {currentImage.annotation.overallNotes && (
                        <div className="mt-3 pt-3 border-t border-gray-200">
                          <p className="text-xs text-gray-500 mb-1">整体备注</p>
                          <p className="text-sm text-gray-700">{currentImage.annotation.overallNotes}</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <ImageIcon className="w-8 h-8 text-gray-300" />
                  </div>
                  <p className="text-gray-500">暂无商品图片</p>
                  <button className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors text-sm">
                    <Plus className="w-4 h-4" />
                    上传图片
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-4 border-b border-gray-100">
              <h3 className="text-sm font-medium text-gray-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-gray-400" />
                质检详情
              </h3>
            </div>
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-1">质检评级</p>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    QUALITY_RATING_COLORS[inspection.qualityRating as keyof typeof QUALITY_RATING_COLORS]
                  }`}>
                    {QUALITY_RATING_LABELS[inspection.qualityRating as keyof typeof QUALITY_RATING_LABELS]}
                  </span>
                </div>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-1">处置建议</p>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    DISPOSITION_TYPE_COLORS[inspection.disposition as keyof typeof DISPOSITION_TYPE_COLORS]
                  }`}>
                    {DISPOSITION_TYPE_LABELS[inspection.disposition as keyof typeof DISPOSITION_TYPE_LABELS]}
                  </span>
                </div>
              </div>
              
              {inspection.inspectionNotes && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-1">质检说明</p>
                  <p className="text-sm text-gray-700">{inspection.inspectionNotes}</p>
                </div>
              )}
              
              {inspection.dispositionNotes && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-xs text-gray-500 mb-1">处置说明</p>
                  <p className="text-sm text-gray-700">{inspection.dispositionNotes}</p>
                </div>
              )}
              
              <div className="grid grid-cols-3 gap-4 pt-2">
                {inspection.inspectorName && (
                  <div>
                    <p className="text-xs text-gray-500">质检员</p>
                    <p className="text-sm font-medium text-gray-900">{inspection.inspectorName}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs text-gray-500">质检时间</p>
                  <p className="text-sm font-medium text-gray-900" title={formatDate(inspection.createdAt)}>
                    {formatRelativeDate(inspection.createdAt)}
                  </p>
                </div>
                {inspection.completedAt && (
                  <div>
                    <p className="text-xs text-gray-500">完成时间</p>
                    <p className="text-sm font-medium text-gray-900" title={formatDate(inspection.completedAt)}>
                      {formatRelativeDate(inspection.completedAt)}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-4 border-b border-gray-100">
              <h3 className="text-sm font-medium text-gray-900 flex items-center gap-2">
                <Package className="w-4 h-4 text-gray-400" />
                关联工单信息
              </h3>
            </div>
            <div className="p-4 space-y-4">
              <div className="flex items-center gap-3">
                {inspection.ticket.productImageUrl ? (
                  <img
                    src={inspection.ticket.productImageUrl}
                    alt={inspection.ticket.productName}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                ) : (
                  <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                    <Package className="w-8 h-8 text-gray-300" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{inspection.ticket.productName}</p>
                  <p className="text-sm text-gray-500">{inspection.ticket.orderNumber}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-xs text-gray-500">商品ID</p>
                  <p className="text-sm text-gray-900 font-mono">{inspection.ticket.productId}</p>
                </div>
                {inspection.ticket.productSku && (
                  <div>
                    <p className="text-xs text-gray-500">SKU</p>
                    <p className="text-sm text-gray-900 font-mono">{inspection.ticket.productSku}</p>
                  </div>
                )}
                <div>
                  <p className="text-xs text-gray-500">购买价格</p>
                  <p className="text-sm font-medium text-gray-900">
                    {formatMoney(inspection.ticket.purchasePrice)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">工单状态</p>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                    TICKET_STATUS_COLORS[inspection.ticket.status as keyof typeof TICKET_STATUS_COLORS]
                  }`}>
                    {TICKET_STATUS_LABELS[inspection.ticket.status as keyof typeof TICKET_STATUS_LABELS]}
                  </span>
                </div>
              </div>
              
              <button
                onClick={() => router.push(`/tickets/${inspection.ticketId}`)}
                className="w-full mt-2 text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center justify-center gap-1"
              >
                查看完整工单信息
                <ArrowLeft className="w-4 h-4 rotate-180" />
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-4 border-b border-gray-100">
              <h3 className="text-sm font-medium text-gray-900 flex items-center gap-2">
                <TrendingDown className="w-4 h-4 text-gray-400" />
                成本分析
              </h3>
            </div>
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm text-gray-600">原始购买价格</span>
                <span className="text-sm font-medium text-gray-900">
                  {formatMoney(inspection.ticket.purchasePrice)}
                </span>
              </div>
              
              {inspection.repairCost != null && (
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <span className="text-sm text-gray-600">维修成本</span>
                  <span className="text-sm font-medium text-orange-600">
                    {formatMoney(inspection.repairCost)}
                  </span>
                </div>
              )}
              
              {inspection.costLoss != null && inspection.costLoss > 0 && (
                <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <span className="text-sm text-gray-600">成本损失</span>
                  <span className="text-sm font-medium text-red-600">
                    -{formatMoney(inspection.costLoss)}
                  </span>
                </div>
              )}
              
              <div className="pt-3 border-t border-gray-200">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900">预估剩余价值</span>
                  <span className="text-lg font-bold text-emerald-600">
                    {formatMoney(inspection.estimatedValue)}
                  </span>
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  价值损失率: {inspection.ticket.purchasePrice > 0 && inspection.estimatedValue != null
                    ? `${((1 - inspection.estimatedValue / inspection.ticket.purchasePrice) * 100).toFixed(1)}%`
                    : '-'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
