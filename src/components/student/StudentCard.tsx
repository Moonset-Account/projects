"use client";

import { Student, Enrollment, Course } from "@prisma/client";
import Image from "next/image";
import {
  BookOpen,
  Image as ImageIcon,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import {
  getEnrollmentStatusText,
  getEnrollmentStatusColor,
  formatDate,
} from "@/lib/utils";

interface StudentCardProps {
  student: Student & {
    enrollments?: (Enrollment & {
      course?: Course | null;
    })[];
    _count?: {
      artworks?: number;
      enrollments?: number;
    };
  };
  onSelect?: (student: Student) => void;
  selected?: boolean;
}

export default function StudentCard({
  student,
  onSelect,
  selected = false,
}: StudentCardProps) {
  const activeEnrollment = student.enrollments?.find(
    (e) => e.status === "ACTIVE" || e.status === "RENEWAL_PENDING"
  );

  const isRenewalPending = activeEnrollment?.status === "RENEWAL_PENDING";

  return (
    <div
      className={`bg-white rounded-xl shadow-sm p-4 cursor-pointer transition-all ${
        selected
          ? "ring-2 ring-primary-500 shadow-md"
          : "hover:shadow-md card-hover"
      }`}
      onClick={() => onSelect?.(student)}
    >
      <div className="flex items-start gap-3">
        <div className="relative flex-shrink-0">
          <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100">
            {student.avatarUrl ? (
              <Image
                src={student.avatarUrl}
                alt={student.name}
                width={48}
                height={48}
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full bg-primary-100 flex items-center justify-center">
                <span className="text-primary-600 font-semibold text-lg">
                  {student.name.charAt(0)}
                </span>
              </div>
            )}
          </div>
          {isRenewalPending && (
            <div className="absolute -top-1 -right-1">
              <AlertCircle className="w-4 h-4 text-warning-500 fill-white" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-gray-900 truncate">
              {student.name}
            </h3>
            <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
          </div>

          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-gray-500">
              {student.gender === "男" ? "男孩" : "女孩"} · {student.age}岁
            </span>
          </div>

          {activeEnrollment?.course && (
            <div className="flex items-center gap-1 mt-2">
              <BookOpen className="w-3.5 h-3.5 text-gray-400" />
              <span className="text-xs text-gray-600 truncate">
                {activeEnrollment.course.name}
              </span>
              <span
                className={`tag ${getEnrollmentStatusColor(
                  activeEnrollment.status
                )}`}
              >
                {getEnrollmentStatusText(activeEnrollment.status)}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-100">
        <div className="flex items-center gap-1.5">
          <ImageIcon className="w-4 h-4 text-accent-500" />
          <span className="text-sm text-gray-600">
            {student._count?.artworks || 0} 件作品
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <BookOpen className="w-4 h-4 text-primary-500" />
          <span className="text-sm text-gray-600">
            {student._count?.enrollments || 0} 门课程
          </span>
        </div>
        <div className="ml-auto">
          <span className="text-xs text-gray-400">
            加入于 {formatDate(student.createdAt)}
          </span>
        </div>
      </div>
    </div>
  );
}
