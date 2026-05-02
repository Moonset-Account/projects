import { Component } from 'solid-js';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export const ErrorState: Component<ErrorStateProps> = (props) => {
  return (
    <div class="error-state">
      <div class="error-title">{props.title || '出错了'}</div>
      <div class="error-message">{props.message}</div>
      {props.onRetry && (
        <button class="btn btn-primary btn-sm mt-4" onClick={props.onRetry}>
          重试
        </button>
      )}
    </div>
  );
};
