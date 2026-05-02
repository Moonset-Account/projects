import { Component } from "solid-js";

export const EmptyState: Component<{
  title: string;
  description?: string;
  icon?: string;
}> = (props) => (
  <div class="flex flex-col items-center justify-center py-12 px-6 text-center">
    <div class="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
      <span class="text-4xl">{props.icon || "📭"}</span>
    </div>
    <h3 class="text-gray-700 font-medium text-lg mb-2">{props.title}</h3>
    {props.description && <p class="text-gray-500 text-sm">{props.description}</p>}
  </div>
);

export const EmptyCustomers: Component = () => (
  <EmptyState
    title="暂无顾客"
    description="添加您的第一位顾客开始记录服务"
    icon="👩"
  />
);

export const EmptyServices: Component = () => (
  <EmptyState
    title="暂无服务记录"
    description="为顾客添加第一次服务记录"
    icon="💅"
  />
);

export const EmptyReminders: Component = () => (
  <EmptyState
    title="暂无提醒"
    description="所有回访提醒都已完成"
    icon="✅"
  />
);
