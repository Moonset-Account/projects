"use client";

import { Inbox, ImageOff, Users, BookOpen } from "lucide-react";

interface EmptyProps {
  icon?: "inbox" | "image" | "user" | "book";
  title: string;
  description?: string;
  action?: React.ReactNode;
}

const iconMap = {
  inbox: Inbox,
  image: ImageOff,
  user: Users,
  book: BookOpen,
};

export default function Empty({
  icon = "inbox",
  title,
  description,
  action,
}: EmptyProps) {
  const IconComponent = iconMap[icon];

  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-4">
        <IconComponent className="w-10 h-10 text-gray-400" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-2">{title}</h3>
      {description && (
        <p className="text-sm text-gray-500 max-w-sm mb-4">{description}</p>
      )}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function EmptyArtworks({ action }: { action?: React.ReactNode }) {
  return (
    <Empty
      icon="image"
      title="暂无作品"
      description="还没有上传任何作品，点击下方按钮开始上传第一件作品"
      action={action}
    />
  );
}

export function EmptyStudents({ action }: { action?: React.ReactNode }) {
  return (
    <Empty
      icon="user"
      title="暂无学员"
      description="还没有添加任何学员信息"
      action={action}
    />
  );
}

export function EmptyCourses({ action }: { action?: React.ReactNode }) {
  return (
    <Empty
      icon="book"
      title="暂无课程"
      description="还没有创建任何课程"
      action={action}
    />
  );
}
