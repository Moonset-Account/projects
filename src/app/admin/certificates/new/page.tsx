'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Loading from '@/components/ui/Loading';
import ErrorState from '@/components/ui/ErrorState';
import { generateId } from '@/lib/utils';
import { CertificateStatus, CertificateTemplate } from '@prisma/client';

interface InspectionPointForm {
  id: string;
  name: string;
  description: string;
  result: string;
  isPass: boolean | null;
  orderIndex: number;
  images: InspectionImageForm[];
}

interface InspectionImageForm {
  id: string;
  imageUrl: string;
  thumbnailUrl: string;
  caption: string;
  annotations: ImageAnnotationForm[];
}

interface ImageAnnotationForm {
  id: string;
  x: number;
  y: number;
  width: number | null;
  height: number | null;
  text: string;
  color: string;
}

const steps = [
  { id: 'basic', label: '基本信息', description: '填写商品基本信息' },
  { id: 'inspection', label: '鉴定点录入', description: '添加鉴定点和照片' },
  { id: 'conclusion', label: '鉴定意见', description: '汇总鉴定意见' },
  { id: 'preview', label: '预览确认', description: '预览证书并提交' },
];

const defaultTemplates = [
  {
    id: 'default',
    name: '标准证书模板',
    description: '适用于所有奢侈品的标准模板',
    layout: { showLogo: true, showWatermark: true, showQRCode: true },
    isActive: true,
  },
  {
    id: 'premium',
    name: '高级证书模板',
    description: '包含更多详细信息的高级模板',
    layout: { showLogo: true, showWatermark: true, showQRCode: true, showDetails: true },
    isActive: true,
  },
];

