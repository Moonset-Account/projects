import { useState } from 'react';
import { mockInventoryBatches, formatCurrency } from '../data/mockData';

interface NewWasteFormProps {
  onSubmit: (data: {
    batchId: string;
    materialId: string;
    quantity: number;
    reason: string;
    description?: string;
  }) => void;
  onCancel: () => void;
}

const wasteReasons = [
  { value: 'overripe', label: '临期变质', description: '原材料临期未使用完毕导致变质' },
  { value: 'spoiled', label: '储存不当', description: '储存方式不当导致原材料损坏' },
  { value: 'mistake', label: '操作失误', description: '制作过程中的失误导致浪费' },
  { value: 'other', label: '其他原因', description: '请在备注中详细说明' },
];

export default function NewWasteForm({ onSubmit, onCancel }: NewWasteFormProps) {
  const [batchId, setBatchId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const selectedBatch = mockInventoryBatches.find(b => b.id === batchId);

  const availableBatches = mockInventoryBatches.filter(b => b.remainingQuantity > 0);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!batchId) {
      newErrors.batchId = '请选择库存批次';
    }
    
    if (!quantity || parseFloat(quantity) <= 0) {
      newErrors.quantity = '请输入有效数量';
    } else if (selectedBatch && parseFloat(quantity) > selectedBatch.remainingQuantity) {
      newErrors.quantity = `报损数量不能超过剩余库存 ${selectedBatch.remainingQuantity} ${selectedBatch.material.unit}`;
    }
    
    if (!reason) {
      newErrors.reason = '请选择报损原因';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !selectedBatch) return;

    onSubmit({
      batchId,
      materialId: selectedBatch.materialId,
      quantity: parseFloat(quantity),
      reason,
      description: description || undefined
    });
  };

  const totalCost = quantity && selectedBatch && !isNaN(parseFloat(quantity)) 
    ? parseFloat(quantity) * selectedBatch.unitPrice 
    : 0;

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">选择库存批次 *</label>
        <div className="select-wrapper">
          <select 
            className="form-select"
            value={batchId}
            onChange={(e) => {
              setBatchId(e.target.value);
              setQuantity('');
            }}
          >
            <option value="">请选择库存批次</option>
            {availableBatches.map(batch => (
              <option key={batch.id} value={batch.id}>
                {batch.material.name} - {batch.batchNumber} 
                (剩余: {batch.remainingQuantity} {batch.material.unit})
              </option>
            ))}
          </select>
        </div>
        {errors.batchId && <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>{errors.batchId}</p>}
      </div>

      {selectedBatch && (
        <div style={{ 
          padding: '16px', 
          background: '#f9fafb', 
          borderRadius: '8px', 
          marginBottom: '20px' 
        }}>
          <div style={{ marginBottom: '8px' }}>
            <strong>{selectedBatch.material.name}</strong>
            <span className="tag" style={{ marginLeft: '8px' }}>
              批次: {selectedBatch.batchNumber}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-4" style={{ fontSize: '14px', color: '#6b7280' }}>
            <div>剩余库存: {selectedBatch.remainingQuantity} {selectedBatch.material.unit}</div>
            <div>单价: {formatCurrency(selectedBatch.unitPrice)}/{selectedBatch.material.unit}</div>
            <div>入库日期: {new Date(selectedBatch.purchaseDate).toLocaleDateString('zh-CN')}</div>
            <div>过期日期: {new Date(selectedBatch.expiryDate).toLocaleDateString('zh-CN')}</div>
          </div>
        </div>
      )}

      {selectedBatch && (
        <div className="form-group">
          <label className="form-label">报损数量 *</label>
          <div className="flex items-center gap-2">
            <input 
              type="number"
              step="0.01"
              min="0"
              max={selectedBatch.remainingQuantity}
              className="form-input"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder={`最多 ${selectedBatch.remainingQuantity} ${selectedBatch.material.unit}`}
              style={{ flex: 1 }}
            />
            <span style={{ color: '#6b7280', fontWeight: 500 }}>
              {selectedBatch.material.unit}
            </span>
          </div>
          <div className="flex justify-between mt-1" style={{ fontSize: '12px', color: '#6b7280' }}>
            <button 
              type="button"
              onClick={() => setQuantity(selectedBatch.remainingQuantity.toString())}
              style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', padding: 0 }}
            >
              全部报损
            </button>
          </div>
          {errors.quantity && <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>{errors.quantity}</p>}
        </div>
      )}

      <div className="form-group">
        <label className="form-label">报损原因 *</label>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
          {wasteReasons.map(r => (
            <label 
              key={r.value}
              style={{ 
                padding: '12px', 
                border: `2px solid ${reason === r.value ? '#3b82f6' : '#e5e7eb'}`,
                borderRadius: '8px',
                cursor: 'pointer',
                background: reason === r.value ? '#eff6ff' : 'white',
                transition: 'all 0.2s ease'
              }}
            >
              <input 
                type="radio"
                name="reason"
                value={r.value}
                checked={reason === r.value}
                onChange={(e) => setReason(e.target.value)}
                style={{ display: 'none' }}
              />
              <div style={{ fontWeight: 500, marginBottom: '4px' }}>
                {r.value === 'overripe' && '🥛'}
                {r.value === 'spoiled' && '⚠️'}
                {r.value === 'mistake' && '❌'}
                {r.value === 'other' && '📝'}
                {' '}{r.label}
              </div>
              <div style={{ fontSize: '12px', color: '#6b7280' }}>
                {r.description}
              </div>
            </label>
          ))}
        </div>
        {errors.reason && <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>{errors.reason}</p>}
      </div>

      <div className="form-group">
        <label className="form-label">备注说明</label>
        <textarea 
          className="form-textarea"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="请输入详细说明（可选）"
          rows={3}
        />
      </div>

      {totalCost > 0 && (
        <div style={{ 
          padding: '16px', 
          background: '#fef2f2', 
          borderRadius: '8px', 
          marginBottom: '16px',
          border: '1px solid #fecaca'
        }}>
          <div className="flex justify-between items-center">
            <span style={{ fontWeight: 500 }}>预计报损成本:</span>
            <span style={{ fontWeight: 700, fontSize: '1.5rem', color: '#dc2626' }}>
              {formatCurrency(totalCost)}
            </span>
          </div>
        </div>
      )}

      <div className="flex justify-end gap-2">
        <button 
          type="button"
          className="btn btn-outline"
          onClick={onCancel}
        >
          取消
        </button>
        <button 
          type="submit"
          className="btn btn-danger"
        >
          确认报损
        </button>
      </div>
    </form>
  );
}
