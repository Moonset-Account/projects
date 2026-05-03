import React from 'react';
import { Check, Clock, X, AlertTriangle, Truck } from 'lucide-react';

type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'default' | 'active' | 'paused' | 'cancelled' | 'completed';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: React.ReactNode;
  style?: React.CSSProperties;
}

const variantStyles: Record<BadgeVariant, { bg: string; text: string; icon: React.ReactNode }> = {
  success: { bg: 'bg-green-100', text: 'text-green-800', icon: <Check className="w-3 h-3" /> },
  warning: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: <Clock className="w-3 h-3" /> },
  danger: { bg: 'bg-red-100', text: 'text-red-800', icon: <X className="w-3 h-3" /> },
  info: { bg: 'bg-blue-100', text: 'text-blue-800', icon: <AlertTriangle className="w-3 h-3" /> },
  default: { bg: 'bg-gray-100', text: 'text-gray-800', icon: null },
  active: { bg: 'bg-green-100', text: 'text-green-800', icon: <Check className="w-3 h-3" /> },
  paused: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: <Clock className="w-3 h-3" /> },
  cancelled: { bg: 'bg-red-100', text: 'text-red-800', icon: <X className="w-3 h-3" /> },
  completed: { bg: 'bg-blue-100', text: 'text-blue-800', icon: <Check className="w-3 h-3" /> },
};

const sizeStyles: Record<BadgeSize, { padding: string; text: string; gap: string }> = {
  sm: { padding: 'px-1.5 py-0.5', text: 'text-xs', gap: 'gap-1' },
  md: { padding: 'px-2.5 py-1', text: 'text-sm', gap: 'gap-1.5' },
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant: variantProp = 'default',
  size: sizeProp = 'sm',
  icon,
  style,
}) => {
  const variantStyle = variantStyles[variantProp];
  const sizeStyle = sizeStyles[sizeProp];

  return (
    <span 
      className={`inline-flex items-center ${sizeStyle.gap} ${variantStyle.bg} ${variantStyle.text} ${sizeStyle.padding} ${sizeStyle.text} font-medium rounded-full`}
      style={style}
    >
      {icon || variantStyle.icon}
      {children}
    </span>
  );
};

export const DeliveryStatusBadge: React.FC<{ status: 'scheduled' | 'in_transit' | 'delivered' | 'cancelled' }> = ({ status }) => {
  const configs = {
    scheduled: { variant: 'default' as BadgeVariant, label: '待配送', icon: <Clock className="w-3 h-3" /> },
    in_transit: { variant: 'warning' as BadgeVariant, label: '配送中', icon: <Truck className="w-3 h-3" /> },
    delivered: { variant: 'success' as BadgeVariant, label: '已送达', icon: <Check className="w-3 h-3" /> },
    cancelled: { variant: 'danger' as BadgeVariant, label: '已取消', icon: <X className="w-3 h-3" /> },
  };

  const config = configs[status];
  return <Badge variant={config.variant} icon={config.icon}>{config.label}</Badge>;
};

export const SubscriptionStatusBadge: React.FC<{ status: 'active' | 'paused' | 'cancelled' | 'completed' }> = ({ status }) => {
  const configs = {
    active: { variant: 'active' as BadgeVariant, label: '订阅中' },
    paused: { variant: 'paused' as BadgeVariant, label: '已暂停' },
    cancelled: { variant: 'cancelled' as BadgeVariant, label: '已取消' },
    completed: { variant: 'completed' as BadgeVariant, label: '已完成' },
  };

  const config = configs[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
};

export default Badge;
