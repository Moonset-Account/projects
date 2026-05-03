'use client';

import { useState, useEffect } from 'react';
import { Phone, TestCategory, TEST_CATEGORIES, CONDITION_GRADES, DEFECT_LEVELS, ConditionGrade, DefectLevel } from '@/types';
import StepIndicator from '@/components/ui/StepIndicator';
import { Upload, X, Check } from 'lucide-react';

interface InspectionFormProps {
  phone: Phone;
  onSubmit: (data: any) => void;
  onBack: () => void;
  isLoading?: boolean;
}

const steps = ['基本信息', '外观照片', '功能测试', '成色评估'];

export default function InspectionForm({ phone, onSubmit, onBack, isLoading }: InspectionFormProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    conditionGrade: 'A' as ConditionGrade,
    defectLevel: 'NONE' as DefectLevel,
    estimatedValue: (phone.purchasePrice * 1.1).toFixed(2),
    notes: '',
    photos: [] as string[],
    tests: [] as { category: TestCategory; name: string; passed: boolean; notes?: string }[],
  });

  useEffect(() => {
    if (phone.inspection) {
      const inspection = phone.inspection as any;
      setFormData(prev => ({
        ...prev,
        conditionGrade: inspection.conditionGrade || 'A',
        defectLevel: inspection.defectLevel || 'NONE',
        estimatedValue: inspection.estimatedValue?.toString() || prev.estimatedValue,
        notes: inspection.notes || '',
        photos: inspection.photos || [],
        tests: inspection.tests || [],
      }));
    }

    const tests: { category: TestCategory; name: string; passed: boolean }[] = [];
    TEST_CATEGORIES.forEach(cat => {
      cat.items.forEach(item => {
        const existingTest = phone.inspection?.tests?.find((t: any) => t.name === item);
        tests.push({
          category: cat.category,
          name: item,
          passed: existingTest?.passed || false,
        });
      });
    });
    
    if (formData.tests.length === 0) {
      setFormData(prev => ({ ...prev, tests }));
    }
  }, [phone]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setFormData(prev => ({
            ...prev,
            photos: [...prev.photos, reader.result as string],
          }));
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removePhoto = (index: number) => {
    setFormData(prev => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index),
    }));
  };

  const toggleTest = (category: TestCategory, name: string) => {
    setFormData(prev => ({
      ...prev,
      tests: prev.tests.map(test =>
        test.category === category && test.name === name
          ? { ...test, passed: !test.passed }
          : test
      ),
    }));
  };

  const getCategoryPassRate = (category: TestCategory) => {
    const categoryTests = formData.tests.filter(t => t.category === category);
    if (categoryTests.length === 0) return 100;
    const passed = categoryTests.filter(t => t.passed).length;
    return Math.round((passed / categoryTests.length) * 100);
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return true;
      case 1:
        return true;
      case 2:
        return formData.tests.length > 0;
      case 3:
        return formData.estimatedValue && parseFloat(formData.estimatedValue) > 0;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = () => {
    onSubmit({
      phoneId: phone.id,
      ...formData,
      estimatedValue: parseFloat(formData.estimatedValue),
    });
  };

  const renderStep0 = () => (
    <div className="space-y-6">
      <div className="card-body">
        <h3 className="font-semibold text-gray-900 mb-4">手机基本信息</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-500">品牌型号</p>
            <p className="font-medium">{phone.brand} {phone.model}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">存储容量</p>
            <p className="font-medium">{phone.storage || '未填写'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">颜色</p>
            <p className="font-medium">{phone.color || '未填写'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">IMEI</p>
            <p className="font-medium font-mono">{phone.imei}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">收购价格</p>
            <p className="font-medium text-primary-600">¥{phone.purchasePrice.toFixed(2)}</p>
          </div>
        </div>
      </div>
      <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
        <p className="text-sm text-primary-700">
          提示：请确认手机信息无误后，进入下一步上传外观照片。
        </p>
      </div>
    </div>
  );

  const renderStep1 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold text-gray-900 mb-2">外观照片</h3>
        <p className="text-sm text-gray-500 mb-4">
          请上传手机正面、背面、侧面等多角度照片，用于记录成色状态
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-primary-500 hover:bg-primary-50 transition-colors">
            <Upload className="w-8 h-8 text-gray-400 mb-2" />
            <span className="text-sm text-gray-500">点击上传</span>
            <input
              type="file"
              className="hidden"
              accept="image/*"
              multiple
              onChange={handlePhotoUpload}
            />
          </label>
          {formData.photos.map((photo, index) => (
            <div key={index} className="relative group">
              <img
                src={photo}
                alt={`Photo ${index + 1}`}
                className="w-full h-32 object-cover rounded-lg"
              />
              <button
                type="button"
                onClick={() => removePhoto(index)}
                className="absolute top-2 right-2 p-1 bg-white rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          ))}
        </div>
      </div>
      {formData.photos.length > 0 && (
        <div className="bg-success-50 border border-success-200 rounded-lg p-4">
          <p className="text-sm text-success-700 flex items-center gap-2">
            <Check className="w-4 h-4" />
            已上传 {formData.photos.length} 张照片
          </p>
        </div>
      )}
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold text-gray-900 mb-2">功能测试</h3>
        <p className="text-sm text-gray-500 mb-4">
          逐项测试手机各项功能，勾选通过项
        </p>
      </div>
      {TEST_CATEGORIES.map((category) => {
        const passRate = getCategoryPassRate(category.category);
        const categoryTests = formData.tests.filter(t => t.category === category.category);
        return (
          <div key={category.category} className="card">
            <div className="card-header flex items-center justify-between">
              <div>
                <h4 className="font-medium text-gray-900">{category.label}</h4>
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        passRate === 100
                          ? 'bg-success-500'
                          : passRate > 0
                          ? 'bg-warning-500'
                          : 'bg-danger-500'
                      }`}
                      style={{ width: `${passRate}%` }}
                    />
                  </div>
                  <span className="text-xs text-gray-500">{passRate}%</span>
                </div>
              </div>
            </div>
            <div className="card-body">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {category.items.map((item) => {
                  const test = categoryTests.find(t => t.name === item);
                  const isPassed = test?.passed || false;
                  return (
                    <label
                      key={item}
                      className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        isPassed
                          ? 'bg-success-50 border-success-200'
                          : 'bg-white border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isPassed}
                        onChange={() => toggleTest(category.category, item)}
                        className="checkbox"
                      />
                      <span
                        className={`text-sm ${
                          isPassed ? 'text-success-700 font-medium' : 'text-gray-700'
                        }`}
                      >
                        {item}
                      </span>
                      {isPassed && <Check className="w-4 h-4 text-success-500 ml-auto" />}
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold text-gray-900 mb-2">成色评估</h3>
        <p className="text-sm text-gray-500 mb-4">
          根据手机外观和功能测试结果，评估手机成色等级和缺陷程度
        </p>
      </div>
      <div className="space-y-4">
        <div>
          <label className="label">成色等级</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {CONDITION_GRADES.map((grade) => (
              <button
                key={grade.value}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, conditionGrade: grade.value }))}
                className={`p-3 rounded-lg border-2 transition-all text-left ${
                  formData.conditionGrade === grade.value
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <p className="font-medium text-sm">{grade.label}</p>
                <p className="text-xs text-gray-500 mt-1">
                  {(grade.discount * 100).toFixed(0)}% 市场价
                </p>
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="label">缺陷等级</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {DEFECT_LEVELS.map((level) => (
              <button
                key={level.value}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, defectLevel: level.value }))}
                className={`p-3 rounded-lg border-2 transition-all text-left ${
                  formData.defectLevel === level.value
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <p className="font-medium text-sm">{level.label}</p>
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="label">预估售价 (¥)</label>
          <input
            type="number"
            value={formData.estimatedValue}
            onChange={(e) => setFormData(prev => ({ ...prev, estimatedValue: e.target.value }))}
            className="input text-lg font-semibold"
            min="0"
            step="0.01"
          />
        </div>
        <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
          <div>
            <p className="text-xs text-gray-500">收购价</p>
            <p className="text-lg font-semibold text-gray-900">
              ¥{phone.purchasePrice.toFixed(0)}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">预估价</p>
            <p className="text-lg font-semibold text-primary-600">
              ¥{parseFloat(formData.estimatedValue || '0').toFixed(0)}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">预估利润</p>
            <p className={`text-lg font-semibold ${
              parseFloat(formData.estimatedValue || '0') - phone.purchasePrice >= 0
                ? 'text-success-600'
                : 'text-danger-600'
            }`}>
              ¥{(parseFloat(formData.estimatedValue || '0') - phone.purchasePrice).toFixed(0)}
            </p>
          </div>
        </div>
        <div>
          <label className="label">备注说明</label>
          <textarea
            value={formData.notes}
            onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
            placeholder="记录手机特殊情况、缺陷描述等..."
            className="input h-24 resize-none"
          />
        </div>
      </div>
    </div>
  );

  const renderStepContent = () => {
    switch (currentStep) {
      case 0:
        return renderStep0();
      case 1:
        return renderStep1();
      case 2:
        return renderStep2();
      case 3:
        return renderStep3();
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={onBack}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <div>
          <h2 className="text-xl font-bold text-gray-900">手机质检</h2>
          <p className="text-sm text-gray-500">{phone.brand} {phone.model} · {phone.imei}</p>
        </div>
      </div>

      <StepIndicator steps={steps} currentStep={currentStep} />

      <div className="card">
        {renderStepContent()}
      </div>

      <div className="flex justify-between">
        <button
          onClick={handlePrev}
          disabled={currentStep === 0 || isLoading}
          className="btn-secondary"
        >
          上一步
        </button>
        {currentStep === steps.length - 1 ? (
          <button
            onClick={handleSubmit}
            disabled={!canProceed() || isLoading}
            className="btn-primary"
          >
            {isLoading ? '提交中...' : '完成质检'}
          </button>
        ) : (
          <button
            onClick={handleNext}
            disabled={!canProceed()}
            className="btn-primary"
          >
            下一步
          </button>
        )}
      </div>
    </div>
  );
}
