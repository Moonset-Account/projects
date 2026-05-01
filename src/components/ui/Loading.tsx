import { Component, JSX } from 'solid-js';

interface LoadingProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'spinner' | 'dots';
  text?: string;
}

export const Loading: Component<LoadingProps> = (props) => {
  const sizeClasses = {
    sm: 'w-5 h-5',
    md: 'w-10 h-10',
    lg: 'w-16 h-16',
  };

  return (
    <div class="status-container">
      {props.variant === 'dots' ? (
        <div class="loading-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>
      ) : (
        <div class={`loading-spinner ${sizeClasses[props.size || 'md']}`}></div>
      )}
      {props.text && (
        <p class="status-message" style="margin-top: 1rem;">
          {props.text}
        </p>
      )}
    </div>
  );
};

export const LoadingInline: Component<{ text?: string }> = (props) => (
  <div style="display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem;">
    <div class="loading-spinner" style="width: 20px; height: 20px;"></div>
    {props.text && <span style="font-size: 0.875rem; color: var(--text-secondary);">{props.text}</span>}
  </div>
);

export const LoadingPage: Component = () => (
  <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 400px;">
    <div class="loading-spinner" style="width: 48px; height: 48px;"></div>
    <p style="margin-top: 1.5rem; font-size: 1rem; color: var(--text-secondary);">
      加载中，请稍候...
    </p>
  </div>
);
