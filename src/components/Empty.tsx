export function Empty({ message = "暂无数据", icon = "📭" }: { message?: string; icon?: string }) {
  return (
    <div class="empty-container">
      <div class="empty-icon">{icon}</div>
      <p>{message}</p>
    </div>
  );
}
