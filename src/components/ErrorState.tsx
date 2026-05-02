import { Component } from "solid-js";

export const ErrorState: Component<{
  title?: string;
  message?: string;
  onRetry?: () => void;
}> = (props) => (
  <div class="flex flex-col items-center justify-center py-12 px-6 text-center">
    <div class="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-4">
      <span class="text-4xl">⚠️</span>
    </div>
    <h3 class="text-gray-700 font-medium text-lg mb-2">
      {props.title || "出错了"}
    </h3>
    <p class="text-gray-500 text-sm mb-4">
      {props.message || "请稍后重试"}
    </p>
    {props.onRetry && (
      <button
        onClick={props.onRetry}
        class="px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 transition-colors"
      >
        重试
      </button>
    )}
  </div>
);

export const NetworkError: Component<{ onRetry?: () => void }> = (props) => (
  <ErrorState
    title="网络错误"
    message="无法连接到服务器，请检查网络连接"
    onRetry={props.onRetry}
  />
);
