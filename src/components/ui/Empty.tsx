import { Component, JSX } from 'solid-js';

interface EmptyProps {
  icon?: string;
  title?: string;
  message?: string;
  action?: JSX.Element;
}

export const Empty: Component<EmptyProps> = (props) => (
  <div class="status-container">
    <div class="empty-icon">
      <span>{props.icon || '📭'}</span>
    </div>
    <h3 class="status-title">{props.title || '暂无数据'}</h3>
    <p class="status-message">{props.message || '当前没有可用的数据'}</p>
    {props.action && <div class="status-actions">{props.action}</div>}
  </div>
);

export const EmptyTable: Component<{ message?: string; action?: JSX.Element }> = (props) => (
  <div style="padding: 3rem; text-align: center;">
    <div style="font-size: 2.5rem; margin-bottom: 1rem;">📋</div>
    <p style="font-size: 0.875rem; color: var(--text-secondary);">
      {props.message || '暂无数据记录'}
    </p>
    {props.action && <div style="margin-top: 1rem;">{props.action}</div>}
  </div>
);

export const EmptyChart: Component<{ message?: string }> = (props) => (
  <div class="status-container" style="min-height: 250px;">
    <div style="font-size: 2rem; margin-bottom: 1rem;">📊</div>
    <p style="font-size: 0.875rem; color: var(--text-secondary);">
      {props.message || '暂无图表数据，请调整时间范围'}
    </p>
  </div>
);

export const EmptyCalendar: Component = () => (
  <div class="status-container">
    <div style="font-size: 2.5rem; margin-bottom: 1rem;">📅</div>
    <h3 class="status-title">暂无计划</h3>
    <p class="status-message">当前日期没有安排任何维保计划</p>
  </div>
);
