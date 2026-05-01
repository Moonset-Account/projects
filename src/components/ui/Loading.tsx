import { Component } from "solid-js";

interface LoadingProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

export const Loading: Component<LoadingProps> = (props) => {
  const sizeClasses = {
    sm: "h-6 w-6 border-2",
    md: "h-10 w-10 border-3",
    lg: "h-16 w-16 border-4",
  };

  return (
    <div class={`flex items-center justify-center ${props.className || ""}`}>
      <div
        class={`animate-spin rounded-full border-gray-200 border-t-primary-500 ${sizeClasses[props.size || "md"]}`}
      />
    </div>
  );
};

export const LoadingSpinner: Component = () => {
  return (
    <div class="flex items-center justify-center min-h-[200px]">
      <Loading size="lg" />
    </div>
  );
};

export const PageLoading: Component = () => {
  return (
    <div class="fixed inset-0 bg-white/80 flex items-center justify-center z-50">
      <div class="text-center">
        <Loading size="lg" />
        <p class="mt-4 text-gray-600">加载中...</p>
      </div>
    </div>
  );
};
