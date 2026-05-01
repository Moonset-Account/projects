'use client';

import { Shipment, ShipmentNode } from '@/types';
import {
  Package,
  MapPin,
  Clock,
  CheckCircle,
  AlertCircle,
  Truck,
  Ship,
  Plane,
  Warehouse,
  Home,
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import { zhCN } from 'date-fns/locale';

const shipmentStatusConfig: Record<string, {
  label: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
  dotColor: string;
  icon: any;
}> = {
  CREATED: {
    label: '已创建',
    bgColor: 'bg-gray-50',
    textColor: 'text-gray-700',
    borderColor: 'border-gray-200',
    dotColor: 'bg-gray-400',
    icon: Package,
  },
  IN_TRANSIT: {
    label: '运输中',
    bgColor: 'bg-blue-50',
    textColor: 'text-blue-700',
    borderColor: 'border-blue-200',
    dotColor: 'bg-blue-500',
    icon: Truck,
  },
  AT_PORT: {
    label: '到港待清关',
    bgColor: 'bg-purple-50',
    textColor: 'text-purple-700',
    borderColor: 'border-purple-200',
    dotColor: 'bg-purple-500',
    icon: Ship,
  },
  CUSTOMS_CLEARANCE: {
    label: '清关中',
    bgColor: 'bg-orange-50',
    textColor: 'text-orange-700',
    borderColor: 'border-orange-200',
    dotColor: 'bg-orange-500',
    icon: AlertCircle,
  },
  DELIVERED: {
    label: '已签收',
    bgColor: 'bg-green-50',
    textColor: 'text-green-700',
    borderColor: 'border-green-200',
    dotColor: 'bg-green-500',
    icon: CheckCircle,
  },
};

const nodeTypeConfig: Record<string, {
  label: string;
  icon: any;
  color: string;
}> = {
  ORDER_PLACED: {
    label: '订单创建',
    icon: Package,
    color: 'text-gray-500',
  },
  PICKED_UP: {
    label: '已揽收',
    icon: Truck,
    color: 'text-blue-500',
  },
  DEPARTED_ORIGIN: {
    label: '离开发货地',
    icon: Plane,
    color: 'text-blue-600',
  },
  CUSTOMS_EXPORT: {
    label: '出口清关',
    icon: MapPin,
    color: 'text-purple-500',
  },
  ARRIVED_AT_PORT: {
    label: '到达目的港',
    icon: Ship,
    color: 'text-blue-500',
  },
  CUSTOMS_IMPORT: {
    label: '进口清关',
    icon: AlertCircle,
    color: 'text-orange-500',
  },
  CUSTOMS_CLEARANCE: {
    label: '海关查验',
    icon: AlertCircle,
    color: 'text-red-500',
  },
  LAST_MILE: {
    label: '末端派送',
    icon: Truck,
    color: 'text-green-500',
  },
  DELIVERED: {
    label: '已签收',
    icon: Home,
    color: 'text-green-600',
  },
  IN_TRANSIT: {
    label: '运输中',
    icon: Truck,
    color: 'text-blue-500',
  },
};

interface ShipmentTimelineProps {
  shipment: Shipment;
}

export function ShipmentTimeline({ shipment }: ShipmentTimelineProps) {
  const nodes = shipment.nodes || [];
  const sortedNodes = [...nodes].sort((a, b) => 
    new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  const getStatusConfig = (nodeType: string) => {
    return nodeTypeConfig[nodeType] || {
      label: nodeType,
      icon: Clock,
      color: 'text-gray-500',
    };
  };

  return (
    <div className="space-y-0">
      {sortedNodes.map((node, index) => {
        const config = getStatusConfig(node.nodeType);
        const Icon = config.icon;
        const isLast = index === sortedNodes.length - 1;
        const isCompleted = node.isCompleted;

        return (
          <div key={node.id} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                isCompleted 
                  ? 'bg-blue-100 text-blue-600' 
                  : 'bg-gray-100 text-gray-400'
              }`}>
                <Icon className="w-5 h-5" />
              </div>
              {!isLast && (
                <div className={`w-0.5 h-full min-h-[40px] ${
                  isCompleted ? 'bg-blue-200' : 'bg-gray-200'
                }`} />
              )}
            </div>
            <div className="pb-6 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-sm font-medium ${
                  isCompleted ? 'text-gray-900' : 'text-gray-500'
                }`}>
                  {config.label}
                </span>
                {isCompleted && (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                )}
              </div>
              <div className="text-xs text-gray-500 mb-1">
                {format(new Date(node.timestamp), 'yyyy年MM月dd日 HH:mm', { locale: zhCN })}
              </div>
              {node.description && (
                <p className="text-sm text-gray-600">{node.description}</p>
              )}
              {node.location && (
                <div className="flex items-center gap-1 mt-1">
                  <MapPin className="w-3 h-3 text-gray-400" />
                  <span className="text-xs text-gray-400">{node.location}</span>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

interface ShipmentCardProps {
  shipment: Shipment;
  onClick?: () => void;
  isSelected?: boolean;
}

export function ShipmentCard({ shipment, onClick, isSelected }: ShipmentCardProps) {
  const statusConfig = shipmentStatusConfig[shipment.status] || shipmentStatusConfig.CREATED;
  const StatusIcon = statusConfig.icon;

  const getDaysUntilArrival = () => {
    if (!shipment.estimatedArrival) return null;
    const now = new Date();
    const arrival = new Date(shipment.estimatedArrival);
    const diff = Math.ceil((arrival.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const daysUntilArrival = getDaysUntilArrival();

  return (
    <div
      onClick={onClick}
      className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
        isSelected
          ? 'border-blue-500 bg-blue-50 shadow-md'
          : `${statusConfig.borderColor} ${statusConfig.bgColor} hover:shadow-md`
      }`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <StatusIcon className={`w-5 h-5 ${statusConfig.textColor}`} />
          <span className={`text-sm font-medium ${statusConfig.textColor}`}>
            {statusConfig.label}
          </span>
        </div>
        {daysUntilArrival !== null && shipment.status !== 'DELIVERED' && (
          <div className={`px-2 py-1 rounded-full text-xs font-medium ${
            daysUntilArrival <= 0
              ? 'bg-red-100 text-red-700'
              : daysUntilArrival <= 3
              ? 'bg-yellow-100 text-yellow-700'
              : 'bg-green-100 text-green-700'
          }`}>
            {daysUntilArrival <= 0 ? '已逾期' : `预计 ${daysUntilArrival} 天`}
          </div>
        )}
      </div>

      <div className="mb-3">
        <div className="text-sm font-bold text-gray-900">{shipment.shipmentNumber}</div>
        <div className="text-xs text-gray-500 mt-1">
          {shipment.sku?.skuCode} - {shipment.sku?.name}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <div className="text-xs text-gray-500">数量</div>
          <div className="font-medium text-gray-900">{shipment.quantity.toLocaleString()} 件</div>
        </div>
        <div>
          <div className="text-xs text-gray-500">物流商</div>
          <div className="font-medium text-gray-900">{shipment.logisticsProvider || '-'}</div>
        </div>
        <div>
          <div className="text-xs text-gray-500">发货日期</div>
          <div className="font-medium text-gray-900">
            {shipment.shippedDate 
              ? format(new Date(shipment.shippedDate), 'MM/dd', { locale: zhCN })
              : '-'
            }
          </div>
        </div>
        <div>
          <div className="text-xs text-gray-500">预计到达</div>
          <div className="font-medium text-gray-900">
            {shipment.estimatedArrival
              ? format(new Date(shipment.estimatedArrival), 'MM/dd', { locale: zhCN })
              : '-'
            }
          </div>
        </div>
      </div>

      {shipment.origin && shipment.destination && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span>{shipment.origin}</span>
            <span>→</span>
            <span>{shipment.destination}</span>
          </div>
        </div>
      )}
    </div>
  );
}

interface ShipmentStatusSummaryProps {
  shipments: Shipment[];
}

export function ShipmentStatusSummary({ shipments }: ShipmentStatusSummaryProps) {
  const statusCounts = shipments.reduce((acc, shipment) => {
    acc[shipment.status] = (acc[shipment.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const totalInTransit = shipments.filter(s => 
    ['IN_TRANSIT', 'AT_PORT', 'CUSTOMS_CLEARANCE'].includes(s.status)
  ).length;

  const totalQuantityInTransit = shipments
    .filter(s => ['IN_TRANSIT', 'AT_PORT', 'CUSTOMS_CLEARANCE'].includes(s.status))
    .reduce((sum, s) => sum + s.quantity, 0);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <h3 className="text-sm font-semibold text-gray-900 mb-4">批次状态概览</h3>
      
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="p-3 bg-blue-50 rounded-lg">
          <div className="text-xs text-blue-600 mb-1">在途批次</div>
          <div className="text-2xl font-bold text-blue-700">{totalInTransit}</div>
        </div>
        <div className="p-3 bg-green-50 rounded-lg">
          <div className="text-xs text-green-600 mb-1">在途数量</div>
          <div className="text-2xl font-bold text-green-700">{totalQuantityInTransit.toLocaleString()}</div>
        </div>
      </div>

      <div className="space-y-2">
        {Object.entries(shipmentStatusConfig).map(([status, config]) => {
          const count = statusCounts[status] || 0;
          if (count === 0) return null;

          const Icon = config.icon;
          return (
            <div key={status} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${config.dotColor}`} />
                <Icon className={`w-4 h-4 ${config.textColor}`} />
                <span className="text-sm text-gray-600">{config.label}</span>
              </div>
              <span className="text-sm font-medium text-gray-900">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
