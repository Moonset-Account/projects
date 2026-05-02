import { Component } from 'solid-js';

export const LoadingState: Component = () => {
  return (
    <div class="flex items-center justify-center py-12">
      <div class="flex flex-col items-center gap-3">
        <div class="loading-spinner" style="width: 32px; height: 32px;"></div>
        <span class="text-sm text-gray-500">加载中...</span>
      </div>
    </div>
  );
};
