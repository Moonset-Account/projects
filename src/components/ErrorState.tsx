interface ErrorStateProps {
  title: string;
  description?: string;
  onRetry?: () => void;
  icon?: string;
}

export default function ErrorState({ 
  title, 
  description, 
  onRetry,
  icon = '❌'
}: ErrorStateProps) {
  return (
    <div className="error-state">
      <div className="error-icon">{icon}</div>
      <h3 className="error-title">{title}</h3>
      {description && <p className="error-description">{description}</p>}
      {onRetry && (
        <div className="error-retry">
          <button className="btn btn-primary" onClick={onRetry}>
            重新加载
          </button>
        </div>
      )}
    </div>
  );
}
