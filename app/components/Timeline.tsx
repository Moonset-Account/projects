import type { ShipmentStatusHistory } from "@prisma/client";
import { ShipmentStatusBadge } from "./StatusBadge";
import { formatDateTime } from "~/utils";
import { FiMapPin, FiClock } from "react-icons/fi";

interface TimelineItem {
  id: string;
  title: string;
  description?: string;
  timestamp: Date | string;
  location?: string;
  status?: any;
  isLatest?: boolean;
}

interface TimelineProps {
  items: TimelineItem[];
  variant?: "shipment" | "followup";
}

export function Timeline({ items, variant = "shipment" }: TimelineProps) {
  if (items.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500 text-sm">
        暂无记录
      </div>
    );
  }

  const sortedItems = [...items].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  return (
    <div className="relative">
      <div className="absolute left-4 top-0 bottom-0 w-px bg-gray-200" />
      <div className="space-y-4">
        {sortedItems.map((item, index) => (
          <TimelineRow
            key={item.id}
            item={item}
            variant={variant}
            isFirst={index === 0}
          />
        ))}
      </div>
    </div>
  );
}

interface TimelineRowProps {
  item: TimelineItem;
  variant: "shipment" | "followup";
  isFirst?: boolean;
}

function TimelineRow({ item, variant, isFirst }: TimelineRowProps) {
  return (
    <div className="flex gap-4 relative">
      <div className="relative z-10">
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center ${
            isFirst ? "bg-primary-600" : "bg-gray-300"
          }`}
        >
          <div
            className={`w-3 h-3 rounded-full ${
              isFirst ? "bg-white" : "bg-gray-500"
            }`}
          />
        </div>
      </div>
      <div className="flex-1 pb-4">
        {variant === "shipment" && item.status ? (
          <ShipmentTimelineContent item={item} />
        ) : (
          <FollowupTimelineContent item={item} />
        )}
      </div>
    </div>
  );
}

function ShipmentTimelineContent({ item }: { item: TimelineItem }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        {item.status && <ShipmentStatusBadge status={item.status} />}
        <span className="text-xs text-gray-500 flex items-center gap-1">
          <FiClock className="w-3 h-3" />
          {formatDateTime(item.timestamp)}
        </span>
      </div>
      {item.location && (
        <div className="flex items-center gap-1 text-sm text-gray-600 mb-1">
          <FiMapPin className="w-3 h-3" />
          {item.location}
        </div>
      )}
      {item.description && (
        <p className="text-sm text-gray-500">{item.description}</p>
      )}
    </div>
  );
}

function FollowupTimelineContent({ item }: { item: TimelineItem }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-1">
        <span className="text-sm font-medium text-gray-900">{item.title}</span>
        <span className="text-xs text-gray-500 flex items-center gap-1">
          <FiClock className="w-3 h-3" />
          {formatDateTime(item.timestamp)}
        </span>
      </div>
      {item.description && (
        <p className="text-sm text-gray-600 mb-1">{item.description}</p>
      )}
      {item.location && (
        <div className="text-xs text-gray-500">
          联系方式: {item.location}
        </div>
      )}
    </div>
  );
}

interface ShipmentStatusHistoryLike {
  id: string;
  status: any;
  description: string | null;
  location: string | null;
  timestamp: Date | string;
}

export function shipmentHistoryToTimeline(
  history: ShipmentStatusHistoryLike[]
): TimelineItem[] {
  return history.map((h) => ({
    id: h.id,
    title: h.status,
    description: h.description || undefined,
    timestamp: h.timestamp,
    location: h.location || undefined,
    status: h.status,
  }));
}
