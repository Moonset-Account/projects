export function ErrorState({ message = "加载失败，请稍后重试", onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div class="error-container">
      <div class="error-icon">⚠️</div>
      <p>{message}</p>
      {onRetry && (
        <button class="btn btn-primary" onClick={onRetry}>
          重试
        </button>
      )}
    </div>
  );
}
