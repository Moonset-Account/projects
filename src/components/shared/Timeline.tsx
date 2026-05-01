'use client';

import { useState } from 'react';
import { LessonStatus } from '@prisma/client';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge, HourTypeBadge } from '@/components/ui/Badge';
import { cn, formatDate, formatRelativeTime, getStatusLabel, getStatusColor, formatFileSize } from '@/lib/utils';
import { LessonRecord } from '@/types';

interface TimelineItemProps {
  lesson: LessonRecord;
  isLast?: boolean;
}

function TimelineItem({ lesson, isLast = false }: TimelineItemProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const statusIcon = {
    COMPLETED: '✅',
    LEAVE: '🤒',
    MAKEUP: '🔄',
    CANCELLED: '❌',
  };

  const hasAttachments = lesson.attachments && lesson.attachments.length > 0;

  return (
    <div className="relative pl-8 pb-8 last:pb-0">
      {!isLast && (
        <div className="absolute left-3 top-8 bottom-0 w-px bg-gray-200" />
      )}
      
      <div className="absolute left-0 top-1 w-7 h-7 rounded-full bg-white border-2 border-gray-200 flex items-center justify-center text-sm shadow-sm">
        {statusIcon[lesson.status as keyof typeof statusIcon]}
      </div>

      <Card
        className={cn(
          'hover:shadow-md transition-shadow cursor-pointer',
          isExpanded && 'ring-2 ring-primary-200'
        )}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <CardContent className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="font-medium text-gray-900">
                  {lesson.course?.name || '课程'}
                </span>
                <Badge
                  className={getStatusColor(lesson.status)}
                  size="sm"
                >
                  {getStatusLabel(lesson.status)}
                </Badge>
              </div>
              <p className="text-sm text-gray-500 mb-2">
                {lesson.student?.name} · {formatDate(lesson.lessonDate)} · {formatRelativeTime(lesson.lessonDate)}
              </p>
              {lesson.notes && !isExpanded && (
                <p className="text-sm text-gray-600 line-clamp-2">{lesson.notes}</p>
              )}
            </div>
            <div className="flex flex-col items-end gap-2 shrink-0">
              {lesson.status === LessonStatus.COMPLETED && (
                <HourTypeBadge
                  type={lesson.useBonusHours ? 'bonus' : 'regular'}
                  count={lesson.hoursUsed}
                />
              )}
              <div className="flex items-center gap-1">
                {hasAttachments && (
                  <span className="inline-flex items-center gap-1 text-xs text-primary-600">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    {lesson.attachments?.length}
                  </span>
                )}
                <svg
                  className={cn(
                    'w-4 h-4 text-gray-400 transition-transform',
                    isExpanded && 'rotate-180'
                  )}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>

          {isExpanded && (
            <div className="mt-4 pt-4 border-t border-gray-100 space-y-4 animate-fade-in">
              {lesson.notes && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-1">课后备注</p>
                  <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                    {lesson.notes}
                  </p>
                </div>
              )}
              
              {hasAttachments && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">视频附件</p>
                  <div className="space-y-2">
                    {lesson.attachments?.map((attachment) => (
                      <div
                        key={attachment.id}
                        className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                      >
                        <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center text-primary-600">
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {attachment.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatFileSize(attachment.size)}
                          </p>
                        </div>
                        <button className="px-3 py-1.5 text-sm font-medium text-primary-600 hover:bg-primary-50 rounded-lg transition-colors">
                          播放
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500">授课老师</p>
                  <p className="font-medium text-gray-900">{lesson.teacher?.name}</p>
                </div>
                <div>
                  <p className="text-gray-500">记录时间</p>
                  <p className="font-medium text-gray-900">{formatDate(lesson.createdAt)}</p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

interface TimelineProps {
  lessons: LessonRecord[];
  title?: string;
  emptyMessage?: string;
}

export function Timeline({ lessons, title, emptyMessage = '暂无记录' }: TimelineProps) {
  if (lessons.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <svg
            className="mx-auto h-16 w-16 text-gray-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
            />
          </svg>
          <p className="mt-4 text-gray-500">{emptyMessage}</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-0">
      {title && (
        <h3 className="text-lg font-semibold text-gray-900 mb-4">{title}</h3>
      )}
      {lessons.map((lesson, index) => (
        <TimelineItem
          key={lesson.id}
          lesson={lesson}
          isLast={index === lessons.length - 1}
        />
      ))}
    </div>
  );
}
