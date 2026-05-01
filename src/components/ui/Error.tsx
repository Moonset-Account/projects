import { Component, JSX } from 'solid-js';

interface ErrorProps {
  title?: string;
  message?: string;
  details?: string;
  action?: JSX.Element;
  onRetry?: () => void;
}

export const Error: Component<ErrorProps> = (props) => (
  <div class="status-container">
    <div class="status-icon">⚠️</div>
    <h3 class="status-title" style="color: var(--danger-color);">
      {props.title || '出错了'}
    </h3>
    <p class="status-message">{props.message || '加载数据时发生错误'}</p>
    {props.details && (
      <pre class="error-details">{props.details}</pre>
    )}
    {props.action && <div class="status-actions">{props.action}</div>}
    {props.onRetry && (
      <div class="status-actions">
        <button class="btn btn-primary" onClick={props.onRetry}>
          重新加载
        </button>
      </div>
    )}
  </div>
);

export const ErrorPage: Component<{ error?: Error; reset?: () => void }> = (props) => (
  <div class="status-container" style="min-height: 400px;">
    <div style="font-size: 3rem; margin-bottom: 1rem;">🚨</div>
    <h3 class="status-title" style="color: var(--danger-color);">
      页面加载失败
    </h3>
    <p class="status-message">
      {props.error?.message || '抱歉，页面加载时发生了错误'}
    </p>
    {props.reset && (
      <div class="status-actions">
        <button class="btn btn-primary" onClick={props.reset}>
          重新尝试
        </button>
      </div>
    )}
  </div>
);

export const ErrorInline: Component<{ message?: string; onRetry?: () => void }> = (props) => (
  <div style="display: flex; align-items: center; gap: 0.75rem; padding: 1rem; background-color: var(--danger-light); border-radius: var(--radius-md);">
    <span style="font-size: 1.25rem;">⚠️</span>
    <span style="font-size: 0.875rem; color: var(--danger-color); flex: 1;">
      {props.message || '发生错误'}
    </span>
    {props.onRetry && (
      <button class="btn btn-sm btn-secondary" onClick={props.onRetry}>
        重试
      </button>
    )}
  </div>
);

export const FormError: Component<{ message?: string }> = (props) => {
  if (!props.message) return null;
  return (
    <p class="form-error">
      ⚠️ {props.message}
    </p>
  );
};
