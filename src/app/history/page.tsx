'use client';

import { useState, useEffect } from 'react';
import { useAuth, ParentOnly } from '@/contexts/AuthContext';
import { LoadingPage, CardSkeleton } from '@/components/ui/Loading';
import { Card, CardHeader, CardContent, InfoCard } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Timeline } from '@/components/shared/Timeline';
import { getStudentLessons, mockPackages } from '@/lib/mockData';
import { LessonStatus } from '@prisma/client';
import { formatDate, cn } from '@/lib/utils';

function HistoryPageContent() {
  const [isLoading, setIsLoading] = useState(true);
  const [lessons, setLessons] = useState<any[]>([]);
  const [filter, setFilter] = useState<'all' | LessonStatus>('all');
  const [expandedStats, setExpandedStats] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLessons(getStudentLessons('student-1'));
      setIsLoading(false);
    }, 600);
    return () => clearTimeout(timer);
  }, []);

  const filteredLessons = filter === 'all'
    ? lessons
    : lessons.filter(l => l.status === filter);

  const stats = {
    total: lessons.length,
    completed: lessons.filter(l => l.status === LessonStatus.COMPLETED).length,
    leave: lessons.filter(l => l.status === LessonStatus.LEAVE).length,
    makeup: lessons.filter(l => l.status === LessonStatus.MAKEUP).length,
    withNotes: lessons.filter(l => l.notes && l.notes.length > 0).length,
    withAttachments: lessons.filter(l => l.attachments && l.attachments.length > 0).length,
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
          <div className="h-5 w-72 bg-gray-200 rounded animate-pulse mt-2" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <CardSkeleton />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">学习记录</h1>
        <p className="text-gray-500 mt-1">查看孩子的所有上课记录和学习进度</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <InfoCard
          label="总课时数"
          value={stats.total}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />
        <InfoCard
          label="已完成"
          value={stats.completed}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <InfoCard
          label="请假次数"
          value={stats.leave}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <InfoCard
          label="补课次数"
          value={stats.makeup}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          }
        />
      </div>

      <Card className="mb-6">
        <CardHeader
          title="详细统计"
          action={
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setExpandedStats(!expandedStats)}
            >
              {expandedStats ? '收起' : '展开'}
            </Button>
          }
        />
        {expandedStats && (
          <CardContent className="animate-fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 bg-accent-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <svg className="w-5 h-5 text-accent-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  <span className="font-medium text-accent-800">有备注的课程</span>
                </div>
                <p className="text-2xl font-bold text-accent-700">{stats.withNotes}</p>
                <p className="text-sm text-accent-600 mt-1">
                  占比 {stats.total > 0 ? Math.round((stats.withNotes / stats.total) * 100) : 0}%
                </p>
              </div>
              <div className="p-4 bg-primary-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  <span className="font-medium text-primary-800">有视频附件</span>
                </div>
                <p className="text-2xl font-bold text-primary-700">{stats.withAttachments}</p>
                <p className="text-sm text-primary-600 mt-1">
                  占比 {stats.total > 0 ? Math.round((stats.withAttachments / stats.total) * 100) : 0}%
                </p>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">筛选记录</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setFilter('all')}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
              filter === 'all'
                ? 'bg-primary-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            )}
          >
            全部 ({stats.total})
          </button>
          <button
            onClick={() => setFilter(LessonStatus.COMPLETED)}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
              filter === LessonStatus.COMPLETED
                ? 'bg-accent-500 text-white'
                : 'bg-accent-50 text-accent-700 hover:bg-accent-100'
            )}
          >
            已完成 ({stats.completed})
          </button>
          <button
            onClick={() => setFilter(LessonStatus.LEAVE)}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
              filter === LessonStatus.LEAVE
                ? 'bg-warning-500 text-white'
                : 'bg-warning-50 text-warning-700 hover:bg-warning-100'
            )}
          >
            请假 ({stats.leave})
          </button>
          <button
            onClick={() => setFilter(LessonStatus.MAKEUP)}
            className={cn(
              'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
              filter === LessonStatus.MAKEUP
                ? 'bg-primary-500 text-white'
                : 'bg-primary-50 text-primary-700 hover:bg-primary-100'
            )}
          >
            补课 ({stats.makeup})
          </button>
        </div>
      </div>

      <Card>
        <CardHeader
          title={`上课记录 (${filteredLessons.length})`}
          action={
            filter !== 'all' && (
              <Button variant="ghost" size="sm" onClick={() => setFilter('all')}>
                清除筛选
              </Button>
            )
          }
        />
        <CardContent>
          <Timeline
            lessons={filteredLessons}
            emptyMessage={
              filter === 'all'
                ? '暂无上课记录'
                : `暂无${filter === LessonStatus.COMPLETED ? '已完成' : filter === LessonStatus.LEAVE ? '请假' : '补课'}记录`
            }
          />
        </CardContent>
      </Card>
    </div>
  );
}

export default function HistoryPage() {
  return (
    <ParentOnly>
      <HistoryPageContent />
    </ParentOnly>
  );
}
