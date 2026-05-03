'use client';

import { useState, useEffect } from 'react';
import { useFetch, useMutation } from '@/hooks/useFetch';
import { Category } from '@prisma/client';
import Loading from '@/components/Loading';
import ErrorState from '@/components/ErrorState';
import Empty from '@/components/Empty';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/Card';
import Button from '@/components/Button';
import { Input, Textarea } from '@/components/Input';
import { Badge } from '@/components/Badge';
import Modal from '@/components/Modal';
import { formatDate, formatCurrency, generateDates, getDateLabel, getWeekDay } from '@/lib/utils';

// 模拟当前用户ID (实际项目中应该从认证系统获取)
const MOCK_USER_ID = 'mock-user-id';

interface SelectedCategory {
  categoryId: string;
  weight: number;
  notes?: string;
}

interface OrderFormData {
  selectedCategories: SelectedCategory[];
  selectedAddressId: string | null;
  selectedDate: string;
  selectedTimeSlotId: string | null;
  notes: string;
}

export default function BookingPage() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<OrderFormData>({
    selectedCategories: [],
    selectedAddressId: null,
    selectedDate: formatDate(new Date()),
    selectedTimeSlotId: null,
    notes: '',
  });
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [newAddress, setNewAddress] = useState({
    building: '',
    unit: '',
    roomNumber: '',
    contactName: '',
    contactPhone: '',
    isDefault: false,
  });

  // 获取品类数据
  const {
    data: categories,
    loading: categoriesLoading,
    error: categoriesError,
  } = useFetch<Category[]>('/api/categories');

  // 获取地址数据
  const {
    data: addresses,
    loading: addressesLoading,
    error: addressesError,
    refetch: refetchAddresses,
  } = useFetch<any[]>(`/api/addresses?userId=${MOCK_USER_ID}`);

  // 获取时间段数据
  const {
    data: timeSlots,
    loading: timeSlotsLoading,
    error: timeSlotsError,
    refetch: refetchTimeSlots,
  } = useFetch<any[]>(`/api/timeslots?date=${formData.selectedDate}`, {
    autoFetch: false,
  });

  // 创建订单
  const { mutate: createOrder, loading: creatingOrder } = useMutation('/api/orders', 'POST', {
    onSuccess: () => {
      setShowSuccessModal(true);
      setFormData({
        selectedCategories: [],
        selectedAddressId: null,
        selectedDate: formatDate(new Date()),
        selectedTimeSlotId: null,
        notes: '',
      });
      setStep(1);
    },
  });

  // 添加地址
  const { mutate: addAddress, loading: addingAddress } = useMutation('/api/addresses', 'POST', {
    onSuccess: () => {
      refetchAddresses();
      setShowAddressModal(false);
      setNewAddress({
        building: '',
        unit: '',
        roomNumber: '',
        contactName: '',
        contactPhone: '',
        isDefault: false,
      });
    },
  });

  // 当选择日期变化时重新获取时间段
  useEffect(() => {
    refetchTimeSlots();
  }, [formData.selectedDate]);

  // 默认选中第一个地址
  useEffect(() => {
    if (addresses && addresses.length > 0 && !formData.selectedAddressId) {
      setFormData((prev) => ({ ...prev, selectedAddressId: addresses[0].id }));
    }
  }, [addresses]);

  // 品类选择处理
  const toggleCategory = (categoryId: string) => {
    setFormData((prev) => {
      const existing = prev.selectedCategories.find((c) => c.categoryId === categoryId);
      if (existing) {
        return {
          ...prev,
          selectedCategories: prev.selectedCategories.filter((c) => c.categoryId !== categoryId),
        };
      } else {
        return {
          ...prev,
          selectedCategories: [...prev.selectedCategories, { categoryId, weight: 0.5 }],
        };
      }
    });
  };

  // 更新重量
  const updateWeight = (categoryId: string, weight: number) => {
    setFormData((prev) => ({
      ...prev,
      selectedCategories: prev.selectedCategories.map((c) =>
        c.categoryId === categoryId ? { ...c, weight: Math.max(0.1, weight) } : c
      ),
    }));
  };

  // 计算预估积分
  const calculateEstimatedPoints = () => {
    if (!categories) return 0;
    return formData.selectedCategories.reduce((total, selected) => {
      const category = categories.find((c) => c.id === selected.categoryId);
      if (category) {
        return total + Number(category.pointsPerKg) * selected.weight;
      }
      return total;
    }, 0);
  };

  // 获取品类信息
  const getCategoryInfo = (categoryId: string) => {
    return categories?.find((c) => c.id === categoryId);
  };

  // 提交预约
  const handleSubmit = () => {
    if (!formData.selectedAddressId || !formData.selectedTimeSlotId) {
      return;
    }

    createOrder({
      userId: MOCK_USER_ID,
      addressId: formData.selectedAddressId,
      timeSlotId: formData.selectedTimeSlotId,
      items: formData.selectedCategories.map((item) => ({
        categoryId: item.categoryId,
        weight: item.weight,
        notes: item.notes,
      })),
      notes: formData.notes || null,
    });
  };

  // 生成未来7天日期
  const dates = generateDates(7);

  // 检查是否可以进入下一步
  const canProceed = () => {
    switch (step) {
      case 1:
        return formData.selectedCategories.length > 0;
      case 2:
        return formData.selectedAddressId !== null;
      case 3:
        return formData.selectedTimeSlotId !== null;
      default:
        return true;
    }
  };

  if (categoriesLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loading text="加载中..." size="lg" />
      </div>
    );
  }

  if (categoriesError) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <ErrorState
          title="加载失败"
          message={categoriesError}
          onRetry={() => window.location.reload()}
        />
      </div>
    );
  }

  const estimatedPoints = calculateEstimatedPoints();

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 顶部导航 */}
      <div className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-800">环保回收预约</h1>
              <p className="text-sm text-gray-500 mt-1">让回收更简单，让环保更有价值</p>
            </div>
            <div className="flex items-center gap-1 text-green-600">
              <span className="text-2xl">🌿</span>
            </div>
          </div>
        </div>
      </div>

      {/* 步骤指示器 */}
      <div className="max-w-lg mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {[1, 2, 3, 4].map((s) => (
            <div key={s} className="flex items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                  s < step
                    ? 'bg-green-500 text-white'
                    : s === step
                    ? 'bg-green-500 text-white ring-4 ring-green-100'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {s < step ? '✓' : s}
              </div>
              {s < 4 && (
                <div
                  className={`w-16 h-1 mx-2 rounded ${
                    s < step ? 'bg-green-500' : 'bg-gray-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-between mt-2 text-xs text-gray-500">
          <span className="w-8 text-center">选品类</span>
          <span className="w-8 text-center">选地址</span>
          <span className="w-8 text-center">选时间</span>
          <span className="w-8 text-center">确认</span>
        </div>
      </div>

      {/* 主内容区域 */}
      <div className="max-w-lg mx-auto px-4">
        {/* 步骤1：选择品类 */}
        {step === 1 && (
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>请选择回收品类</CardTitle>
              </CardHeader>
              <CardContent>
                {categories && categories.length > 0 ? (
                  <div className="grid grid-cols-4 gap-3">
                    {categories.map((category) => {
                      const isSelected = formData.selectedCategories.some(
                        (c) => c.categoryId === category.id
                      );
                      return (
                        <div
                          key={category.id}
                          onClick={() => toggleCategory(category.id)}
                          className={`p-3 rounded-xl border-2 cursor-pointer transition-all text-center ${
                            isSelected
                              ? 'border-green-500 bg-green-50'
                              : 'border-gray-200 hover:border-green-300 bg-white'
                          }`}
                        >
                          <div className="text-2xl mb-1">{category.icon}</div>
                          <div className="text-xs font-medium text-gray-700">{category.name}</div>
                          <div className="text-xs text-gray-400 mt-0.5">
                            {formatCurrency(Number(category.pointsPerKg))}积分/kg
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <Empty title="暂无回收品类" description="请稍后重试" />
                )}
              </CardContent>
            </Card>

            {/* 已选品类列表 */}
            {formData.selectedCategories.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">已选品类</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {formData.selectedCategories.map((selected) => {
                    const category = getCategoryInfo(selected.categoryId);
                    if (!category) return null;

                    const points = Number(category.pointsPerKg) * selected.weight;

                    return (
                      <div
                        key={selected.categoryId}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div className="text-2xl">{category.icon}</div>
                          <div>
                            <div className="font-medium text-gray-800">{category.name}</div>
                            <div className="text-xs text-gray-500">
                              {formatCurrency(Number(category.pointsPerKg))} 积分/kg
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateWeight(selected.categoryId, selected.weight - 0.5)}
                              className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-300"
                            >
                              -
                            </button>
                            <span className="w-12 text-center font-medium">
                              {selected.weight} kg
                            </span>
                            <button
                              onClick={() => updateWeight(selected.categoryId, selected.weight + 0.5)}
                              className="w-7 h-7 rounded-full bg-green-500 flex items-center justify-center text-white hover:bg-green-600"
                            >
                              +
                            </button>
                          </div>
                          <div className="text-right min-w-16">
                            <div className="text-green-600 font-medium">
                              +{formatCurrency(points)}
                            </div>
                            <div className="text-xs text-gray-400">预估积分</div>
                          </div>
                          <button
                            onClick={() => toggleCategory(selected.categoryId)}
                            className="text-red-500 hover:text-red-600 p-1"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </CardContent>
                <CardFooter className="bg-green-50 rounded-b-xl -mx-4 -mb-4 px-4 py-3">
                  <div className="flex items-center justify-between w-full">
                    <span className="text-gray-600">预估总积分</span>
                    <span className="text-2xl font-bold text-green-600">
                      {formatCurrency(estimatedPoints)}
                    </span>
                  </div>
                </CardFooter>
              </Card>
            )}
          </div>
        )}

        {/* 步骤2：选择地址 */}
        {step === 2 && (
          <div className="space-y-4">
            <Card>
              <CardHeader className="flex items-center justify-between">
                <CardTitle>选择上门地址</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddressModal(true)}
                >
                  + 新增地址
                </Button>
              </CardHeader>
              <CardContent>
                {addressesLoading ? (
                  <Loading text="加载地址中..." />
                ) : addressesError ? (
                  <ErrorState title="加载地址失败" message={addressesError} onRetry={refetchAddresses} />
                ) : addresses && addresses.length > 0 ? (
                  <div className="space-y-3">
                    {addresses.map((address) => (
                      <div
                        key={address.id}
                        onClick={() =>
                          setFormData((prev) => ({ ...prev, selectedAddressId: address.id }))
                        }
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                          formData.selectedAddressId === address.id
                            ? 'border-green-500 bg-green-50'
                            : 'border-gray-200 hover:border-green-300'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-gray-800">
                                {address.building} {address.unit} {address.roomNumber}
                              </span>
                              {address.isDefault && (
                                <Badge variant="info">默认</Badge>
                              )}
                            </div>
                            <div className="text-sm text-gray-500 mt-1">
                              {address.contactName} {address.contactPhone}
                            </div>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                              formData.selectedAddressId === address.id
                                ? 'border-green-500 bg-green-500'
                                : 'border-gray-300'
                            }`}
                          >
                            {formData.selectedAddressId === address.id && (
                              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                <path
                                  fillRule="evenodd"
                                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <Empty
                    title="暂无地址"
                    description="请添加一个上门地址"
                    action={
                      <Button variant="primary" onClick={() => setShowAddressModal(true)}>
                        添加地址
                      </Button>
                    }
                  />
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* 步骤3：选择时间 */}
        {step === 3 && (
          <div className="space-y-4">
            {/* 日期选择 */}
            <Card>
              <CardHeader>
                <CardTitle>选择日期</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {dates.map((date) => {
                    const dateStr = formatDate(date);
                    const isSelected = formData.selectedDate === dateStr;
                    return (
                      <button
                        key={dateStr}
                        onClick={() => setFormData((prev) => ({ ...prev, selectedDate: dateStr }))}
                        className={`flex-shrink-0 w-16 py-3 rounded-xl text-center transition-all ${
                          isSelected
                            ? 'bg-green-500 text-white'
                            : 'bg-gray-100 hover:bg-gray-200'
                        }`}
                      >
                        <div className="text-xs opacity-80">{getDateLabel(date)}</div>
                        <div className="text-lg font-bold">{date.getDate()}</div>
                        <div className="text-xs opacity-80">{getWeekDay(date)}</div>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* 时间段选择 */}
            <Card>
              <CardHeader>
                <CardTitle>选择时段</CardTitle>
              </CardHeader>
              <CardContent>
                {timeSlotsLoading ? (
                  <Loading text="加载时段中..." />
                ) : timeSlotsError ? (
                  <ErrorState title="加载时段失败" message={timeSlotsError} onRetry={refetchTimeSlots} />
                ) : timeSlots && timeSlots.length > 0 ? (
                  <div className="grid grid-cols-2 gap-3">
                    {timeSlots.map((slot) => {
                      const isSelected = formData.selectedTimeSlotId === slot.id;
                      const isFull = slot.isFull || slot.currentOrders >= slot.maxOrders;
                      const available = slot.maxOrders - slot.currentOrders;

                      return (
                        <button
                          key={slot.id}
                          disabled={isFull}
                          onClick={() =>
                            !isFull &&
                            setFormData((prev) => ({ ...prev, selectedTimeSlotId: slot.id }))
                          }
                          className={`p-4 rounded-xl border-2 text-left transition-all ${
                            isFull
                              ? 'border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed'
                              : isSelected
                              ? 'border-green-500 bg-green-50'
                              : 'border-gray-200 hover:border-green-300 cursor-pointer'
                          }`}
                        >
                          <div className="font-medium text-gray-800">
                            {slot.startTime} - {slot.endTime}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {isFull ? (
                              <span className="text-red-500">已约满</span>
                            ) : (
                              <span className={available <= 2 ? 'text-orange-500' : 'text-green-500'}>
                                剩余 {available} 个名额
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <Empty
                    title="暂无可用时段"
                    description={`${formatDate(new Date(formData.selectedDate))} 暂无可用时段，请选择其他日期`}
                  />
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* 步骤4：确认预约 */}
        {step === 4 && (
          <div className="space-y-4">
            {/* 预约摘要 */}
            <Card>
              <CardHeader>
                <CardTitle>预约摘要</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* 地址 */}
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-2">上门地址</h4>
                  {addresses?.find((a) => a.id === formData.selectedAddressId) && (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="font-medium text-gray-800">
                        {addresses.find((a) => a.id === formData.selectedAddressId)?.building}{' '}
                        {addresses.find((a) => a.id === formData.selectedAddressId)?.unit}{' '}
                        {addresses.find((a) => a.id === formData.selectedAddressId)?.roomNumber}
                      </div>
                      <div className="text-sm text-gray-500">
                        {addresses.find((a) => a.id === formData.selectedAddressId)?.contactName}{' '}
                        {addresses.find((a) => a.id === formData.selectedAddressId)?.contactPhone}
                      </div>
                    </div>
                  )}
                </div>

                {/* 时间 */}
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-2">上门时间</h4>
                  {timeSlots?.find((t) => t.id === formData.selectedTimeSlotId) && (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="font-medium text-gray-800">
                        {getDateLabel(formData.selectedDate)} ({formData.selectedDate})
                      </div>
                      <div className="text-sm text-gray-500">
                        {timeSlots.find((t) => t.id === formData.selectedTimeSlotId)?.startTime} -{' '}
                        {timeSlots.find((t) => t.id === formData.selectedTimeSlotId)?.endTime}
                      </div>
                    </div>
                  )}
                </div>

                {/* 回收物品 */}
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-2">回收物品</h4>
                  <div className="space-y-2">
                    {formData.selectedCategories.map((selected) => {
                      const category = getCategoryInfo(selected.categoryId);
                      if (!category) return null;
                      const points = Number(category.pointsPerKg) * selected.weight;
                      return (
                        <div
                          key={selected.categoryId}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{category.icon}</span>
                            <div>
                              <div className="font-medium text-gray-800">{category.name}</div>
                              <div className="text-xs text-gray-500">{selected.weight} kg</div>
                            </div>
                          </div>
                          <div className="text-green-600 font-medium">+{formatCurrency(points)} 积分</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 备注 */}
                <div>
                  <Textarea
                    label="备注（选填）"
                    placeholder="请输入其他需要说明的信息..."
                    value={formData.notes}
                    onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                  />
                </div>
              </CardContent>
              <CardFooter className="bg-green-50 rounded-b-xl -mx-4 -mb-4 px-4 py-3">
                <div className="flex items-center justify-between w-full">
                  <span className="text-gray-600">预估获得积分</span>
                  <span className="text-2xl font-bold text-green-600">
                    {formatCurrency(estimatedPoints)}
                  </span>
                </div>
              </CardFooter>
            </Card>
          </div>
        )}
      </div>

      {/* 底部操作栏 */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          {step > 1 && (
            <Button variant="secondary" fullWidth onClick={() => setStep((prev) => prev - 1)}>
              上一步
            </Button>
          )}
          <Button
            variant="primary"
            fullWidth
            disabled={!canProceed()}
            loading={step === 4 ? creatingOrder : false}
            onClick={() => {
              if (step < 4) {
                setStep((prev) => prev + 1);
              } else {
                handleSubmit();
              }
            }}
          >
            {step < 4 ? '下一步' : '确认预约'}
          </Button>
        </div>
      </div>

      {/* 新增地址弹窗 */}
      <Modal
        isOpen={showAddressModal}
        onClose={() => setShowAddressModal(false)}
        title="新增地址"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowAddressModal(false)}>
              取消
            </Button>
            <Button
              variant="primary"
              loading={addingAddress}
              onClick={() => {
                if (!newAddress.building || !newAddress.roomNumber || !newAddress.contactName || !newAddress.contactPhone) {
                  alert('请填写完整地址信息');
                  return;
                }
                addAddress({
                  userId: MOCK_USER_ID,
                  ...newAddress,
                });
              }}
            >
              保存
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="楼栋号"
            placeholder="例如：1号楼"
            value={newAddress.building}
            onChange={(e) => setNewAddress((prev) => ({ ...prev, building: e.target.value }))}
          />
          <Input
            label="单元号（选填）"
            placeholder="例如：A单元"
            value={newAddress.unit}
            onChange={(e) => setNewAddress((prev) => ({ ...prev, unit: e.target.value }))}
          />
          <Input
            label="房间号"
            placeholder="例如：101室"
            value={newAddress.roomNumber}
            onChange={(e) => setNewAddress((prev) => ({ ...prev, roomNumber: e.target.value }))}
          />
          <Input
            label="联系人姓名"
            placeholder="请输入联系人姓名"
            value={newAddress.contactName}
            onChange={(e) => setNewAddress((prev) => ({ ...prev, contactName: e.target.value }))}
          />
          <Input
            label="联系电话"
            placeholder="请输入联系电话"
            value={newAddress.contactPhone}
            onChange={(e) => setNewAddress((prev) => ({ ...prev, contactPhone: e.target.value }))}
          />
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={newAddress.isDefault}
              onChange={(e) => setNewAddress((prev) => ({ ...prev, isDefault: e.target.checked }))}
              className="w-4 h-4 text-green-600 rounded"
            />
            <span className="text-sm text-gray-700">设为默认地址</span>
          </label>
        </div>
      </Modal>

      {/* 预约成功弹窗 */}
      <Modal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        title="预约成功"
      >
        <div className="text-center py-8">
          <div className="text-6xl mb-4">🎉</div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">预约成功！</h3>
          <p className="text-gray-500 mb-6">
            回收员将在您预约的时间上门，请保持手机畅通。
          </p>
          <Button
            variant="primary"
            fullWidth
            onClick={() => setShowSuccessModal(false)}
          >
            完成
          </Button>
        </div>
      </Modal>
    </div>
  );
}
