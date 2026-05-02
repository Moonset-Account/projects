'use client';

import { useState } from 'react';
import { FlowerMaterialWithSupplier } from '@/lib/types';

interface Supplier {
  id: string;
  name: string;
}

interface PurchaseFormProps {
  materials: FlowerMaterialWithSupplier[];
  suppliers: Supplier[];
  onSubmit: (data: {
    flowerMaterialId: string;
    supplierId?: string;
    quantity: number;
    unitPrice?: number;
    totalPrice?: number;
    purchaseDate: Date;
    batchNumber?: string;
    note?: string;
  }) => void;
  onCancel: () => void;
  initialMaterial?: FlowerMaterialWithSupplier;
}

export default function PurchaseForm({
  materials,
  suppliers,
  onSubmit,
  onCancel,
  initialMaterial,
}: PurchaseFormProps) {
  const [flowerMaterialId, setFlowerMaterialId] = useState(
    initialMaterial?.id || materials[0]?.id || ''
  );
  const [supplierId, setSupplierId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [totalPrice, setTotalPrice] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(
    new Date().toISOString().slice(0, 16)
  );
  const [batchNumber, setBatchNumber] = useState('');
  const [note, setNote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!flowerMaterialId || !quantity) {
      alert('请选择花材并输入数量');
      return;
    }

    onSubmit({
      flowerMaterialId,
      supplierId: supplierId || undefined,
      quantity: parseFloat(quantity),
      unitPrice: unitPrice ? parseFloat(unitPrice) : undefined,
      totalPrice: totalPrice ? parseFloat(totalPrice) : undefined,
      purchaseDate: new Date(purchaseDate),
      batchNumber: batchNumber || undefined,
      note: note || undefined,
    });
  };

  const handleQuantityChange = (value: string) => {
    setQuantity(value);
    if (value && unitPrice) {
      setTotalPrice((parseFloat(value) * parseFloat(unitPrice)).toFixed(2));
    }
  };

  const handleUnitPriceChange = (value: string) => {
    setUnitPrice(value);
    if (value && quantity) {
      setTotalPrice((parseFloat(value) * parseFloat(quantity)).toFixed(2));
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">
        {initialMaterial ? '登记进货' : '新建进货记录'}
      </h3>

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
                  {material.name} ({material.currentStock} {material.unit})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              供货商
            </label>
            <select
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
              className="select-field"
            >
              <option value="">请选择供货商（可选）</option>
              {suppliers.map((supplier) => (
                <option key={supplier.id} value={supplier.id}>
                  {supplier.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              进货数量 <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={quantity}
              onChange={(e) => handleQuantityChange(e.target.value)}
              className="input-field"
              placeholder="请输入数量"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              单价 (¥)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={unitPrice}
              onChange={(e) => handleUnitPriceChange(e.target.value)}
              className="input-field"
              placeholder="0.00"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              总金额 (¥)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={totalPrice}
              onChange={(e) => setTotalPrice(e.target.value)}
              className="input-field"
              placeholder="0.00"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              进货时间
            </label>
            <input
              type="datetime-local"
              value={purchaseDate}
              onChange={(e) => setPurchaseDate(e.target.value)}
              className="input-field"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              批次号
            </label>
            <input
              type="text"
              value={batchNumber}
              onChange={(e) => setBatchNumber(e.target.value)}
              className="input-field"
              placeholder="请输入批次号（可选）"
            />
          </div>
        </div>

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
            className="btn-primary"
          >
            确认进货
          </button>
        </div>
      </form>
    </div>
  );
}
