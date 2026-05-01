import { Component, JSX } from "solid-js";

interface ErrorProps {
  title?: string;
  message?: string;
  retry?: () => void;
  action?: JSX.Element;
  className?: string;
}

export const ErrorDisplay: Component<ErrorProps> = (props) => {
  return (
    <div class={`flex flex-col items-center justify-center py-12 text-center ${props.className || ""}`}>
      <div class="text-red-400 mb-4">
        <svg class="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      <h3 class="text-lg font-medium text-gray-900 mb-2">
        {props.title || "出现错误"}
      </h3>
      <p class="text-gray-500 text-sm mb-4 max-w-sm">
        {props.message || "加载数据时出现错误，请重试。"}
      </p>
      <div class="flex gap-3">
        {props.retry && (
          <button onClick={props.retry} class="btn btn-primary btn-sm">
            重试
          </button>
        )}
        {props.action}
      </div>
    </div>
  );
};

export const NetworkError: Component<{ retry?: () => void }> = (props) => (
  <ErrorDisplay
    title="网络错误"
    message="无法连接到服务器，请检查您的网络连接后重试。"
    retry={props.retry}
  />
);

export const DataError: Component<{ retry?: () => void }> = (props) => (
  <ErrorDisplay
    title="数据加载失败"
    message="加载数据时出现问题，请重试。"
    retry={props.retry}
  />
);

export const NotFound: Component<{ message?: string; back?: () => void }> = (props) => (
  <ErrorDisplay
    title="页面不存在"
    message={props.message || "您访问的页面不存在或已被移除。"}
    action={
      props.back ? (
        <button onClick={props.back} class="btn btn-secondary btn-sm">
          返回上一页
        </button>
      ) : undefined
    }
  />
);
