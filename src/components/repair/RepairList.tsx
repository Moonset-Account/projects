'use client';

import { useState } from 'react';
import { Phone, Repair, REPAIR_CATEGORIES, RepairStatus, RepairCategory } from '@/types';
import StatusBadge from '@/components/ui/StatusBadge';
import { Edit, Trash2, Plus, Clock, Wrench, User } from 'lucide-react';

interface RepairListProps {
  phones: Phone[];
  onAddRepair: (phoneId: string, repair: Partial<Repair>) => void;
  onUpdateRepair: (repairId: string, data: Partial<Repair>) => void;
  onDeleteRepair: (repairId: string) => void;
}

export default function RepairList({ phones, onAddRepair, onUpdateRepair, onDeleteRepair }: RepairListProps) {
  const [expandedPhone, setExpandedPhone] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState<string | null>(null);
  const [editingRepair, setEditingRepair] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    category: 'DISPLAY' as RepairCategory,
    item: '',
    cost: '',
    technician: '',
    status: 'PENDING' as RepairStatus,
    notes: '',
  });

  const activePhones = phones.filter(p => p.status === 'REPAIRING' || (p.repairs && p.repairs.length > 0));

  const handleSubmit = (phoneId: string) => {
    onAddRepair(phoneId, {
      ...formData,
      cost: parseFloat(formData.cost) || 0,
    });
    setShowAddForm(null);
    setFormData({
      category: 'DISPLAY',
      item: '',
      cost: '',
      technician: '',
      status: 'PENDING',
      notes: '',
    });
  };

  const handleStatusChange = (repair: Repair, newStatus: RepairStatus) => {
    onUpdateRepair(repair.id, { status: newStatus });
  };

  const getRepairTotal = (phone: Phone) => {
    return phone.repairs?.reduce((sum, r) => sum + r.cost, 0) || 0;
  };

  return (
    <div className="space-y-4">
      {activePhones.length === 0 ? (
        <div className="card p-8 text-center text-gray-500">
          <Wrench className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p>暂无维修中的手机</p>
        </div>
      ) : (
        activePhones.map(phone => (
          <div key={phone.id} className="card">
            <div
              className="card-header flex items-center justify-between cursor-pointer"
              onClick={() => setExpandedPhone(expandedPhone === phone.id ? null : phone.id)}
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-50 rounded-lg flex items-center justify-center">
                  <Wrench className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">
                    {phone.brand} {phone.model}
                  </h4>
                  <p className="text-sm text-gray-500">
                    IMEI: {phone.imei} · 共 {phone.repairs?.length || 0} 项维修
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm text-gray-500">维修总成本</p>
                  <p className="text-lg font-semibold text-danger-600">
                    ¥{getRepairTotal(phone).toFixed(0)}
                  </p>
                </div>
                <StatusBadge status={phone.status as any} />
              </div>
            </div>

            {expandedPhone === phone.id && (
              <div className="divide-y divide-gray-100">
                {phone.repairs?.map(repair => (
                  <div key={repair.id} className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-3 h-3 rounded-full ${
                        repair.status === 'COMPLETED' ? 'bg-success-500' :
                        repair.status === 'IN_PROGRESS' ? 'bg-primary-500' : 'bg-warning-500'
                      }`} />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-900">{repair.item}</p>
                          <StatusBadge status={repair.status as any} size="sm" />
                        </div>
                        <p className="text-sm text-gray-500">
                          {REPAIR_CATEGORIES.find(c => c.value === repair.category)?.label || repair.category}
                          {repair.technician && ` · ${repair.technician}`}
                        </p>
                        {repair.notes && (
                          <p className="text-xs text-gray-400 mt-1">{repair.notes}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <p className="font-semibold text-danger-600">¥{repair.cost.toFixed(2)}</p>
                      <div className="flex items-center gap-2">
                        {repair.status !== 'COMPLETED' && (
                          <select
                            value={repair.status}
                            onChange={(e) => handleStatusChange(repair, e.target.value as RepairStatus)}
                            className="select text-sm py-1 px-2"
                          >
                            <option value="PENDING">待处理</option>
                            <option value="IN_PROGRESS">进行中</option>
                            <option value="COMPLETED">已完成</option>
                          </select>
                        )}
                        <button
                          onClick={() => onDeleteRepair(repair.id)}
                          className="p-1 text-gray-400 hover:text-danger-500 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {showAddForm === phone.id ? (
                  <div className="p-4 bg-gray-50">
                    <h5 className="font-medium text-gray-900 mb-4">添加维修项目</h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="label">维修类别</label>
                        <select
                          value={formData.category}
                          onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as RepairCategory }))}
                          className="select"
                        >
                          {REPAIR_CATEGORIES.map(cat => (
                            <option key={cat.value} value={cat.value}>{cat.label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="label">维修项目</label>
                        <input
                          type="text"
                          value={formData.item}
                          onChange={(e) => setFormData(prev => ({ ...prev, item: e.target.value }))}
                          placeholder="如 屏幕总成更换"
                          className="input"
                        />
                      </div>
                      <div>
                        <label className="label">维修费用 (¥)</label>
                        <input
                          type="number"
                          value={formData.cost}
                          onChange={(e) => setFormData(prev => ({ ...prev, cost: e.target.value }))}
                          placeholder="0.00"
                          className="input"
                          min="0"
                          step="0.01"
                        />
                      </div>
                      <div>
                        <label className="label">技术员</label>
                        <input
                          type="text"
                          value={formData.technician}
                          onChange={(e) => setFormData(prev => ({ ...prev, technician: e.target.value }))}
                          placeholder="可选"
                          className="input"
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="label">备注</label>
                        <textarea
                          value={formData.notes}
                          onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                          placeholder="维修说明..."
                          className="input h-20 resize-none"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-3 mt-4">
                      <button
                        onClick={() => {
                          setShowAddForm(null);
                          setFormData({
                            category: 'DISPLAY',
                            item: '',
                            cost: '',
                            technician: '',
                            status: 'PENDING',
                            notes: '',
                          });
                        }}
                        className="btn-secondary"
                      >
                        取消
                      </button>
                      <button
                        onClick={() => handleSubmit(phone.id)}
                        disabled={!formData.item}
                        className="btn-primary"
                      >
                        添加维修
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-4">
                    <button
                      onClick={() => setShowAddForm(phone.id)}
                      className="btn-secondary w-full"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      添加维修项目
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
