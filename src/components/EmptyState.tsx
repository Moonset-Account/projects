import { Component } from 'solid-js';

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  action?: any;
}

export const EmptyState: Component<EmptyStateProps> = (props) => {
  return (
    <div class="empty-state">
      <div class="empty-state-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M20 7H4M20 7L16 3M20 7L16 11M4 7L8 3M4 7L8 11M12 3V21M3 12H21" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
      </div>
      <div class="empty-state-title">{props.title}</div>
      {props.description && (
        <div class="empty-state-description">{props.description}</div>
      )}
      {props.action && <div class="mt-4">{props.action}</div>}
    </div>
  );
};
