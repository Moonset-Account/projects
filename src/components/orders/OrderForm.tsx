'use client';

import { useState } from 'react';
import { BouquetRecipeWithItems, OrderStatus } from '@/lib/types';

interface OrderFormProps {
  recipes: BouquetRecipeWithItems[];
  onSubmit: (data: {
    customerName: string;
    customerPhone?: string;
    customerAddress?: string;
    customerNote?: string;
    totalAmount: number;
    deliveryTime: Date;
    status: OrderStatus;
    isUrgent: boolean;
    items: {
      bouquetRecipeId?: string;
      customName?: string;
      quantity: number;
      unitPrice?: number;
      note?: string;
    }[];
  }) => void;
  onCancel: () => void;
  initialData?: {
    customerName: string;
    customerPhone?: string;
    customerAddress?: string;
    customerNote?: string;
    deliveryTime: Date;
    isUrgent: boolean;
    items: {
      bouquetRecipeId?: string;
      customName?: string;
      quantity: number;
      unitPrice?: number;
      note?: string;
    }[];
  };
}

interface OrderItemForm {
  id: string;
  bouquetRecipeId?: string;
  customName?: string;
  quantity: number;
  unitPrice?: number;
  note?: string;
}

export default function OrderForm({
  recipes,
  onSubmit,
  onCancel,
  initialData,
}: OrderFormProps) {
  const [customerName, setCustomerName] = useState(initialData?.customerName || '');
  const [customerPhone, setCustomerPhone] = useState(initialData?.customerPhone || '');
  const [customerAddress, setCustomerAddress] = useState(initialData?.customerAddress || '');
  const [customerNote, setCustomerNote] = useState(initialData?.customerNote || '');
  const [deliveryTime, setDeliveryTime] = useState(
    initialData?.deliveryTime
      ? new Date(initialData.deliveryTime).toISOString().slice(0, 16)
      : new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 16)
  );
  const [isUrgent, setIsUrgent] = useState(initialData?.isUrgent || false);
  const [items, setItems] = useState<OrderItemForm[]>(
    initialData?.items || [
      { id: '1', bouquetRecipeId: recipes[0]?.id, quantity: 1, unitPrice: recipes[0]?.price },
    ]
  );

  const addItem = () => {
    setItems([
      ...items,
      {
        id: Date.now().toString(),
        bouquetRecipeId: recipes[0]?.id,
        quantity: 1,
        unitPrice: recipes[0]?.price,
      },
    ]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) {
      setItems(items.filter((item) => item.id !== id));
    }
  };

  const updateItem = (id: string, field: keyof OrderItemForm, value: string | number) => {
    setItems(
      items.map((item) => {
        if (item.id !== id) return item;

        if (field === 'bouquetRecipeId') {
          const recipe = recipes.find((r) => r.id === value);
          return {
            ...item,
            bouquetRecipeId: value as string,
            customName: undefined,
            unitPrice: recipe?.price,
          };
        }

        if (field === 'customName') {
          return {
            ...item,
            customName: value as string,
            bouquetRecipeId: undefined,
          };
        }

        return { ...item, [field]: value };
      })
    );
  };

  const calculateTotal = () => {
    return items.reduce((total, item) => {
      const price = item.unitPrice || 0;
      return total + price * item.quantity;
    }, 0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!customerName.trim()) {
      alert('请输入客户姓名');
      return;
    }

    onSubmit({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim() || undefined,
      customerAddress: customerAddress.trim() || undefined,
      customerNote: customerNote.trim() || undefined,
      totalAmount: calculateTotal(),
      deliveryTime: new Date(deliveryTime),
      status: 'PENDING',
      isUrgent,
      items: items.map((item) => ({
        bouquetRecipeId: item.bouquetRecipeId,
        customName: item.customName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        note: item.note,
      })),
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">
        {initialData ? '编辑订单' : '新建订单'}
      </h3>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              客户姓名 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="input-field"
              placeholder="请输入客户姓名"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              联系电话
            </label>
            <input
              type="tel"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="input-field"
              placeholder="请输入联系电话"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            配送地址
          </label>
          <input
            type="text"
            value={customerAddress}
            onChange={(e) => setCustomerAddress(e.target.value)}
            className="input-field"
            placeholder="请输入配送地址"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              预计送达时间 <span className="text-red-500">*</span>
            </label>
            <input
              type="datetime-local"
              value={deliveryTime}
              onChange={(e) => setDeliveryTime(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div className="flex items-end">
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={isUrgent}
                onChange={(e) => setIsUrgent(e.target.checked)}
                className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
              />
              <span className="text-sm font-medium text-gray-700">加急订单</span>
            </label>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <label className="block text-sm font-medium text-gray-700">
              花束清单
            </label>
            <button
              type="button"
              onClick={addItem}
              className="text-sm text-primary-600 hover:text-primary-700 font-medium"
            >
              + 添加花束
            </button>
          </div>

          <div className="space-y-3">
            {items.map((item, index) => (
              <div
                key={item.id}
                className="border border-gray-200 rounded-lg p-4 bg-gray-50"
              >
                <div className="flex items-start justify-between mb-3">
                  <span className="text-sm font-medium text-gray-500">
                    花束 {index + 1}
                  </span>
                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="text-sm text-red-500 hover:text-red-600"
                    >
                      删除
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">选择花束</label>
                    <select
                      value={item.bouquetRecipeId || ''}
                      onChange={(e) => updateItem(item.id, 'bouquetRecipeId', e.target.value)}
                      className="select-field text-sm"
                    >
                      <option value="">-- 自定义花束 --</option>
                      {recipes.map((recipe) => (
                        <option key={recipe.id} value={recipe.id}>
                          {recipe.name} ¥{recipe.price?.toFixed(2) || '0.00'}
                        </option>
                      ))}
                    </select>
                  </div>

                  {!item.bouquetRecipeId && (
                    <div>
                      <label className="block text-xs text-gray-500 mb-1">花束名称</label>
                      <input
                        type="text"
                        value={item.customName || ''}
                        onChange={(e) => updateItem(item.id, 'customName', e.target.value)}
                        className="input-field text-sm"
                        placeholder="请输入花束名称"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs text-gray-500 mb-1">数量</label>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateItem(item.id, 'quantity', parseInt(e.target.value) || 1)}
                      className="input-field text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-gray-500 mb-1">单价 (¥)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.unitPrice || ''}
                      onChange={(e) =>
                        updateItem(item.id, 'unitPrice', parseFloat(e.target.value) || 0)
                      }
                      className="input-field text-sm"
                      placeholder="0.00"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            客户备注
          </label>
          <textarea
            value={customerNote}
            onChange={(e) => setCustomerNote(e.target.value)}
            rows={3}
            className="input-field"
            placeholder="请输入客户备注信息"
          />
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <div>
            <span className="text-sm text-gray-500">订单总金额:</span>
            <span className="text-xl font-bold text-primary-600 ml-2">
              ¥{calculateTotal().toFixed(2)}
            </span>
          </div>

          <div className="flex items-center space-x-3">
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
              {initialData ? '保存修改' : '创建订单'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