export default function NewCertificatePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [templates, setTemplates] = useState<CertificateTemplate[]>([]);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    itemBrand: '',
    itemModel: '',
    itemSerialNumber: '',
    itemCategory: '',
    itemDescription: '',
    templateId: 'default',
    watermarkText: '鉴定证书',
    status: CertificateStatus.PENDING,
    overallConclusion: '',
    inspectionPoints: [] as InspectionPointForm[],
  });

  const [selectedTemplate, setSelectedTemplate] = useState(defaultTemplates[0]);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const res = await fetch('/api/templates');
      const data = await res.json();
      if (data.success && data.data.length > 0) {
        setTemplates(data.data);
      }
    } catch (err) {
      console.error('Failed to fetch templates');
    }
  };

  const updateFormData = (field: string, value: unknown) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const addInspectionPoint = () => {
    const newPoint: InspectionPointForm = {
      id: generateId(),
      name: '',
      description: '',
      result: '',
      isPass: null,
      orderIndex: formData.inspectionPoints.length,
      images: [],
    };
    updateFormData('inspectionPoints', [...formData.inspectionPoints, newPoint]);
  };

  const updateInspectionPoint = (pointId: string, field: string, value: unknown) => {
    const updatedPoints = formData.inspectionPoints.map((point) =>
      point.id === pointId ? { ...point, [field]: value } : point
    );
    updateFormData('inspectionPoints', updatedPoints);
  };

  const removeInspectionPoint = (pointId: string) => {
    const updatedPoints = formData.inspectionPoints
      .filter((point) => point.id !== pointId)
      .map((point, index) => ({ ...point, orderIndex: index }));
    updateFormData('inspectionPoints', updatedPoints);
  };

  const addImage = (pointId: string) => {
    const updatedPoints = formData.inspectionPoints.map((point) => {
      if (point.id === pointId) {
        const newImage: InspectionImageForm = {
          id: generateId(),
          imageUrl: 'https://picsum.photos/400/300',
          thumbnailUrl: 'https://picsum.photos/200/150',
          caption: '',
          annotations: [],
        };
        return { ...point, images: [...point.images, newImage] };
      }
      return point;
    });
    updateFormData('inspectionPoints', updatedPoints);
  };

  const removeImage = (pointId: string, imageId: string) => {
    const updatedPoints = formData.inspectionPoints.map((point) => {
      if (point.id === pointId) {
        return { ...point, images: point.images.filter((img) => img.id !== imageId) };
      }
      return point;
    });
    updateFormData('inspectionPoints', updatedPoints);
  };

  const addAnnotation = (pointId: string, imageId: string) => {
    const updatedPoints = formData.inspectionPoints.map((point) => {
      if (point.id === pointId) {
        const updatedImages = point.images.map((img) => {
          if (img.id === imageId) {
            const newAnnotation: ImageAnnotationForm = {
              id: generateId(),
              x: 50,
              y: 50,
              width: null,
              height: null,
              text: '批注',
              color: '#EF4444',
            };
            return { ...img, annotations: [...img.annotations, newAnnotation] };
          }
          return img;
        });
        return { ...point, images: updatedImages };
      }
      return point;
    });
    updateFormData('inspectionPoints', updatedPoints);
  };

  const removeAnnotation = (pointId: string, imageId: string, annotationId: string) => {
    const updatedPoints = formData.inspectionPoints.map((point) => {
      if (point.id === pointId) {
        const updatedImages = point.images.map((img) => {
          if (img.id === imageId) {
            return { ...img, annotations: img.annotations.filter((a) => a.id !== annotationId) };
          }
          return img;
        });
        return { ...point, images: updatedImages };
      }
      return point;
    });
    updateFormData('inspectionPoints', updatedPoints);
  };

  const updateAnnotation = (
    pointId: string,
    imageId: string,
    annotationId: string,
    field: string,
    value: unknown
  ) => {
    const updatedPoints = formData.inspectionPoints.map((point) => {
      if (point.id === pointId) {
        const updatedImages = point.images.map((img) => {
          if (img.id === imageId) {
            const updatedAnnotations = img.annotations.map((a) =>
              a.id === annotationId ? { ...a, [field]: value } : a
            );
            return { ...img, annotations: updatedAnnotations };
          }
          return img;
        });
        return { ...point, images: updatedImages };
      }
      return point;
    });
    updateFormData('inspectionPoints', updatedPoints);
  };

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return formData.itemBrand.trim() !== '';
      case 1:
        return formData.inspectionPoints.length > 0 &&
          formData.inspectionPoints.every((p) => p.name.trim() !== '');
      case 2:
        return true;
      case 3:
        return true;
      default:
        return true;
    }
  };

  const handleSubmit = async () => {
    setSaving(true);
    setError(null);

    try {
      const payload = {
        ...formData,
        appraisalDate: new Date().toISOString(),
      };

      const res = await fetch('/api/certificates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        router.push('/admin/certificates');
      } else {
        setError(data.error || '创建证书失败');
      }
    } catch (err) {
      setError('网络错误，请稍后重试');
    } finally {
      setSaving(false);
    }
  };

  const allTemplates = templates.length > 0 ? templates : defaultTemplates;

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8">
        <Loading message="加载中..." />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">新建鉴定证书</h1>
        <p className="text-gray-500 mt-1">按照步骤完成奢侈品鉴定证书的创建</p>
      </div>

      <div className="mb-8">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <div key={step.id} className="flex items-center">
              <div className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm ${
                    index < currentStep
                      ? 'bg-green-500 text-white'
                      : index === currentStep
                      ? 'bg-luxury-gold text-white'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {index < currentStep ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    index + 1
                  )}
                </div>
                <span className={`mt-2 text-xs font-medium ${
                  index === currentStep ? 'text-luxury-gold' : 'text-gray-500'
                }`}>
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div className={`w-16 sm:w-24 h-1 mx-2 ${
                  index < currentStep ? 'bg-green-500' : 'bg-gray-200'
                }`} />
              )}
            </div>
          ))}
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600">{error}</p>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm p-6">
        {currentStep === 0 && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-gray-800 border-b pb-3">商品基本信息</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  品牌 <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.itemBrand}
                  onChange={(e) => updateFormData('itemBrand', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-luxury-gold focus:border-transparent"
                >
                  <option value="">请选择品牌</option>
                  <option value="Louis Vuitton">Louis Vuitton</option>
                  <option value="Gucci">Gucci</option>
                  <option value="Chanel">Chanel</option>
                  <option value="Hermes">Hermes</option>
                  <option value="Rolex">Rolex</option>
                  <option value="Omega">Omega</option>
                  <option value="Cartier">Cartier</option>
                  <option value="Prada">Prada</option>
                  <option value="其他">其他</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">型号</label>
                <input
                  type="text"
                  value={formData.itemModel}
                  onChange={(e) => updateFormData('itemModel', e.target.value)}
                  placeholder="例如：Speedy 25"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-luxury-gold focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">序列号</label>
                <input
                  type="text"
                  value={formData.itemSerialNumber}
                  onChange={(e) => updateFormData('itemSerialNumber', e.target.value)}
                  placeholder="商品序列号或编号"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-luxury-gold focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">类别</label>
                <select
                  value={formData.itemCategory}
                  onChange={(e) => updateFormData('itemCategory', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-luxury-gold focus:border-transparent"
                >
                  <option value="">请选择类别</option>
                  <option value="包包">包包</option>
                  <option value="手表">手表</option>
                  <option value="珠宝">珠宝</option>
                  <option value="服饰">服饰</option>
                  <option value="鞋履">鞋履</option>
                  <option value="配饰">配饰</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">商品描述</label>
              <textarea
                value={formData.itemDescription}
                onChange={(e) => updateFormData('itemDescription', e.target.value)}
                placeholder="描述商品的外观、材质、配件等信息..."
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-luxury-gold focus:border-transparent"
              />
            </div>

            <h2 className="text-lg font-semibold text-gray-800 border-b pb-3 mt-8">证书设置</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">证书模板</label>
                <select
                  value={formData.templateId}
                  onChange={(e) => {
                    updateFormData('templateId', e.target.value);
                    const template = allTemplates.find((t) => t.id === e.target.value);
                    if (template) setSelectedTemplate(template as unknown as typeof selectedTemplate);
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-luxury-gold focus:border-transparent"
                >
                  {allTemplates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-gray-500">
                  {selectedTemplate?.description}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">水印文字</label>
                <input
                  type="text"
                  value={formData.watermarkText}
                  onChange={(e) => updateFormData('watermarkText', e.target.value)}
                  placeholder="鉴定证书"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-luxury-gold focus:border-transparent"
                />
              </div>
            </div>
          </div>
        )}

        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-semibold text-gray-800">鉴定点录入</h2>
              <button
                onClick={addInspectionPoint}
                className="inline-flex items-center px-4 py-2 bg-luxury-gold text-white rounded-lg hover:bg-yellow-600 transition-colors text-sm"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                添加鉴定点
              </button>
            </div>

            {formData.inspectionPoints.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-gray-500">还没有添加任何鉴定点</p>
                <p className="text-sm text-gray-400 mt-1">点击"添加鉴定点"按钮开始录入</p>
              </div>
            ) : (
              <div className="space-y-6">
                {formData.inspectionPoints.map((point, index) => (
                  <div key={point.id} className="border border-gray-200 rounded-lg p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center">
                        <span className="w-8 h-8 bg-luxury-gold text-white rounded-full flex items-center justify-center text-sm font-semibold mr-3">
                          {index + 1}
                        </span>
                        <div className="flex-1">
                          <input
                            type="text"
                            value={point.name}
                            onChange={(e) => updateInspectionPoint(point.id, 'name', e.target.value)}
                            placeholder="鉴定点名称（如：LOGO刻印）"
                            className="w-full text-lg font-semibold border-none focus:ring-0 p-0"
                          />
                        </div>
                      </div>
                      <button
                        onClick={() => removeInspectionPoint(point.id)}
                        className="text-red-500 hover:text-red-700 p-2"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">鉴定说明</label>
                        <textarea
                          value={point.description}
                          onChange={(e) => updateInspectionPoint(point.id, 'description', e.target.value)}
                          placeholder="该鉴定点的鉴定要点说明..."
                          rows={2}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-luxury-gold focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">鉴定结果</label>
                        <textarea
                          value={point.result}
                          onChange={(e) => updateInspectionPoint(point.id, 'result', e.target.value)}
                          placeholder="具体鉴定结果描述..."
                          rows={2}
                          className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-luxury-gold focus:border-transparent"
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-4 mb-4">
                      <label className="text-sm font-medium text-gray-700">鉴定结论：</label>
                      <div className="flex gap-3">
                        <label className="inline-flex items-center">
                          <input
                            type="radio"
                            name={`pass-${point.id}`}
                            checked={point.isPass === true}
                            onChange={() => updateInspectionPoint(point.id, 'isPass', true)}
                            className="mr-2"
                          />
                          <span className="text-green-600">通过</span>
                        </label>
                        <label className="inline-flex items-center">
                          <input
                            type="radio"
                            name={`pass-${point.id}`}
                            checked={point.isPass === false}
                            onChange={() => updateInspectionPoint(point.id, 'isPass', false)}
                            className="mr-2"
                          />
                          <span className="text-red-600">不通过</span>
                        </label>
                        <label className="inline-flex items-center">
                          <input
                            type="radio"
                            name={`pass-${point.id}`}
                            checked={point.isPass === null}
                            onChange={() => updateInspectionPoint(point.id, 'isPass', null)}
                            className="mr-2"
                          />
                          <span className="text-gray-500">待定</span>
                        </label>
                      </div>
                    </div>

                    <div className="border-t pt-4">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-sm font-medium text-gray-700">鉴定照片</h3>
                        <button
                          onClick={() => addImage(point.id)}
                          className="inline-flex items-center px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                        >
                          <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                          添加照片
                        </button>
                      </div>

                      {point.images.length === 0 ? (
                        <p className="text-sm text-gray-400 text-center py-4">暂无照片</p>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                          {point.images.map((image) => (
                            <div key={image.id} className="relative group">
                              <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden relative">
                                <img
                                  src={image.imageUrl}
                                  alt={image.caption || '鉴定照片'}
                                  className="w-full h-full object-cover"
                                />
                                {image.annotations.length > 0 && (
                                  <div className="absolute inset-0 pointer-events-none">
                                    {image.annotations.map((annotation) => (
                                      <div
                                        key={annotation.id}
                                        className="absolute"
                                        style={{
                                          left: `${annotation.x}%`,
                                          top: `${annotation.y}%`,
                                        }}
                                      >
                                        <div
                                          className="w-4 h-4 rounded-full border-2"
                                          style={{ backgroundColor: annotation.color, borderColor: 'white' }}
                                        />
                                      </div>
                                    ))}
                                  </div>
                                )}
                                <button
                                  onClick={() => removeImage(point.id, image.id)}
                                  className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                  </svg>
                                </button>
                              </div>
                              <input
                                type="text"
                                value={image.caption}
                                placeholder="照片说明..."
                                className="mt-2 w-full text-sm border border-gray-300 rounded px-2 py-1 focus:ring-1 focus:ring-luxury-gold"
                              />
                              <div className="mt-2">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="text-xs text-gray-500">批注 ({image.annotations.length})</span>
                                  <button
                                    onClick={() => addAnnotation(point.id, image.id)}
                                    className="text-xs text-luxury-gold hover:text-yellow-600"
                                  >
                                    + 添加批注
                                  </button>
                                </div>
                                {image.annotations.length > 0 && (
                                  <div className="space-y-1">
                                    {image.annotations.map((annotation) => (
                                      <div key={annotation.id} className="flex items-center gap-2 text-xs">
                                        <input
                                          type="color"
                                          value={annotation.color}
                                          onChange={(e) =>
                                            updateAnnotation(point.id, image.id, annotation.id, 'color', e.target.value)
                                          }
                                          className="w-5 h-5 rounded cursor-pointer"
                                        />
                                        <input
                                          type="text"
                                          value={annotation.text}
                                          onChange={(e) =>
                                            updateAnnotation(point.id, image.id, annotation.id, 'text', e.target.value)
                                          }
                                          placeholder="批注内容"
                                          className="flex-1 text-xs border border-gray-200 rounded px-1.5 py-0.5"
                                        />
                                        <button
                                          onClick={() => removeAnnotation(point.id, image.id, annotation.id)}
                                          className="text-red-500 hover:text-red-700"
                                        >
                                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                          </svg>
                                        </button>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-gray-800 border-b pb-3">鉴定意见汇总</h2>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">整体鉴定结论</label>
              <select
                value={formData.status}
                onChange={(e) => updateFormData('status', e.target.value as CertificateStatus)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-luxury-gold focus:border-transparent"
              >
                <option value={CertificateStatus.PENDING}>待审核</option>
                <option value={CertificateStatus.AUTHENTIC}>正品</option>
                <option value={CertificateStatus.FAKE}>仿品</option>
                <option value={CertificateStatus.REVOKED}>已撤销</option>
              </select>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">鉴定意见</label>
              <textarea
                value={formData.overallConclusion}
                onChange={(e) => updateFormData('overallConclusion', e.target.value)}
                placeholder="详细描述整体鉴定意见..."
                rows={6}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-luxury-gold focus:border-transparent"
              />
            </div>

            {formData.inspectionPoints.length > 0 && (
              <div>
                <h3 className="text-md font-semibold text-gray-800 mb-3">鉴定点摘要</h3>
                <div className="space-y-3">
                  {formData.inspectionPoints.map((point, index) => (
                    <div key={point.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold ${
                          point.isPass === true
                            ? 'bg-green-100 text-green-700'
                            : point.isPass === false
                            ? 'bg-red-100 text-red-700'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {point.isPass === true ? '✓' : point.isPass === false ? '✗' : '?'}
                      </span>
                      <div className="flex-1">
                        <div className="font-medium text-gray-800">
                          {index + 1}. {point.name || '未命名鉴定点'}
                        </div>
                        {point.result && (
                          <p className="text-sm text-gray-600 mt-1">{point.result}</p>
                        )}
                        {point.images.length > 0 && (
                          <span className="text-xs text-gray-400 mt-1 inline-block">
                            {point.images.length} 张照片
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-gray-800 border-b pb-3">证书预览</h2>

            <div className="border-2 border-luxury-gold rounded-lg p-8 bg-white certificate-watermark relative">
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-luxury-gold rounded-full mb-4">
                  <span className="text-white text-2xl font-bold">鉴</span>
                </div>
                <h1 className="text-2xl font-bold text-gray-800">奢侈品鉴定证书</h1>
                <p className="text-sm text-gray-500 mt-1">Luxury Authentication Certificate</p>
              </div>

              <div className="border-t border-b border-gray-200 py-4 my-4">
                <div className="text-center">
                  <span className="text-sm text-gray-500">证书编号</span>
                  <div className="text-lg font-mono font-bold text-luxury-gold mt-1">
                    系统自动生成
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <span className="text-sm text-gray-500">品牌</span>
                  <p className="font-medium">{formData.itemBrand || '-'}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-500">型号</span>
                  <p className="font-medium">{formData.itemModel || '-'}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-500">序列号</span>
                  <p className="font-medium">{formData.itemSerialNumber || '-'}</p>
                </div>
                <div>
                  <span className="text-sm text-gray-500">类别</span>
                  <p className="font-medium">{formData.itemCategory || '-'}</p>
                </div>
              </div>

              {formData.itemDescription && (
                <div className="mb-6">
                  <span className="text-sm text-gray-500">商品描述</span>
                  <p className="text-sm mt-1">{formData.itemDescription}</p>
                </div>
              )}

              <div className="border-t border-gray-200 pt-4 mt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-sm text-gray-500">鉴定结论</span>
                    <div className="mt-1">
                      <span
                        className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${
                          formData.status === CertificateStatus.AUTHENTIC
                            ? 'bg-green-100 text-green-700'
                            : formData.status === CertificateStatus.FAKE
                            ? 'bg-red-100 text-red-700'
                            : formData.status === CertificateStatus.REVOKED
                            ? 'bg-gray-100 text-gray-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {formData.status === CertificateStatus.AUTHENTIC
                          ? '正品'
                          : formData.status === CertificateStatus.FAKE
                          ? '仿品'
                          : formData.status === CertificateStatus.REVOKED
                          ? '已撤销'
                          : '待审核'}
                      </span>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="w-24 h-24 bg-gray-100 rounded flex items-center justify-center">
                      <span className="text-xs text-gray-400">二维码预览</span>
                    </div>
                    <span className="text-xs text-gray-400 mt-1 block">扫码验证</span>
                  </div>
                </div>
              </div>

              {formData.overallConclusion && (
                <div className="border-t border-gray-200 pt-4 mt-4">
                  <span className="text-sm text-gray-500">鉴定意见</span>
                  <p className="text-sm mt-1">{formData.overallConclusion}</p>
                </div>
              )}

              <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-5">
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-9xl font-bold text-gray-900 transform -rotate-45">
                    {formData.watermarkText || '鉴定证书'}
                  </span>
                </div>
              </div>
            </div>

            {formData.inspectionPoints.length > 0 && (
              <div>
                <h3 className="text-md font-semibold text-gray-800 mb-3">鉴定点详情 ({formData.inspectionPoints.length} 个)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {formData.inspectionPoints.slice(0, 4).map((point, index) => (
                    <div key={point.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-gray-800">
                          {index + 1}. {point.name || '未命名'}
                        </span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded ${
                            point.isPass === true
                              ? 'bg-green-100 text-green-700'
                              : point.isPass === false
                              ? 'bg-red-100 text-red-700'
                              : 'bg-gray-100 text-gray-500'
                          }`}
                        >
                          {point.isPass === true ? '通过' : point.isPass === false ? '不通过' : '待定'}
                        </span>
                      </div>
                      {point.images.length > 0 && (
                        <div className="flex gap-2 mt-2">
                          {point.images.slice(0, 3).map((img) => (
                            <img
                              key={img.id}
                              src={img.thumbnailUrl || img.imageUrl}
                              alt=""
                              className="w-16 h-12 object-cover rounded"
                            />
                          ))}
                          {point.images.length > 3 && (
                            <span className="text-xs text-gray-400 self-center">
                              +{point.images.length - 3} 张
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-between mt-8 pt-6 border-t">
          <button
            onClick={() => setCurrentStep((prev) => Math.max(0, prev - 1))}
            disabled={currentStep === 0}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            上一步
          </button>

          {currentStep < steps.length - 1 ? (
            <button
              onClick={() => setCurrentStep((prev) => Math.min(steps.length - 1, prev + 1))}
              disabled={!canProceed()}
              className="px-6 py-2 bg-luxury-gold text-white rounded-lg hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              下一步
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={saving}
              className="px-8 py-2 bg-luxury-gold text-white rounded-lg hover:bg-yellow-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-semibold"
            >
              {saving ? '提交中...' : '提交创建'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
