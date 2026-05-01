'use client';

import { useState, useEffect, useCallback } from 'react';
import Loading from '@/components/Loading';
import EmptyState from '@/components/EmptyState';
import ErrorState from '@/components/ErrorState';
import {
  Vehicle,
  Defect,
  PreparationItem,
  VehicleImage,
  IntakeStep,
  DEFECT_CATEGORIES,
  PREPARATION_CATEGORIES,
  SEVERITY_OPTIONS,
  STATUS_LABELS,
  STATUS_COLORS,
} from '@/types';
import toast from 'react-hot-toast';
import Link from 'next/link';

const STEPS: { key: IntakeStep; label: string }[] = [
  { key: 'vehicle-info', label: '车辆信息' },
  { key: 'defects', label: '缺陷清单' },
  { key: 'images', label: '图片上传' },
  { key: 'preparation', label: '整备项目' },
  { key: 'review', label: '确认提交' },
];

const DEFAULT_PREPARATION_ITEMS = [
  { category: '外观修复', name: '全车抛光打蜡', estimatedCost: 800 },
  { category: '美容', name: '室内精洗消毒', estimatedCost: 300 },
  { category: '保养', name: '机油更换', estimatedCost: 400 },
  { category: '保养', name: '四滤更换', estimatedCost: 200 },
  { category: '轮胎', name: '轮胎动平衡', estimatedCost: 100 },
  { category: '检测', name: '全车检测', estimatedCost: 200 },
];

