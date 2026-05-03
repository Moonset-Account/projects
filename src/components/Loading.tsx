export function Loading({ message = "加载中..." }: { message?: string }) {
  return (
    <div class="loading-container">
      <div class="loading-spinner"></div>
      <p>{message}</p>
    </div>
  );
}
