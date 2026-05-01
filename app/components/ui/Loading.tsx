import { cn } from "~/lib/utils";

interface LoadingProps {
  size?: "sm" | "md" | "lg";
  text?: string;
  className?: string;
}

export function Loading({ size = "md", text = "加载中...", className }: LoadingProps) {
  const sizeClasses = {
    sm: "w-4 h-4 border-2",
    md: "w-8 h-8 border-2",
    lg: "w-12 h-12 border-3",
  };

  return (
    <div className={cn("flex flex-col items-center justify-center gap-3 py-8", className)}>
      <div className={cn(
        "border-industrial-border border-t-industrial-accent rounded-full animate-spin",
        sizeClasses[size]
      )} />
      {text && (
        <p className="text-industrial-textMuted text-sm">{text}</p>
      )}
    </div>
  );
}

export function CardSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="industrial-card p-6">
      <div className="animate-pulse space-y-4">
        <div className="h-4 bg-industrial-border rounded w-1/3"></div>
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="h-3 bg-industrial-border rounded w-full"></div>
            <div className="h-3 bg-industrial-border rounded w-5/6"></div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <div className="industrial-card p-6 animate-pulse">
      <div className="h-3 bg-industrial-border rounded w-1/2 mb-4"></div>
      <div className="h-8 bg-industrial-border rounded w-1/3 mb-2"></div>
      <div className="h-3 bg-industrial-border rounded w-2/3"></div>
    </div>
  );
}