export default function IntakePage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [currentStep, setCurrentStep] = useState<IntakeStep>('vehicle-info');
  const [completedSteps, setCompletedSteps] = useState<Set<IntakeStep>>(new Set());

  const [formData, setFormData] = useState({
    vin: '',
    licensePlate: '',
    brand: '',
    model: '',
    year: new Date().getFullYear(),
    mileage: 0,
    color: '',
    intakePrice: 0,
    estimatedMarketPrice: 0,
    defects: [] as Defect[],
    preparationItems: [] as PreparationItem[],
    images: [] as VehicleImage[],
  });

  const fetchVehicles = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/vehicles');
      if (!response.ok) throw new Error('Failed to fetch vehicles');
      const data = await response.json();
      setVehicles(data);
      setError(null);
    } catch (err) {
      setError('加载车辆列表失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  const handleStepChange = (step: IntakeStep) => {
    if (step === currentStep) return;
    
    const currentIndex = STEPS.findIndex(s => s.key === currentStep);
    const targetIndex = STEPS.findIndex(s => s.key === step);
    
    if (targetIndex < currentIndex || completedSteps.has(currentStep)) {
      setCurrentStep(step);
    }
  };

  const validateCurrentStep = (): boolean => {
    switch (currentStep) {
      case 'vehicle-info':
        if (!formData.vin || !formData.brand || !formData.model || !formData.year || formData.intakePrice <= 0) {
          toast.error('请填写完整的车辆信息（VIN、品牌、型号、年份、收购价）');
          return false;
        }
        return true;
      case 'defects':
        return true;
      case 'images':
        return true;
      case 'preparation':
        return true;
      case 'review':
        return true;
      default:
        return true;
    }
  };

  const handleNextStep = () => {
    if (!validateCurrentStep()) return;

    const currentIndex = STEPS.findIndex(s => s.key === currentStep);
    if (currentIndex < STEPS.length - 1) {
      setCompletedSteps(prev => new Set([...prev, currentStep]));
      setCurrentStep(STEPS[currentIndex + 1].key);
    }
  };

  const handlePrevStep = () => {
    const currentIndex = STEPS.findIndex(s => s.key === currentStep);
    if (currentIndex > 0) {
      setCurrentStep(STEPS[currentIndex - 1].key);
    }
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      
      const submissionData = {
        ...formData,
        preparationItems: formData.preparationItems.filter(item => item.isCompleted),
      };

      const response = await fetch('/api/vehicles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submissionData),
      });

      if (!response.ok) throw new Error('Failed to create vehicle');

      toast.success('车辆入库成功！');
      setShowForm(false);
      setCurrentStep('vehicle-info');
      setCompletedSteps(new Set());
      setFormData({
        vin: '',
        licensePlate: '',
        brand: '',
        model: '',
        year: new Date().getFullYear(),
        mileage: 0,
        color: '',
        intakePrice: 0,
        estimatedMarketPrice: 0,
        defects: [],
        preparationItems: [],
        images: [],
      });
      fetchVehicles();
    } catch (err) {
      toast.error('提交失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  const addDefect = () => {
    const newDefect: Defect = {
      id: Date.now().toString(),
      vehicleId: '',
      category: DEFECT_CATEGORIES[0],
      description: '',
      severity: '轻微',
      estimatedCost: 0,
      isFixed: false,
    };
    setFormData(prev => ({
      ...prev,
      defects: [...prev.defects, newDefect],
    }));
  };

  const updateDefect = (index: number, field: keyof Defect, value: any) => {
    setFormData(prev => ({
      ...prev,
      defects: prev.defects.map((d, i) =>
        i === index ? { ...d, [field]: value } : d
      ),
    }));
  };

  const removeDefect = (index: number) => {
    setFormData(prev => ({
      ...prev,
      defects: prev.defects.filter((_, i) => i !== index),
    }));
  };

  const togglePreparationItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      preparationItems: prev.preparationItems.map((item, i) =>
        i === index ? { ...item, isCompleted: !item.isCompleted } : item
      ),
    }));
  };

  const updatePreparationItem = (index: number, field: keyof PreparationItem, value: any) => {
    setFormData(prev => ({
      ...prev,
      preparationItems: prev.preparationItems.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const getTotalEstimatedCost = () => {
    const defectCost = formData.defects.reduce((sum, d) => sum + d.estimatedCost, 0);
    const prepCost = formData.preparationItems
      .filter(item => item.isCompleted)
      .reduce((sum, item) => sum + item.estimatedCost, 0);
    return defectCost + prepCost;
  };

  useEffect(() => {
    if (formData.preparationItems.length === 0) {
      setFormData(prev => ({
        ...prev,
        preparationItems: DEFAULT_PREPARATION_ITEMS.map(item => ({
          id: Math.random().toString(),
          vehicleId: '',
          ...item,
          description: null,
          actualCost: null,
          isCompleted: false,
          completedAt: null,
        })),
      }));
    }
  }, []);

  if (loading && !showForm) {
    return <Loading text="加载车辆列表中..." />;
  }

  if (error && !showForm) {
    return <ErrorState message={error} onRetry={fetchVehicles} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">车辆入库管理</h1>
          <p className="text-sm text-gray-500 mt-1">
            车辆入库初检、缺陷记录、整备项目管理
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn-primary flex items-center space-x-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          <span>{showForm ? '返回列表' : '新增入库'}</span>
        </button>
      </div>

      {showForm ? (
        <div className="card">
          <div className="flex items-center justify-between mb-8">
            {STEPS.map((step, index) => {
              const isActive = currentStep === step.key;
              const isCompleted = completedSteps.has(step.key);
              const isClickable = index <= STEPS.findIndex(s => s.key === currentStep) || completedSteps.has(step.key);

              return (
                <div key={step.key} className="flex items-center">
                  <button
                    onClick={() => isClickable && handleStepChange(step.key)}
                    className={`flex items-center space-x-2 ${isClickable ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                  >
                    <div
                      className={`step-indicator ${
                        isActive
                          ? 'step-active'
                          : isCompleted
                          ? 'step-completed'
                          : 'step-pending'
                      }`}
                    >
                      {isCompleted ? (
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      ) : (
                        index + 1
                      )}
                    </div>
                    <span
                      className={`text-sm font-medium hidden md:block ${
                        isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-500'
                      }`}
                    >
                      {step.label}
                    </span>
                  </button>
                  {index < STEPS.length - 1 && (
                    <div
                      className={`w-8 md:w-16 h-1 mx-2 rounded ${
                        isCompleted ? 'bg-green-500' : 'bg-gray-200'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>

          {currentStep === 'vehicle-info' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900">基本信息</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                  <label className="form-label">VIN码 <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="请输入17位VIN码"
                    value={formData.vin}
                    onChange={e => setFormData(prev => ({ ...prev, vin: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="form-label">车牌号</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="如：京A12345"
                    value={formData.licensePlate}
                    onChange={e => setFormData(prev => ({ ...prev, licensePlate: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="form-label">品牌 <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="如：本田、丰田"
                    value={formData.brand}
                    onChange={e => setFormData(prev => ({ ...prev, brand: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="form-label">型号 <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="如：雅阁、凯美瑞"
                    value={formData.model}
                    onChange={e => setFormData(prev => ({ ...prev, model: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="form-label">年份 <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="如：2020"
                    value={formData.year}
                    onChange={e => setFormData(prev => ({ ...prev, year: parseInt(e.target.value) || 0 }))}
                  />
                </div>
                <div>
                  <label className="form-label">里程（公里）</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="如：35000"
                    value={formData.mileage}
                    onChange={e => setFormData(prev => ({ ...prev, mileage: parseInt(e.target.value) || 0 }))}
                  />
                </div>
                <div>
                  <label className="form-label">颜色</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="如：白色、黑色"
                    value={formData.color}
                    onChange={e => setFormData(prev => ({ ...prev, color: e.target.value }))}
                  />
                </div>
                <div>
                  <label className="form-label">收购价（元） <span className="text-red-500">*</span></label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="如：120000"
                    value={formData.intakePrice}
                    onChange={e => setFormData(prev => ({ ...prev, intakePrice: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
                <div>
                  <label className="form-label">预估市场价（元）</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="如：145000"
                    value={formData.estimatedMarketPrice}
                    onChange={e => setFormData(prev => ({ ...prev, estimatedMarketPrice: parseFloat(e.target.value) || 0 }))}
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === 'defects' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">缺陷清单</h2>
                <button
                  onClick={addDefect}
                  className="btn-secondary flex items-center space-x-2"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  <span>添加缺陷</span>
                </button>
              </div>

              {formData.defects.length === 0 ? (
                <EmptyState
                  title="暂无缺陷记录"
                  description="点击上方按钮添加车辆缺陷记录，或直接进入下一步"
                  icon={
                    <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                    </svg>
                  }
                />
              ) : (
                <div className="space-y-4">
                  {formData.defects.map((defect, index) => (
                    <div key={defect.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <span className="bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full">
                            缺陷 #{index + 1}
                          </span>
                          <span
                            className={`text-sm font-medium px-3 py-1 rounded-full ${
                              SEVERITY_OPTIONS.find(s => s.value === defect.severity)?.color || 'bg-gray-100 text-gray-800'
                            }`}
                          >
                            {defect.severity}
                          </span>
                        </div>
                        <button
                          onClick={() => removeDefect(index)}
                          className="text-red-500 hover:text-red-700"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                          <label className="form-label">分类</label>
                          <select
                            className="form-input"
                            value={defect.category}
                            onChange={e => updateDefect(index, 'category', e.target.value)}
                          >
                            {DEFECT_CATEGORIES.map(cat => (
                              <option key={cat} value={cat}>{cat}</option>
                            ))}
                          </select>
                        </div>
                        <div className="md:col-span-2">
                          <label className="form-label">描述</label>
                          <input
                            type="text"
                            className="form-input"
                            placeholder="描述缺陷情况"
                            value={defect.description}
                            onChange={e => updateDefect(index, 'description', e.target.value)}
                          />
                        </div>
                        <div>
                          <label className="form-label">严重程度</label>
                          <select
                            className="form-input"
                            value={defect.severity}
                            onChange={e => updateDefect(index, 'severity', e.target.value)}
                          >
                            {SEVERITY_OPTIONS.map(opt => (
                              <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="form-label">预估修复费用（元）</label>
                          <input
                            type="number"
                            className="form-input"
                            placeholder="预估费用"
                            value={defect.estimatedCost}
                            onChange={e => updateDefect(index, 'estimatedCost', parseFloat(e.target.value) || 0)}
                          />
                        </div>
                        <div className="flex items-center">
                          <label className="flex items-center space-x-2 cursor-pointer">
                            <input
                              type="checkbox"
                              className="w-4 h-4 text-blue-600 rounded"
                              checked={defect.isFixed}
                              onChange={e => updateDefect(index, 'isFixed', e.target.checked)}
                            />
                            <span className="text-sm text-gray-700">已修复</span>
                          </label>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {formData.defects.length > 0 && (
                <div className="bg-blue-50 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-blue-800">缺陷预估总费用</span>
                    <span className="text-lg font-bold text-blue-600">
                      ¥{formData.defects.reduce((sum, d) => sum + d.estimatedCost, 0).toLocaleString()}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {currentStep === 'images' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900">图片上传</h2>
              <EmptyState
                title="图片上传功能"
                description="此处支持车辆照片上传，包括外观、内饰、缺陷细节等图片。实际使用时可集成云存储服务。"
                icon={
                  <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                }
              />
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:border-blue-500 transition-colors">
                <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <p className="text-gray-500">拖拽图片到此处或点击上传</p>
                <p className="text-sm text-gray-400 mt-1">支持 JPG、PNG 格式，单张不超过 10MB</p>
              </div>
            </div>
          )}

          {currentStep === 'preparation' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900">整备项目</h2>
              <p className="text-sm text-gray-500">勾选需要的整备项目，可调整预估费用</p>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {formData.preparationItems.map((item, index) => (
                  <div
                    key={item.id}
                    className={`border rounded-lg p-4 transition-all cursor-pointer ${
                      item.isCompleted
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => togglePreparationItem(index)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        <input
                          type="checkbox"
                          checked={item.isCompleted}
                          onChange={() => togglePreparationItem(index)}
                          className="mt-1 w-5 h-5 text-blue-600 rounded"
                          onClick={e => e.stopPropagation()}
                        />
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className={`text-sm font-medium ${item.isCompleted ? 'text-blue-700' : 'text-gray-700'}`}>
                              {item.name}
                            </span>
                            <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                              {item.category}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center space-x-4">
                      <div className="flex-1">
                        <label className="text-xs text-gray-500">预估费用（元）</label>
                        <input
                          type="number"
                          value={item.estimatedCost}
                          onChange={e => {
                            e.stopPropagation();
                            updatePreparationItem(index, 'estimatedCost', parseFloat(e.target.value) || 0);
                          }}
                          onClick={e => e.stopPropagation()}
                          className="form-input text-sm h-8"
                        />
                      </div>
                      {item.isCompleted && (
                        <div className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-medium">
                          已选
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-6 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 text-sm">整备项目预估总费用</p>
                    <p className="text-3xl font-bold mt-1">
                      ¥{getTotalEstimatedCost().toLocaleString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-blue-100 text-sm">已选项目数</p>
                    <p className="text-3xl font-bold mt-1">
                      {formData.preparationItems.filter(i => i.isCompleted).length}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentStep === 'review' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold text-gray-900">确认提交</h2>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="card">
                  <h3 className="font-semibold text-gray-900 mb-4">车辆信息</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">VIN码</span>
                      <span className="font-medium">{formData.vin}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">车牌号</span>
                      <span className="font-medium">{formData.licensePlate || '-'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">品牌型号</span>
                      <span className="font-medium">{formData.brand} {formData.model}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">年份/里程</span>
                      <span className="font-medium">{formData.year}年 / {formData.mileage.toLocaleString()}公里</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">收购价</span>
                      <span className="font-medium text-lg text-blue-600">¥{formData.intakePrice.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">预估市场价</span>
                      <span className="font-medium">¥{formData.estimatedMarketPrice.toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div className="card">
                  <h3 className="font-semibold text-gray-900 mb-4">成本汇总</h3>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-500">车辆收购价</span>
                      <span className="font-medium">¥{formData.intakePrice.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">缺陷修复预估</span>
                      <span className="font-medium">
                        ¥{formData.defects.reduce((sum, d) => sum + d.estimatedCost, 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">整备项目预估</span>
                      <span className="font-medium">
                        ¥{formData.preparationItems.filter(i => i.isCompleted).reduce((sum, i) => sum + i.estimatedCost, 0).toLocaleString()}
                      </span>
                    </div>
                    <hr className="my-3" />
                    <div className="flex justify-between text-lg">
                      <span className="font-semibold text-gray-700">总成本预估</span>
                      <span className="font-bold text-red-600">
                        ¥{(formData.intakePrice + getTotalEstimatedCost()).toLocaleString()}
                      </span>
                    </div>
                    {formData.estimatedMarketPrice > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-500">预估利润</span>
                        <span className={`font-bold text-lg ${
                          formData.estimatedMarketPrice - formData.intakePrice - getTotalEstimatedCost() >= 0
                            ? 'text-green-600'
                            : 'text-red-600'
                        }`}>
                          ¥{(formData.estimatedMarketPrice - formData.intakePrice - getTotalEstimatedCost()).toLocaleString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {formData.defects.length > 0 && (
                <div className="card">
                  <h3 className="font-semibold text-gray-900 mb-4">缺陷记录（{formData.defects.length}项）</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {formData.defects.map((defect, index) => (
                      <div key={defect.id} className="border border-gray-200 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-900">
                            {defect.category} - {defect.description || '无描述'}
                          </span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${
                              SEVERITY_OPTIONS.find(s => s.value === defect.severity)?.color || 'bg-gray-100'
                            }`}
                          >
                            {defect.severity}
                          </span>
                        </div>
                        <div className="text-sm text-gray-500">
                          预估费用：¥{defect.estimatedCost.toLocaleString()}
                          {defect.isFixed && ' (已修复)'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {formData.preparationItems.filter(i => i.isCompleted).length > 0 && (
                <div className="card">
                  <h3 className="font-semibold text-gray-900 mb-4">
                    整备项目（{formData.preparationItems.filter(i => i.isCompleted).length}项）
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {formData.preparationItems
                      .filter(i => i.isCompleted)
                      .map(item => (
                        <div key={item.id} className="bg-blue-50 rounded-lg p-3">
                          <div className="text-sm font-medium text-blue-900">{item.name}</div>
                          <div className="text-xs text-blue-600 mt-1">
                            ¥{item.estimatedCost.toLocaleString()}
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
            <button
              onClick={handlePrevStep}
              disabled={currentStep === 'vehicle-info'}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              上一步
            </button>
            
            <div className="flex items-center space-x-3">
              <button
                onClick={() => setShowForm(false)}
                className="btn-secondary"
              >
                取消
              </button>
              
              {currentStep === 'review' ? (
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? '提交中...' : '确认入库'}
                </button>
              ) : (
                <button
                  onClick={handleNextStep}
                  className="btn-primary"
                >
                  下一步
                </button>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="card">
          {vehicles.length === 0 ? (
            <EmptyState
              title="暂无车辆记录"
              description="点击上方按钮开始录入第一辆车"
              action={
                <button
                  onClick={() => setShowForm(true)}
                  className="btn-primary"
                >
                  新增入库
                </button>
              }
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">车辆信息</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">VIN/车牌</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">年份/里程</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">收购价</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">状态</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">整备成本</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {vehicles.map(vehicle => {
                    const prepCost = vehicle.preparationItems
                      .filter(i => i.isCompleted)
                      .reduce((sum, i) => sum + Number(i.actualCost || i.estimatedCost), 0);
                    const defectCost = vehicle.defects
                      .filter(d => d.isFixed)
                      .reduce((sum, d) => sum + Number(d.estimatedCost), 0);
                    const totalPrepCost = prepCost + defectCost;

                    return (
                      <tr key={vehicle.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-3">
                            {vehicle.images.length > 0 ? (
                              <img
                                src={vehicle.images[0].url}
                                alt={vehicle.brand}
                                className="w-16 h-12 object-cover rounded"
                              />
                            ) : (
                              <div className="w-16 h-12 bg-gray-100 rounded flex items-center justify-center">
                                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                </svg>
                              </div>
                            )}
                            <div>
                              <div className="font-medium text-gray-900">
                                {vehicle.brand} {vehicle.model}
                              </div>
                              <div className="text-sm text-gray-500">
                                {vehicle.color}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="text-sm font-mono text-gray-600">{vehicle.vin}</div>
                          <div className="text-sm text-gray-500">{vehicle.licensePlate || '-'}</div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="text-sm text-gray-900">{vehicle.year}年</div>
                          <div className="text-sm text-gray-500">{vehicle.mileage.toLocaleString()} 公里</div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="text-sm font-medium text-gray-900">
                            ¥{Number(vehicle.intakePrice).toLocaleString()}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                              STATUS_COLORS[vehicle.status]
                            }`}
                          >
                            {STATUS_LABELS[vehicle.status]}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="text-sm font-medium text-orange-600">
                            ¥{totalPrepCost.toLocaleString()}
                          </div>
                          <div className="text-xs text-gray-500">
                            {vehicle.preparationItems.filter(i => i.isCompleted).length} 项
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-2">
                            <Link
                              href={`/profit?vehicleId=${vehicle.id}`}
                              className="text-blue-600 hover:text-blue-800 text-sm"
                            >
                              查看详情
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
