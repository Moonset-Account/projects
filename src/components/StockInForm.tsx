import { useState } from 'react';
import { mockMaterials, formatDate } from '../data/mockData';

interface StockInFormProps {
  onSubmit: (data: {
    materialId: string;
    batchNumber: string;
    quantity: number;
    unitPrice: number;
    purchaseDate: string;
    expiryDate: string;
  }) => void;
  onCancel: () => void;
}

export default function StockInForm({ onSubmit, onCancel }: StockInFormProps) {
  const [materialId, setMaterialId] = useState('');
  const [batchNumber, setBatchNumber] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unitPrice, setUnitPrice] = useState('');
  const [purchaseDate, setPurchaseDate] = useState(formatDate(new Date()));
  const [expiryDate, setExpiryDate] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const selectedMaterial = mockMaterials.find(m => m.id === materialId);

  const generateBatchNumber = () => {
    if (!selectedMaterial) return;
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    const prefix = selectedMaterial.category === 'milk' ? 'MILK' : 
                   selectedMaterial.category === 'coffee_bean' ? 'COFFEE' : 'OTHER';
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    setBatchNumber(`${prefix}-${dateStr}-${random}`);
  };

  const handleMaterialChange = (id: string) => {
    setMaterialId(id);
    const material = mockMaterials.find(m => m.id === id);
    if (material) {
      setUnitPrice(material.unitPrice.toString());
      const today = new Date();
      const expiry = new Date(today.getTime() + material.defaultShelfLifeDays * 24 * 60 * 60 * 1000);
      setExpiryDate(formatDate(expiry));
      generateBatchNumber();
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!materialId) newErrors.materialId = '请选择原材料';
    if (!batchNumber) newErrors.batchNumber = '请输入批次号';
    if (!quantity || parseFloat(quantity) <= 0) newErrors.quantity = '请输入有效数量';
    if (!unitPrice || parseFloat(unitPrice) <= 0) newErrors.unitPrice = '请输入有效单价';
    if (!purchaseDate) newErrors.purchaseDate = '请选择入库日期';
    if (!expiryDate) newErrors.expiryDate = '请选择过期日期';
    if (purchaseDate && expiryDate && new Date(expiryDate) < new Date(purchaseDate)) {
      newErrors.expiryDate = '过期日期不能早于入库日期';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      materialId,
      batchNumber,
      quantity: parseFloat(quantity),
      unitPrice: parseFloat(unitPrice),
      purchaseDate,
      expiryDate
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label className="form-label">原材料类型 *</label>
        <div className="select-wrapper">
          <select 
            className="form-select"
            value={materialId}
            onChange={(e) => handleMaterialChange(e.target.value)}
          >
            <option value="">请选择原材料</option>
            {mockMaterials.map(material => (
              <option key={material.id} value={material.id}>
                {material.name} ({material.unit}) - 默认 {material.defaultShelfLifeDays} 天保质期
              </option>
            ))}
          </select>
        </div>
        {errors.materialId && <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>{errors.materialId}</p>}
      </div>

      <div className="form-group">
        <label className="form-label">批次号 *</label>
        <div className="flex gap-2">
          <input 
            type="text"
            className="form-input"
            value={batchNumber}
            onChange={(e) => setBatchNumber(e.target.value)}
            placeholder="例如: MILK-20260501-001"
            style={{ flex: 1 }}
          />
          <button 
            type="button"
            className="btn btn-outline"
            onClick={generateBatchNumber}
          >
            自动生成
          </button>
        </div>
        {errors.batchNumber && <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>{errors.batchNumber}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="form-group">
          <label className="form-label">数量 *</label>
          <input 
            type="number"
            step="0.01"
            min="0"
            className="form-input"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="输入数量"
          />
          {selectedMaterial && (
            <p style={{ fontSize: '12px', color: '#6b7280', marginTop: '4px' }}>
              单位: {selectedMaterial.unit}
            </p>
          )}
          {errors.quantity && <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>{errors.quantity}</p>}
        </div>

        <div className="form-group">
          <label className="form-label">单价 (元) *</label>
          <input 
            type="number"
            step="0.01"
            min="0"
            className="form-input"
            value={unitPrice}
            onChange={(e) => setUnitPrice(e.target.value)}
            placeholder="输入单价"
          />
          {errors.unitPrice && <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>{errors.unitPrice}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="form-group">
          <label className="form-label">入库日期 *</label>
          <input 
            type="date"
            className="form-input"
            value={purchaseDate}
            onChange={(e) => setPurchaseDate(e.target.value)}
          />
          {errors.purchaseDate && <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>{errors.purchaseDate}</p>}
        </div>

        <div className="form-group">
          <label className="form-label">过期日期 *</label>
          <input 
            type="date"
            className="form-input"
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
          />
          {errors.expiryDate && <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '4px' }}>{errors.expiryDate}</p>}
        </div>
      </div>

      {selectedMaterial && quantity && unitPrice && (
        <div style={{ 
          padding: '12px', 
          background: '#dbeafe', 
          borderRadius: '8px', 
          marginBottom: '16px' 
        }}>
          <div className="flex justify-between items-center">
            <span style={{ fontWeight: 500 }}>预计入库成本:</span>
            <span style={{ fontWeight: 700, fontSize: '1.25rem', color: '#2563eb' }}>
              ¥{(parseFloat(quantity) * parseFloat(unitPrice)).toFixed(2)}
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
          className="btn btn-primary"
        >
          确认入库
        </button>
      </div>
    </form>
  );
}
