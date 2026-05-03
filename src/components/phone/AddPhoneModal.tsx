'use client';

import { useState } from 'react';
import { X, Plus } from 'lucide-react';

interface AddPhoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
  isLoading?: boolean;
}

export default function AddPhoneModal({ isOpen, onClose, onSubmit, isLoading }: AddPhoneModalProps) {
  const [formData, setFormData] = useState({
    imei: '',
    brand: '',
    model: '',
    storage: '',
    color: '',
    purchasePrice: '',
  });

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleClose = () => {
    setFormData({
      imei: '',
      brand: '',
      model: '',
      storage: '',
      color: '',
      purchasePrice: '',
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="fixed inset-0 bg-black bg-opacity-25 transition-opacity" onClick={handleClose} />

        <div className="relative w-full max-w-lg bg-white rounded-xl shadow-xl transform transition-all">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">添加新手机</h2>
            <button
              onClick={handleClose}
              className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="label">
                IMEI 码 <span className="text-danger-500">*</span>
              </label>
              <input
                type="text"
                value={formData.imei}
                onChange={(e) => handleChange('imei', e.target.value)}
                placeholder="请输入 IMEI 码"
                className="input font-mono"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">
                  品牌 <span className="text-danger-500">*</span>
                </label>
                <select
                  value={formData.brand}
                  onChange={(e) => handleChange('brand', e.target.value)}
                  className="select"
                  required
                >
                  <option value="">请选择</option>
                  <option value="Apple">Apple</option>
                  <option value="Huawei">华为</option>
                  <option value="Xiaomi">小米</option>
                  <option value="OPPO">OPPO</option>
                  <option value="vivo">vivo</option>
                  <option value="Samsung">三星</option>
                  <option value="Other">其他</option>
                </select>
              </div>
              <div>
                <label className="label">
                  型号 <span className="text-danger-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.model}
                  onChange={(e) => handleChange('model', e.target.value)}
                  placeholder="如 iPhone 14 Pro"
                  className="input"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">存储容量</label>
                <select
                  value={formData.storage}
                  onChange={(e) => handleChange('storage', e.target.value)}
                  className="select"
                >
                  <option value="">请选择</option>
                  <option value="64GB">64GB</option>
                  <option value="128GB">128GB</option>
                  <option value="256GB">256GB</option>
                  <option value="512GB">512GB</option>
                  <option value="1TB">1TB</option>
                </select>
              </div>
              <div>
                <label className="label">颜色</label>
                <input
                  type="text"
                  value={formData.color}
                  onChange={(e) => handleChange('color', e.target.value)}
                  placeholder="如 深空黑"
                  className="input"
                />
              </div>
            </div>

            <div>
              <label className="label">
                收购价格 (¥) <span className="text-danger-500">*</span>
              </label>
              <input
                type="number"
                value={formData.purchasePrice}
                onChange={(e) => handleChange('purchasePrice', e.target.value)}
                placeholder="请输入收购价格"
                className="input"
                required
                min="0"
                step="0.01"
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={handleClose}
                className="btn-secondary"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary"
              >
                {isLoading ? '添加中...' : '确认添加'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
