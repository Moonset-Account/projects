import React, { useState } from 'react';
import type { Book } from '../../lib/types';

interface BorrowFormProps {
  book: Book;
  onSubmit: (data: {
    borrowerName: string;
    borrowerPhone: string;
    borrowerEmail: string;
    borrowerAddress: string;
    dueDays: number;
    depositAmount: number;
  }) => Promise<void>;
  onCancel: () => void;
  isLoading: boolean;
}

const BorrowForm: React.FC<BorrowFormProps> = ({ book, onSubmit, onCancel, isLoading }) => {
  const [formData, setFormData] = useState({
    borrowerName: '',
    borrowerPhone: '',
    borrowerEmail: '',
    borrowerAddress: '',
    dueDays: 30,
    depositAmount: 0,
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.borrowerName.trim()) {
      newErrors.borrowerName = '借阅人姓名不能为空';
    }
    
    if (formData.borrowerPhone && !/^1[3-9]\d{9}$/.test(formData.borrowerPhone)) {
      newErrors.borrowerPhone = '手机号码格式不正确';
    }
    
    if (formData.borrowerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.borrowerEmail)) {
      newErrors.borrowerEmail = '邮箱格式不正确';
    }
    
    if (formData.dueDays < 1 || formData.dueDays > 365) {
      newErrors.dueDays = '借阅天数应在1-365天之间';
    }
    
    if (formData.depositAmount < 0) {
      newErrors.depositAmount = '押金金额不能为负数';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;
    
    await onSubmit(formData);
  };

  // 计算到期日期
  const calculateDueDate = () => {
    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + formData.dueDays);
    return dueDate.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100">
      <div className="px-6 py-4 border-b border-gray-100">
        <h3 className="text-lg font-medium text-gray-900">借阅登记</h3>
        <p className="text-sm text-gray-500 mt-1">填写借阅人信息完成登记</p>
      </div>
      
      {/* 图书信息预览 */}
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-100">
        <div className="flex items-center">
          <div className="h-16 w-12 bg-gray-200 rounded flex items-center justify-center flex-shrink-0">
            <span className="text-2xl">📖</span>
          </div>
          <div className="ml-4">
            <h4 className="font-medium text-gray-900">{book.title}</h4>
            <p className="text-sm text-gray-500">{book.author || '未知作者'}</p>
            <p className="text-xs text-gray-400 font-mono mt-1">ISBN: {book.isbn}</p>
          </div>
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* 借阅人姓名 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            借阅人姓名 <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.borrowerName}
            onChange={(e) => setFormData(prev => ({ ...prev, borrowerName: e.target.value }))}
            placeholder="请输入借阅人姓名"
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
              errors.borrowerName ? 'border-red-300' : 'border-gray-300'
            }`}
          />
          {errors.borrowerName && <p className="mt-1 text-sm text-red-600">{errors.borrowerName}</p>}
        </div>

        {/* 联系方式 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">手机号</label>
            <input
              type="tel"
              value={formData.borrowerPhone}
              onChange={(e) => setFormData(prev => ({ ...prev, borrowerPhone: e.target.value }))}
              placeholder="请输入手机号"
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.borrowerPhone ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.borrowerPhone && <p className="mt-1 text-sm text-red-600">{errors.borrowerPhone}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">邮箱</label>
            <input
              type="email"
              value={formData.borrowerEmail}
              onChange={(e) => setFormData(prev => ({ ...prev, borrowerEmail: e.target.value }))}
              placeholder="请输入邮箱（可选）"
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                errors.borrowerEmail ? 'border-red-300' : 'border-gray-300'
              }`}
            />
            {errors.borrowerEmail && <p className="mt-1 text-sm text-red-600">{errors.borrowerEmail}</p>}
          </div>
        </div>

        {/* 地址 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">联系地址</label>
          <input
            type="text"
            value={formData.borrowerAddress}
            onChange={(e) => setFormData(prev => ({ ...prev, borrowerAddress: e.target.value }))}
            placeholder="请输入联系地址（可选）"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>

        {/* 借阅期限和押金 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">借阅天数</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                max="365"
                value={formData.dueDays}
                onChange={(e) => setFormData(prev => ({ ...prev, dueDays: parseInt(e.target.value) || 30 }))}
                className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.dueDays ? 'border-red-300' : 'border-gray-300'
                }`}
              />
              <span className="text-sm text-gray-500">天</span>
            </div>
            {errors.dueDays && <p className="mt-1 text-sm text-red-600">{errors.dueDays}</p>}
            <p className="mt-1 text-xs text-gray-500">
              预计到期：{calculateDueDate()}
            </p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">押金金额（元）</label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">¥</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={formData.depositAmount}
                onChange={(e) => setFormData(prev => ({ ...prev, depositAmount: parseFloat(e.target.value) || 0 }))}
                className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  errors.depositAmount ? 'border-red-300' : 'border-gray-300'
                }`}
              />
            </div>
            {errors.depositAmount && <p className="mt-1 text-sm text-red-600">{errors.depositAmount}</p>}
          </div>
        </div>

        {/* 快捷选择 */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">快捷选择</label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, dueDays: 7, depositAmount: 0 }))}
              className="px-3 py-1.5 text-sm rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
            >
              7天 / 无押金
            </button>
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, dueDays: 14, depositAmount: 0 }))}
              className="px-3 py-1.5 text-sm rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
            >
              14天 / 无押金
            </button>
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, dueDays: 30, depositAmount: 20 }))}
              className="px-3 py-1.5 text-sm rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
            >
              30天 / ¥20押金
            </button>
            <button
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, dueDays: 60, depositAmount: 50 }))}
              className="px-3 py-1.5 text-sm rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
            >
              60天 / ¥50押金
            </button>
          </div>
        </div>

        {/* 按钮 */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium disabled:opacity-50"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={isLoading}
            className="px-4 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium disabled:opacity-50 flex items-center gap-2"
          >
            {isLoading && (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            )}
            {isLoading ? '登记中...' : '确认借阅'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default BorrowForm;
