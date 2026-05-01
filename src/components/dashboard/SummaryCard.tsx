import { Component, JSX } from 'solid-js';

type SummaryCardVariant = 'primary' | 'success' | 'warning' | 'danger' | 'info';

interface SummaryCardProps {
  label: string;
  value: string | number;
  icon?: string;
  variant?: SummaryCardVariant;
  change?: {
    value: string;
    type: 'positive' | 'negative' | 'neutral';
    label?: string;
  };
  progress?: number;
  subValue?: string;
  action?: JSX.Element;
}

export const SummaryCard: Component<SummaryCardProps> = (props) => {
  const variantClass = () => props.variant || 'primary';
  
  const progressColor = () => {
    if (props.progress === undefined) return '';
    if (props.progress > 80) return 'danger';
    if (props.progress > 50) return 'warning';
    return 'success';
  };

  return (
    <div class={`summary-card ${variantClass()}`}>
      <div class="summary-header">
        <div>
          <div class="summary-label">{props.label}</div>
        </div>
        {props.icon && (
          <div 
            class="summary-icon"
            style={{
              'background-color': `var(--${variantClass()}-light)`,
              'color': `var(--${variantClass()}-color)`,
            }}
          >
            {props.icon}
          </div>
        )}
      </div>
      
      <div class="summary-value">{props.value}</div>
      
      {props.subValue && (
        <div style="font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 0.5rem;">
          {props.subValue}
        </div>
      )}
      
      {props.change && (
        <div class={`summary-change ${props.change.type}`}>
          {props.change.type === 'positive' && '↑'}
          {props.change.type === 'negative' && '↓'}
          <span>{props.change.value}</span>
          {props.change.label && (
            <span style="color: var(--text-muted);">{props.change.label}</span>
          )}
        </div>
      )}
      
      {props.progress !== undefined && (
        <div style="margin-top: 0.75rem;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 0.25rem;">
            <span style="font-size: 0.75rem; color: var(--text-muted);">进度</span>
            <span style="font-size: 0.75rem; font-weight: 600; color: var(--text-secondary);">
              {props.progress}%
            </span>
          </div>
          <div class="progress-container">
            <div 
              class={`progress-bar ${progressColor()}`}
              style={{ width: `${Math.min(Math.max(props.progress, 0), 100)}%` }}
            ></div>
          </div>
        </div>
      )}
      
      {props.action && (
        <div style="margin-top: 0.75rem;">
          {props.action}
        </div>
      )}
    </div>
  );
};

interface StatusBadgeProps {
  status: 'normal' | 'warning' | 'critical' | 'info';
  text: string;
}

export const StatusBadge: Component<StatusBadgeProps> = (props) => {
  const badgeClass = () => {
    switch (props.status) {
      case 'normal': return 'badge-success';
      case 'warning': return 'badge-warning';
      case 'critical': return 'badge-danger';
      case 'info': return 'badge-info';
      default: return 'badge-secondary';
    }
  };

  return (
    <span class={`badge ${badgeClass()}`}>
      {props.text}
    </span>
  );
};

interface MetricCardProps {
  title: string;
  value: number;
  unit: string;
  threshold: {
    min: number;
    max: number;
  };
  icon?: string;
  lastUpdated?: string;
}

export const MetricCard: Component<MetricCardProps> = (props) => {
  const isNormal = () => props.value >= props.threshold.min && props.value <= props.threshold.max;
  
  const statusColor = () => {
    if (isNormal()) return 'var(--success-color)';
    if (props.value < props.threshold.min) return 'var(--warning-color)';
    return 'var(--danger-color)';
  };

  return (
    <div class="card">
      <div class="card-body" style="padding: 1rem;">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
          <div>
            <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.025em;">
              {props.title}
            </div>
          </div>
          {props.icon && (
            <span style="font-size: 1.25rem;">{props.icon}</span>
          )}
        </div>
        
        <div style="display: flex; align-items: baseline; gap: 0.25rem; margin-bottom: 0.5rem;">
          <span style="font-size: 1.5rem; font-weight: 700; color: var(--text-primary);">
            {props.value.toFixed(2)}
          </span>
          <span style="font-size: 0.875rem; color: var(--text-muted);">{props.unit}</span>
        </div>
        
        <div style="display: flex; align-items: center; gap: 0.5rem; font-size: 0.75rem;">
          <div style="width: 8px; height: 8px; border-radius: 50%; background-color: ${statusColor()};"></div>
          <span style="color: var(--text-muted);">
            阈值范围: {props.threshold.min} - {props.threshold.max} {props.unit}
          </span>
        </div>
        
        {props.lastUpdated && (
          <div style="margin-top: 0.5rem; font-size: 0.75rem; color: var(--text-muted);">
            更新于: {props.lastUpdated}
          </div>
        )}
      </div>
    </div>
  );
};
