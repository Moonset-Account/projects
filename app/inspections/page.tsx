'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  ClipboardCheck,
  Search,
  Filter,
  Eye,
  Trash2,
  Plus,
  Check,
  X,
  Package,
  User,
  TrendingDown,
  Tag,
  ArrowRight,
  MoreHorizontal,
  AlertTriangle,
} from 'lucide-react';
import Loading from '@/components/Loading';
import Error from '@/components/Error';
import { EmptyInspections, EmptySearchResults } from '@/components/Empty';
import {
  QUALITY_RATING_LABELS,
  QUALITY_RATING_COLORS,
  DISPOSITION_TYPE_LABELS,
  DISPOSITION_TYPE_COLORS,
  formatDate,
  formatRelativeDate,
  formatMoney,
} from '@/lib/utils';
import { QualityRating, DispositionType } from '@prisma/client';

interface Inspection {
  id: string;
  ticketId: string;
  qualityRating: QualityRating;
  inspectionNotes: string | null;
  inspectorName: string | null;
  disposition: DispositionType;
  dispositionNotes: string | null;
  estimatedValue: number | null;
  costLoss: number | null;
  repairCost: number | null;
  createdAt: string;
  ticket: {
    id: string;
    orderNumber: string;
    customerName: string;
    productName: string;
    productSku: string | null;
    purchasePrice: number;
    images: Array<{ id: string; url: string }>;
  };
}

