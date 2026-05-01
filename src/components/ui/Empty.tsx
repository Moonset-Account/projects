import { Component, JSX } from "solid-js";

interface EmptyProps {
  title?: string;
  description?: string;
  icon?: JSX.Element;
  action?: JSX.Element;
  className?: string;
}

export const Empty: Component<EmptyProps> = (props) => {
  return (
    <div class={`flex flex-col items-center justify-center py-12 text-center ${props.className || ""}`}>
      <div class="text-gray-400 mb-4">
        {props.icon || (
          <svg class="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
          </svg>
        )}
      </div>
      <h3 class="text-lg font-medium text-gray-900 mb-2">
        {props.title || "暂无数据"}
      </h3>
      <p class="text-gray-500 text-sm mb-4 max-w-sm">
        {props.description || "目前还没有任何数据，添加一些数据开始使用吧。"}
      </p>
      {props.action}
    </div>
  );
};

export const EmptyMeasurements: Component = () => (
  <Empty
    title="暂无体测数据"
    description="还没有记录任何体测数据，点击下方按钮添加第一次体测记录。"
  />
);

export const EmptyCourses: Component = () => (
  <Empty
    title="暂无课程"
    description="还没有为该学员添加任何课程。"
  />
);

export const EmptyClients: Component<{ action?: JSX.Element }> = (props) => (
  <Empty
    title="暂无学员"
    description="还没有添加任何学员，点击下方按钮添加第一位学员。"
    action={props.action}
  />
);
