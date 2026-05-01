interface LoadingStateProps {
  text?: string;
}

export default function LoadingState({ text = '加载中...' }: LoadingStateProps) {
  return (
    <div className="loading-state">
      <div className="spinner"></div>
      <p className="loading-text">{text}</p>
    </div>
  );
}