export default function InspectionsPage() {
  const [inspections, setInspections] = useState<Inspection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [ratingFilter, setRatingFilter] = useState<QualityRating | 'ALL'>('ALL');
  const [dispositionFilter, setDispositionFilter] = useState<DispositionType | 'ALL'>('ALL');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showCreateModal, setShowCreateModal] = useState(false);

  const router = useRouter();

  const fetchInspections = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params = new URLSearchParams();
      if (ratingFilter !== 'ALL') {
        params.append('qualityRating', ratingFilter);
      }
      if (dispositionFilter !== 'ALL') {
        params.append('disposition', dispositionFilter);
      }
      
      const response = await fetch(`/api/inspections?${params}`);
      const data = await response.json();
      
      if (data.success) {
        setInspections(data.data);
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
    fetchInspections();
  }, [ratingFilter, dispositionFilter]);

  const filteredInspections = inspections.filter((inspection) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      inspection.ticket.orderNumber.toLowerCase().includes(query) ||
      inspection.ticket.productName.toLowerCase().includes(query) ||
      inspection.ticket.customerName.toLowerCase().includes(query) ||
      (inspection.inspectorName && inspection.inspectorName.toLowerCase().includes(query))
    );
  });

  const handleDelete = async (id: string) => {
    if (confirm('确定要删除这个质检记录吗？此操作不可撤销。')) {
      try {
        const response = await fetch(`/api/inspections/${id}`, {
          method: 'DELETE',
        });
        
        if (response.ok) {
          fetchInspections();
        }
      } catch (err) {
        alert('删除失败');
      }
    }
  };

  const toggleSelection = (id: string) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const toggleAllSelection = () => {
    if (selectedIds.size === filteredInspections.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredInspections.map((i) => i.id)));
    }
  };

  const totalCostLoss = filteredInspections.reduce(
    (sum, i) => sum + (i.costLoss || 0),
    0
  );

  const totalEstimatedValue = filteredInspections.reduce(
    (sum, i) => sum + (i.estimatedValue || 0),
    0
  );

  const hasFilters = searchQuery !== '' || ratingFilter !== 'ALL' || dispositionFilter !== 'ALL';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">质检记录</h1>
          <p className="text-gray-500 mt-1">管理商品质检记录，处置建议与成本损失分析</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors font-medium"
        >
          <Plus className="w-5 h-5" />
          新建质检
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">质检记录总数</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{inspections.length}</p>
            </div>
            <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-center">
              <ClipboardCheck className="w-6 h-6 text-primary-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">待处理筛选</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {inspections.filter((i) => i.disposition === DispositionType.RESTOCK).length}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center">
              <Tag className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">总成本损失</p>
              <p className="text-2xl font-bold text-red-600 mt-1">{formatMoney(totalCostLoss)}</p>
            </div>
            <div className="w-12 h-12 bg-red-50 rounded-lg flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">预估剩余价值</p>
              <p className="text-2xl font-bold text-green-600 mt-1">{formatMoney(totalEstimatedValue)}</p>
            </div>
            <div className="w-12 h-12 bg-emerald-50 rounded-lg flex items-center justify-center">
              <Check className="w-6 h-6 text-emerald-600" />
            </div>
          </div>
        </div>
      </div>

      {selectedIds.size > 0 && (
        <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Check className="w-5 h-5 text-primary-600" />
            <span className="text-sm font-medium text-primary-800">
              已选择 {selectedIds.size} 条记录
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1.5 text-sm text-primary-700 hover:bg-primary-100 rounded-lg transition-colors">
              批量修改处置建议
            </button>
            <button
              onClick={() => setSelectedIds(new Set())}
              className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="p-4 border-b border-gray-100">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="搜索订单号、商品名称、客户、质检员..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={ratingFilter}
                onChange={(e) => setRatingFilter(e.target.value as QualityRating | 'ALL')}
                className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
              >
                <option value="ALL">全部评级</option>
                {Object.entries(QUALITY_RATING_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
              <select
                value={dispositionFilter}
                onChange={(e) => setDispositionFilter(e.target.value as DispositionType | 'ALL')}
                className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
              >
                <option value="ALL">全部处置</option>
                {Object.entries(DISPOSITION_TYPE_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="p-8">
            <Loading fullPage message="正在加载质检记录..." />
          </div>
        ) : error ? (
          <div className="p-8">
            <Error message={error} onRetry={fetchInspections} fullPage />
          </div>
        ) : filteredInspections.length === 0 ? (
          <div className="p-8">
            {hasFilters ? (
              <EmptySearchResults query={searchQuery || ratingFilter || dispositionFilter} />
            ) : (
              <EmptyInspections />
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selectedIds.size === filteredInspections.length && filteredInspections.length > 0}
                      onChange={toggleAllSelection}
                      className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                    />
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    工单信息
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    客户信息
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    质检评级
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    处置建议
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    成本损失
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    质检时间
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    操作
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {filteredInspections.map((inspection) => (
                  <tr
                    key={inspection.id}
                    className={`hover:bg-gray-50 transition-colors cursor-pointer ${
                      selectedIds.has(inspection.id) ? 'bg-primary-50' : ''
                    }`}
                    onClick={() => router.push(`/inspections/${inspection.id}`)}
                  >
                    <td className="px-4 py-4" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selectedIds.has(inspection.id)}
                        onChange={() => toggleSelection(inspection.id)}
                        className="w-4 h-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                      />
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                          {inspection.ticket.images[0]?.url ? (
                            <img
                              src={inspection.ticket.images[0].url}
                              alt={inspection.ticket.productName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Package className="w-5 h-5 text-gray-400" />
                          )}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {inspection.ticket.orderNumber}
                          </div>
                          <div className="text-sm text-gray-500 truncate max-w-xs">
                            {inspection.ticket.productName}
                          </div>
                          {inspection.ticket.productSku && (
                            <div className="text-xs text-gray-400">
                              SKU: {inspection.ticket.productSku}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-900">{inspection.ticket.customerName}</span>
                      </div>
                      {inspection.inspectorName && (
                        <div className="flex items-center gap-2 mt-1">
                          <ClipboardCheck className="w-4 h-4 text-gray-400" />
                          <span className="text-xs text-gray-500">质检: {inspection.inspectorName}</span>
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${QUALITY_RATING_COLORS[inspection.qualityRating]}`}
                      >
                        {QUALITY_RATING_LABELS[inspection.qualityRating]}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${DISPOSITION_TYPE_COLORS[inspection.disposition]}`}
                      >
                        {DISPOSITION_TYPE_LABELS[inspection.disposition]}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      {inspection.costLoss != null && inspection.costLoss > 0 ? (
                        <div className="flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                          <span className="text-sm font-medium text-red-600">
                            {formatMoney(inspection.costLoss)}
                          </span>
                        </div>
                      ) : (
                        <span className="text-sm text-gray-400">-</span>
                      )}
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-500" title={formatDate(inspection.createdAt)}>
                        {formatRelativeDate(inspection.createdAt)}
                      </span>
                    </td>
                    <td className="px-4 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/inspections/${inspection.id}`);
                          }}
                          className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                          title="查看详情"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(inspection.id);
                          }}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="删除记录"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showCreateModal && (
        <CreateInspectionModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={() => {
            fetchInspections();
            setShowCreateModal(false);
          }}
        />
      )}
    </div>
  );
}

function CreateInspectionModal({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [formData, setFormData] = useState({
    ticketId: '',
    qualityRating: QualityRating.GOOD,
    inspectionNotes: '',
    inspectorName: '',
    disposition: DispositionType.RESTOCK,
    dispositionNotes: '',
    estimatedValue: '',
    costLoss: '',
    repairCost: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [tickets, setTickets] = useState<Array<{ id: string; orderNumber: string; productName: string }>>([]);

  useEffect(() => {
    const fetchTickets = async () => {
      try {
        const response = await fetch('/api/tickets');
        const data = await response.json();
        if (data.success) {
          setTickets(data.data.filter((t: any) => !t.inspection));
        }
      } catch (err) {
        console.error('Failed to fetch tickets');
      }
    };
    fetchTickets();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationErrors: string[] = [];
    
    if (!formData.ticketId) validationErrors.push('请选择关联工单');
    
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }
    
    setErrors([]);
    setSubmitting(true);
    
    try {
      const response = await fetch('/api/inspections', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });
      
      const data = await response.json();
      
      if (data.success) {
        onSuccess();
      } else {
        setErrors([data.error || '创建质检记录失败']);
      }
    } catch (err) {
      setErrors(['网络连接失败，请稍后重试']);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="fixed inset-0 bg-black/50" onClick={onClose} />
        <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-xl">
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <h2 className="text-xl font-semibold text-gray-900">创建质检记录</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
            {errors.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <ul className="space-y-1">
                  {errors.map((error, index) => (
                    <li key={index} className="text-sm text-red-600 flex items-start gap-2">
                      <span className="text-red-400">•</span>
                      {error}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                关联工单 <span className="text-red-500">*</span>
              </label>
              <select
                value={formData.ticketId}
                onChange={(e) => setFormData({ ...formData, ticketId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
              >
                <option value="">请选择工单</option>
                {tickets.map((ticket) => (
                  <option key={ticket.id} value={ticket.id}>
                    {ticket.orderNumber} - {ticket.productName}
                  </option>
                ))}
              </select>
              {tickets.length === 0 && (
                <p className="text-sm text-gray-500 mt-2">
                  暂无可质检的工单（所有工单都已完成质检）
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  质检评级
                </label>
                <select
                  value={formData.qualityRating}
                  onChange={(e) => setFormData({ ...formData, qualityRating: e.target.value as QualityRating })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                >
                  {Object.entries(QUALITY_RATING_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  处置建议
                </label>
                <select
                  value={formData.disposition}
                  onChange={(e) => setFormData({ ...formData, disposition: e.target.value as DispositionType })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 bg-white"
                >
                  {Object.entries(DISPOSITION_TYPE_LABELS).map(([key, label]) => (
                    <option key={key} value={key}>{label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                质检员
              </label>
              <input
                type="text"
                value={formData.inspectorName}
                onChange={(e) => setFormData({ ...formData, inspectorName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="请输入质检员姓名"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                质检说明
              </label>
              <textarea
                value={formData.inspectionNotes}
                onChange={(e) => setFormData({ ...formData, inspectionNotes: e.target.value })}
                rows={3}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                placeholder="请详细描述质检情况..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                处置说明
              </label>
              <textarea
                value={formData.dispositionNotes}
                onChange={(e) => setFormData({ ...formData, dispositionNotes: e.target.value })}
                rows={2}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 resize-none"
                placeholder="请描述处置建议的详细说明..."
              />
            </div>

            <div className="border-t border-gray-100 pt-6">
              <h3 className="text-sm font-medium text-gray-900 mb-4">成本分析（可选）</h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-gray-500 mb-1">预估剩余价值</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">¥</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.estimatedValue}
                      onChange={(e) => setFormData({ ...formData, estimatedValue: e.target.value })}
                      className="w-full pl-8 pr-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="0.00"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-500 mb-1">成本损失</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">¥</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.costLoss}
                      onChange={(e) => setFormData({ ...formData, costLoss: e.target.value })}
                      className="w-full pl-8 pr-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="0.00"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-gray-500 mb-1">维修成本</label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">¥</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.repairCost}
                      onChange={(e) => setFormData({ ...formData, repairCost: e.target.value })}
                      className="w-full pl-8 pr-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </div>
            </div>
          </form>

          <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors font-medium"
            >
              取消
            </button>
            <button
              type="submit"
              onClick={handleSubmit}
              disabled={submitting || tickets.length === 0}
              className="px-4 py-2 bg-primary-600 hover:bg-primary-700 disabled:opacity-50 text-white rounded-lg transition-colors font-medium flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  创建中...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  创建质检记录
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
