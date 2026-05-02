'use client';

import { useState } from 'react';
import { FlowerMaterialWithSupplier } from '@/lib/types';

interface WastageFormProps {
  materials: FlowerMaterialWithSupplier[];
  onSubmit: (data: {
    flowerMaterialId: string;
    quantity: number;
    reason: string;
    note?: string;
  }) => void;
  onCancel: () => void;
  initialMaterial?: FlowerMaterialWithSupplier;
}

const wastageReasons = [
  '花瓣发黄枯萎',
  '挤压损坏',
  '花期已过',
  '病虫害',
  '其他',
];

export default function WastageForm({
  materials,
  onSubmit,
  onCancel,
  initialMaterial,
}: WastageFormProps) {
  const [flowerMaterialId, setFlowerMaterialId] = useState(
    initialMaterial?.id || materials[0]?.id || ''
  );
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [customReason, setCustomReason] = useState('');
  const [note, setNote] = useState('');

  const selectedMaterial = materials.find((m) => m.id === flowerMaterialId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!flowerMaterialId || !quantity || !reason) {
      alert('请填写必要信息');
      return;
    }

    if (selectedMaterial && parseFloat(quantity) > selectedMaterial.currentStock) {
      alert(`库存不足，当前库存为 ${selectedMaterial.currentStock} ${selectedMaterial.unit}`);
      return;
    }

    onSubmit({
      flowerMaterialId,
      quantity: parseFloat(quantity),
      reason: reason === '其他' ? customReason : reason,
      note: note || undefined,
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-red-200 p-6">
      <div className="flex items-center mb-6">
        <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center mr-3">
          <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-gray-900">登记损耗</h3>
          <p className="text-sm text-gray-500">请谨慎填写，损耗记录不可撤销</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              花材 <span className="text-red-500">*</span>
            </label>
            <select
              value={flowerMaterialId}
              onChange={(e) => setFlowerMaterialId(e.target.value)}
              className="select-field"
              disabled={!!initialMaterial}
            >
              <option value="">请选择花材</option>
              {materials.map((material) => (
                <option key={material.id} value={material.id}>
                  {material.name} (库存: {material.currentStock} {material.unit})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              损耗数量 <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              max={selectedMaterial?.currentStock || undefined}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              className="input-field"
              placeholder={`最多 ${selectedMaterial?.currentStock || 0} ${selectedMaterial?.unit || ''}`}
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            损耗原因 <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {wastageReasons.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setReason(r)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  reason === r
                    ? 'bg-red-100 text-red-700 border-2 border-red-500'
                    : 'bg-gray-100 text-gray-600 border-2 border-transparent hover:bg-gray-200'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {reason === '其他' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              请说明原因 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={customReason}
              onChange={(e) => setCustomReason(e.target.value)}
              className="input-field"
              placeholder="请输入损耗原因"
              required={reason === '其他'}
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            备注
          </label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={2}
            className="input-field"
            placeholder="请输入备注信息（可选）"
          />
        </div>

        {selectedMaterial && quantity && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-sm text-yellow-800">
              <span className="font-medium">确认损耗：</span>
              {selectedMaterial.name} × {quantity} {selectedMaterial.unit}
              <span className="ml-2 text-yellow-600">
                (损耗后库存: {(selectedMaterial.currentStock - parseFloat(quantity)).toFixed(2)} {selectedMaterial.unit})
              </span>
            </p>
          </div>
        )}

        <div className="flex items-center justify-end space-x-3 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="btn-outline"
          >
            取消
          </button>
          <button
            type="submit"
            className="btn-danger"
          >
            确认登记损耗
          </button>
        </div>
      </form>
    </div>
  );
}
