import { User, Phone, Mail, Calendar, MapPin, Package, DollarSign, FileText, Clock, Check, AlertCircle, Edit, Trash2, ExternalLink } from 'lucide-react';
import { Order, OrderStatus, ProductionPhase, Deliverable, Phase } from '@/types';
import {
  cn,
  formatDate,
  formatDateTime,
  formatPrice,
  getOrderStatusColor,
  getOrderStatusLabel,
  getPhaseLabel,
  getPhaseColor,
  getPhaseOrder,
  getDaysUntilDue,
  isOverdue,
} from '@/utils';
import { Badge } from '@/components/ui/Badge';
import { Progress } from '@/components/ui/Progress';
import { Button } from '@/components/ui/Button';
import { Drawer } from '@/components/ui/Drawer';

interface OrderDetailProps {
  isOpen: boolean;
  onClose: () => void;
  order: Order | null;
  onEdit?: () => void;
  onDelete?: () => void;
  onMoveToNextPhase?: () => void;
  onMoveToPreviousPhase?: () => void;
}

function PhaseTimeline({ phases, currentPhase }: { phases?: Phase[]; currentPhase: ProductionPhase }) {
  const phaseOrder = getPhaseOrder();

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium text-gray-900">阶段进度</h4>
      <div className="relative">
        {phaseOrder.map((phase, index) => {
          const currentIndex = phaseOrder.indexOf(currentPhase);
          const phaseIndex = phaseOrder.indexOf(phase);
          const isCompleted = phaseIndex < currentIndex;
          const isCurrent = phaseIndex === currentIndex;
          const phaseData = phases?.find((p) => p.name === phase);

          return (
            <div key={phase} className="flex items-start gap-3">
              <div className="relative flex flex-col items-center">
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center border-2 flex-shrink-0',
                    isCompleted
                      ? 'bg-green-500 border-green-500'
                      : isCurrent
                      ? 'bg-primary-500 border-primary-500'
                      : 'bg-white border-gray-300'
                  )}
                >
                  {isCompleted ? (
                    <Check className="w-4 h-4 text-white" />
                  ) : isCurrent ? (
                    <Clock className="w-4 h-4 text-white" />
                  ) : (
                    <span className="w-2 h-2 bg-gray-300 rounded-full" />
                  )}
                </div>
                {index < phaseOrder.length - 1 && (
                  <div
                    className={cn(
                      'w-0.5 h-8',
                      isCompleted ? 'bg-green-500' : 'bg-gray-200'
                    )}
                  />
                )}
              </div>
              <div className="pb-6">
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      'text-sm font-medium',
                      isCompleted || isCurrent ? 'text-gray-900' : 'text-gray-500'
                    )}
                  >
                    {getPhaseLabel(phase)}
                  </span>
                  {isCurrent && <Badge variant="primary">进行中</Badge>}
                  {isCompleted && <Badge variant="success">已完成</Badge>}
                </div>
                {phaseData?.startedAt && (
                  <p className="text-xs text-gray-500 mt-1">
                    开始于 {formatDateTime(phaseData.startedAt)}
                  </p>
                )}
                {phaseData?.completedAt && (
                  <p className="text-xs text-green-600 mt-0.5">
                    完成于 {formatDateTime(phaseData.completedAt)}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DeliverablesList({ deliverables }: { deliverables?: Deliverable[] }) {
  if (!deliverables || deliverables.length === 0) {
    return (
      <div className="text-center py-6 text-gray-500">
        <FileText className="w-8 h-8 text-gray-300 mx-auto mb-2" />
        <p className="text-sm">暂无交付物</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium text-gray-900">交付物</h4>
      <div className="space-y-2">
        {deliverables.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
          >
            <div className="flex items-center gap-3">
              <FileText
                className={cn(
                  'w-5 h-5',
                  item.isDelivered ? 'text-green-600' : 'text-gray-400'
                )}
              />
              <div>
                <p className="text-sm font-medium text-gray-900">{item.name}</p>
                {item.description && (
                  <p className="text-xs text-gray-500">{item.description}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {item.isDelivered ? (
                <Badge variant="success">已交付</Badge>
              ) : (
                <Badge variant="default">待交付</Badge>
              )}
              {item.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-primary-600 hover:text-primary-700"
                >
                  <ExternalLink className="w-3 h-3" />
                  查看
                </a>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function OrderDetail({
  isOpen,
  onClose,
  order,
  onEdit,
  onDelete,
  onMoveToNextPhase,
  onMoveToPreviousPhase,
}: OrderDetailProps) {
  if (!order) return null;

  const totalAmount = order.package?.price || 0;
  const remainingAmount = totalAmount - order.totalPaid;
  const phaseOrder = getPhaseOrder();
  const currentPhaseIndex = phaseOrder.indexOf(order.currentPhase);
  const isFirstPhase = currentPhaseIndex === 0;
  const isLastPhase = currentPhaseIndex === phaseOrder.length - 1;

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="订单详情"
      size="lg"
    >
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">
              {order.clientName}
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              订单号：{order.id}
            </p>
          </div>
          <Badge className={getOrderStatusColor(order.status)}>
            {getOrderStatusLabel(order.status)}
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-gray-500">拍摄日期</p>
              <p className="text-sm font-medium text-gray-900">
                {formatDate(order.shootDate, 'yyyy年 MM月 dd日')}
              </p>
            </div>
          </div>
          {order.shootLocation && (
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                <MapPin className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-xs text-gray-500">拍摄地点</p>
                <p className="text-sm font-medium text-gray-900 truncate">
                  {order.shootLocation}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-gray-50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-900 mb-3">联系方式</h4>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-gray-400" />
              <span className="text-sm text-gray-700">{order.clientPhone}</span>
            </div>
            {order.clientEmail && (
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-gray-400" />
                <span className="text-sm text-gray-700">{order.clientEmail}</span>
              </div>
            )}
          </div>
        </div>

        {order.package && (
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Package className="w-4 h-4 text-primary-600" />
                <span className="font-medium text-gray-900">{order.package.name}</span>
              </div>
              <span className="text-lg font-semibold text-primary-600">
                {formatPrice(order.package.price)}
              </span>
            </div>
            {order.package.description && (
              <p className="text-sm text-gray-600">{order.package.description}</p>
            )}
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-medium text-gray-900">整体进度</h4>
            <span className="text-sm font-semibold text-gray-700">
              {order.progressPercent}%
            </span>
          </div>
          <Progress value={order.progressPercent} size="lg" />
        </div>

        <PhaseTimeline phases={order.phases} currentPhase={order.currentPhase} />

        <DeliverablesList deliverables={order.deliverables} />

        <div className="p-4 bg-gray-50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-900 mb-3">支付状态</h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">套餐价格</span>
              <span className="font-medium text-gray-900">
                {formatPrice(totalAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">定金金额</span>
              <span className="font-medium text-gray-900">
                {formatPrice(order.depositAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">定金状态</span>
              <Badge variant={order.depositPaid ? 'success' : 'warning'}>
                {order.depositPaid ? '已支付' : '待支付'}
              </Badge>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">已支付金额</span>
              <span className="font-medium text-gray-900">
                {formatPrice(order.totalPaid)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm pt-2 border-t border-gray-200">
              <span className="text-gray-700 font-medium">剩余金额</span>
              <span className={cn(
                'font-semibold',
                remainingAmount > 0 ? 'text-orange-600' : 'text-green-600'
              )}>
                {formatPrice(remainingAmount)}
              </span>
            </div>
          </div>

          {order.paymentDueDate && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <div className={cn(
                'flex items-center gap-2 text-sm',
                isOverdue(order.paymentDueDate) ? 'text-red-600' : 'text-gray-700'
              )}>
                {isOverdue(order.paymentDueDate) ? (
                  <AlertCircle className="w-4 h-4" />
                ) : (
                  <Clock className="w-4 h-4" />
                )}
                <span>
                  付款截止：{formatDate(order.paymentDueDate)}
                  {!isOverdue(order.paymentDueDate) && (
                    <span className="text-gray-500 ml-1">
                      (剩余 {getDaysUntilDue(order.paymentDueDate)} 天)
                    </span>
                  )}
                  {isOverdue(order.paymentDueDate) && (
                    <span className="font-semibold ml-1">(已逾期)</span>
                  )}
                </span>
              </div>
            </div>
          )}
        </div>

        {order.contractFileName && (
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <FileText className="w-4 h-4 text-primary-600" />
              <span className="font-medium text-gray-900">合同文件</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-700">
              <FileText className="w-4 h-4 text-gray-400" />
              <span>{order.contractFileName}</span>
              <Badge variant="success">
                <Check className="w-3 h-3 mr-1" />
                已上传
              </Badge>
            </div>
          </div>
        )}

        {order.notes && (
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-medium text-gray-900 mb-2">备注</h4>
            <p className="text-sm text-gray-700">{order.notes}</p>
          </div>
        )}

        <div className="space-y-3 pt-4 border-t border-gray-200">
          {order.status !== OrderStatus.COMPLETED && order.status !== OrderStatus.CANCELLED && (
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onMoveToPreviousPhase}
                disabled={isFirstPhase}
              >
                上一阶段
              </Button>
              <Button
                size="sm"
                onClick={onMoveToNextPhase}
                disabled={isLastPhase}
              >
                下一阶段
              </Button>
            </div>
          )}
          <div className="flex items-center gap-2">
            {onEdit && (
              <Button variant="outline" size="sm" onClick={onEdit}>
                <Edit className="w-4 h-4 mr-1" />
                编辑订单
              </Button>
            )}
            {onDelete && (
              <Button variant="destructive" size="sm" onClick={onDelete}>
                <Trash2 className="w-4 h-4 mr-1" />
                删除订单
              </Button>
            )}
          </div>
        </div>
      </div>
    </Drawer>
  );
}
