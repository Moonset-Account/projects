import { useState, useEffect } from 'react';
import { Package, Calendar, MapPin, User, Phone, Mail, FileText, DollarSign, Upload, Check, AlertCircle, Clock } from 'lucide-react';
import { Order, Package as PackageType, OrderStatus, ProductionPhase } from '@/types';
import { formatDate, formatPrice, getPhaseOrder, isDateConflicting, cn } from '@/utils';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';

interface OrderFormProps {
  order?: Order;
  packages: PackageType[];
  orders: Order[];
  initialDate?: Date;
  onSubmit: (data: Partial<Order>) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

interface FormErrors {
  clientName?: string;
  clientPhone?: string;
  shootDate?: string;
  packageId?: string;
}

export function OrderForm({
  order,
  packages,
  orders,
  initialDate,
  onSubmit,
  onCancel,
  isLoading = false,
}: OrderFormProps) {
  const [formData, setFormData] = useState({
    clientName: order?.clientName || '',
    clientPhone: order?.clientPhone || '',
    clientEmail: order?.clientEmail || '',
    shootDate: order?.shootDate
      ? formatDate(order.shootDate, 'yyyy-MM-dd')
      : initialDate
      ? formatDate(initialDate, 'yyyy-MM-dd')
      : '',
    shootLocation: order?.shootLocation || '',
    packageId: order?.packageId || '',
    depositAmount: order?.depositAmount?.toString() || '',
    depositPaid: order?.depositPaid || false,
    totalPaid: order?.totalPaid?.toString() || '0',
    notes: order?.notes || '',
    status: order?.status || OrderStatus.PENDING,
    currentPhase: order?.currentPhase || ProductionPhase.BOOKED,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [showSuccess, setShowSuccess] = useState(false);

  const selectedPackage = packages.find((p) => p.id === formData.packageId);
  const selectedDate = formData.shootDate ? new Date(formData.shootDate) : null;
  const hasConflict = selectedDate && isDateConflicting(selectedDate, orders, order?.id);

  useEffect(() => {
    if (selectedPackage && !order) {
      setFormData((prev) => ({
        ...prev,
        depositAmount: (selectedPackage.price * 0.5).toString(),
      }));
    }
  }, [selectedPackage, order]);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.clientName.trim()) {
      newErrors.clientName = '请输入客户姓名';
    }
    if (!formData.clientPhone.trim()) {
      newErrors.clientPhone = '请输入联系电话';
    }
    if (!formData.shootDate) {
      newErrors.shootDate = '请选择拍摄日期';
    }
    if (!formData.packageId) {
      newErrors.packageId = '请选择套餐';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      clientName: formData.clientName.trim(),
      clientPhone: formData.clientPhone.trim(),
      clientEmail: formData.clientEmail.trim() || undefined,
      shootDate: new Date(formData.shootDate),
      shootLocation: formData.shootLocation.trim() || undefined,
      packageId: formData.packageId,
      depositAmount: parseFloat(formData.depositAmount) || 0,
      depositPaid: formData.depositPaid,
      totalPaid: parseFloat(formData.totalPaid) || 0,
      notes: formData.notes.trim() || undefined,
      status: formData.status,
      currentPhase: formData.currentPhase,
    });

    if (!order) {
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }
  };

  const handleInputChange = (field: string, value: string | boolean | number) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const packageOptions = packages.map((p) => ({
    value: p.id,
    label: `${p.name} - ${formatPrice(p.price)}`,
  }));

  const statusOptions = Object.values(OrderStatus).map((s) => ({
    value: s,
    label: {
      [OrderStatus.PENDING]: '待确认',
      [OrderStatus.CONFIRMED]: '已确认',
      [OrderStatus.IN_PRODUCTION]: '制作中',
      [OrderStatus.DELIVERED]: '已交付',
      [OrderStatus.COMPLETED]: '已完成',
      [OrderStatus.CANCELLED]: '已取消',
    }[s],
  }));

