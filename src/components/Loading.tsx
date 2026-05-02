import { Component } from "solid-js";

export const Loading: Component<{ size?: "sm" | "md" | "lg"; text?: string }> = (props) => {
  const sizeClass = {
    sm: "w-4 h-4 border-2",
    md: "w-8 h-8 border-4",
    lg: "w-12 h-12 border-4",
  }[props.size || "md"];

  return (
    <div class="flex flex-col items-center justify-center py-8">
      <div
        class={`${sizeClass} animate-spin rounded-full border-pink-500 border-t-transparent`}
      />
      {props.text && <p class="mt-4 text-gray-500 text-sm">{props.text}</p>}
    </div>
  );
};

export const LoadingSpinner: Component<{ class?: string }> = (props) => (
  <div
    class={`w-4 h-4 border-2 animate-spin rounded-full border-white border-t-transparent ${
      props.class || ""
    }`}
  />
);