  const phaseOptions = getPhaseOrder().map((p) => ({
    value: p,
    label: {
      [ProductionPhase.BOOKED]: '已预约',
      [ProductionPhase.PRE_PRODUCTION]: '前期准备',
      [ProductionPhase.SHOOT_DAY]: '拍摄日',
      [ProductionPhase.POST_PRODUCTION]: '后期制作',
      [ProductionPhase.REVIEW]: '客户审核',
      [ProductionPhase.DELIVERY]: '交付中',
      [ProductionPhase.COMPLETED]: '已完成',
    }[p],
  }));

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {showSuccess && (
        <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg animate-fade-in">
          <Check className="w-5 h-5 text-green-600" />
          <span className="text-sm text-green-800">订单创建成功！</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="客户姓名 *"
          placeholder="请输入客户姓名"
          value={formData.clientName}
          onChange={(e) => handleInputChange('clientName', e.target.value)}
          error={errors.clientName}
          leftIcon={<User className="w-4 h-4" />}
        />
        <Input
          label="联系电话 *"
          placeholder="请输入联系电话"
          value={formData.clientPhone}
          onChange={(e) => handleInputChange('clientPhone', e.target.value)}
          error={errors.clientPhone}
          leftIcon={<Phone className="w-4 h-4" />}
        />
      </div>

      <Input
        label="电子邮箱"
        placeholder="请输入电子邮箱（选填）"
        type="email"
        value={formData.clientEmail}
        onChange={(e) => handleInputChange('clientEmail', e.target.value)}
        leftIcon={<Mail className="w-4 h-4" />}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Input
            label="拍摄日期 *"
            type="date"
            value={formData.shootDate}
            onChange={(e) => handleInputChange('shootDate', e.target.value)}
            error={errors.shootDate}
            leftIcon={<Calendar className="w-4 h-4" />}
          />
          {hasConflict && (
            <div className="flex items-center gap-1 mt-1 text-xs text-orange-600">
              <AlertCircle className="w-3 h-3" />
              该日期已有其他订单，可能存在档期冲突
            </div>
          )}
        </div>
        <Input
          label="拍摄地点"
          placeholder="请输入拍摄地点（选填）"
          value={formData.shootLocation}
          onChange={(e) => handleInputChange('shootLocation', e.target.value)}
          leftIcon={<MapPin className="w-4 h-4" />}
        />
      </div>

      <div>
        <Select
          label="选择套餐 *"
          options={packageOptions}
          value={formData.packageId}
          onChange={(value) => handleInputChange('packageId', value)}
          error={errors.packageId}
          placeholder="请选择套餐"
        />
        {selectedPackage && (
          <div className="mt-2 p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <Package className="w-4 h-4 text-gray-500" />
              <span className="font-medium text-gray-900">{selectedPackage.name}</span>
              <Badge variant="primary">{formatPrice(selectedPackage.price)}</Badge>
            </div>
            {selectedPackage.description && (
              <p className="text-sm text-gray-600">{selectedPackage.description}</p>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="定金金额"
          placeholder="请输入定金金额"
          type="number"
          min="0"
          step="0.01"
          value={formData.depositAmount}
          onChange={(e) => handleInputChange('depositAmount', e.target.value)}
          leftIcon={<DollarSign className="w-4 h-4" />}
        />
        <Input
          label="已支付金额"
          placeholder="请输入已支付金额"
          type="number"
          min="0"
          step="0.01"
          value={formData.totalPaid}
          onChange={(e) => handleInputChange('totalPaid', e.target.value)}
          leftIcon={<DollarSign className="w-4 h-4" />}
        />
      </div>

      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={formData.depositPaid}
            onChange={(e) => handleInputChange('depositPaid', e.target.checked)}
            className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
          />
          <span className="text-sm text-gray-700">定金已支付</span>
        </label>
      </div>

      <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
        <div className="flex items-center gap-2 mb-3">
          <Upload className="w-5 h-5 text-gray-500" />
          <span className="font-medium text-gray-900">合同文件</span>
        </div>
        <div className="flex items-center justify-center p-6 border-2 border-dashed border-gray-300 rounded-lg bg-white">
          <div className="text-center">
            <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600">点击上传或拖拽合同文件到此处</p>
            <p className="text-xs text-gray-400 mt-1">支持 PDF、DOC、DOCX 格式</p>
          </div>
        </div>
        {order?.contractFileName && (
          <div className="mt-3 flex items-center gap-2 text-sm text-gray-700">
            <FileText className="w-4 h-4 text-primary-600" />
            <span>{order.contractFileName}</span>
            <Badge variant="success">
              <Check className="w-3 h-3 mr-1" />
              已上传
            </Badge>
          </div>
        )}
      </div>

      {order && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Select
            label="订单状态"
            options={statusOptions}
            value={formData.status}
            onChange={(value) => handleInputChange('status', value as OrderStatus)}
          />
          <Select
            label="当前阶段"
            options={phaseOptions}
            value={formData.currentPhase}
            onChange={(value) => handleInputChange('currentPhase', value as ProductionPhase)}
          />
        </div>
      )}

      <Textarea
        label="备注"
        placeholder="请输入备注信息（选填）"
        value={formData.notes}
        onChange={(e) => handleInputChange('notes', e.target.value)}
        rows={3}
      />

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-4 border-t border-gray-200">
        <Button variant="outline" onClick={onCancel} disabled={isLoading}>
          取消
        </Button>
        <Button type="submit" isLoading={isLoading}>
          {order ? '保存修改' : '创建订单'}
        </Button>
      </div>
    </form>
  );
}
