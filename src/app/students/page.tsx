'use client';

import { useState, useEffect } from 'react';
import { useAuth, TeacherOnly } from '@/contexts/AuthContext';
import { LoadingPage, CardSkeleton } from '@/components/ui/Loading';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Badge, ProgressBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { mockStudents, mockPackages, getStudentLessons } from '@/lib/mockData';
import { formatDate, getDaysUntilExpire, isExpiringSoon, isExpired, cn } from '@/lib/utils';

function StudentCard({ student }: { student: typeof mockStudents[0] }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const studentPackages = mockPackages.filter(p => p.studentId === student.id);
  const studentLessons = getStudentLessons(student.id);

  const totalRemaining = studentPackages.reduce((sum, p) => sum + p.totalRemainingHours, 0);
  const hasExpiringPackages = studentPackages.some(p => 
    p.expireDate && isExpiringSoon(p.expireDate) && !isExpired(p.expireDate)
  );

  return (
    <Card
      className={cn(
        'overflow-hidden transition-all',
        isExpanded && 'ring-2 ring-primary-200'
      )}
    >
      <CardContent className="p-5">
        <div
          className="flex items-center gap-4 cursor-pointer"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <img
            src={student.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'}
            alt={student.name}
            className="w-14 h-14 rounded-full border-2 border-gray-100"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-gray-900 truncate">{student.name}</h3>
              {hasExpiringPackages && (
                <Badge variant="warning" size="sm">
                  课时即将到期
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
              <span>{studentPackages.length} 个课程</span>
              <span>剩余 {totalRemaining} 课时</span>
            </div>
          </div>
          <svg
            className={cn(
              'w-5 h-5 text-gray-400 transition-transform flex-shrink-0',
              isExpanded && 'rotate-180'
            )}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>

        {isExpanded && (
          <div className="mt-6 pt-6 border-t border-gray-100 animate-fade-in">
            <div className="mb-6">
              <h4 className="text-sm font-medium text-gray-700 mb-3">课时包详情</h4>
              <div className="space-y-3">
                {studentPackages.map((pkg) => {
                  const daysLeft = pkg.expireDate ? getDaysUntilExpire(pkg.expireDate) : null;
                  const isPkgExpiring = pkg.expireDate ? isExpiringSoon(pkg.expireDate) : false;
                  const isPkgExpired = pkg.expireDate ? isExpired(pkg.expireDate) : false;

                  return (
                    <div
                      key={pkg.id}
                      className={cn(
                        'p-4 rounded-lg border',
                        isPkgExpired
                          ? 'bg-gray-50 border-gray-200'
                          : isPkgExpiring
                          ? 'bg-warning-50 border-warning-200'
                          : 'bg-white border-gray-200'
                      )}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="font-medium text-gray-900">{pkg.course?.name}</p>
                          {pkg.expireDate && (
                            <p className="text-sm text-gray-500">
                              有效期至: {formatDate(pkg.expireDate)}
                            </p>
                          )}
                        </div>
                        {isPkgExpired ? (
                          <Badge variant="danger" size="sm">已过期</Badge>
                        ) : isPkgExpiring ? (
                          <Badge variant="warning" size="sm">
                            {daysLeft} 天后到期
                          </Badge>
                        ) : null}
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">常规课时</p>
                          <ProgressBadge
                            current={pkg.usedRegularHours}
                            total={pkg.regularHours}
                            size="sm"
                          />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500 mb-1">赠送课时</p>
                          <ProgressBadge
                            current={pkg.usedBonusHours}
                            total={pkg.bonusHours || 0}
                            size="sm"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 mb-3">最近上课记录</h4>
              <div className="space-y-2">
                {studentLessons.slice(0, 3).map((lesson) => (
                  <div
                    key={lesson.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <Badge className="bg-primary-50 text-primary-700 border-primary-200" size="sm">
                        {lesson.course?.name}
                      </Badge>
                      <span className="text-sm text-gray-600">
                        {formatDate(lesson.lessonDate)}
                      </span>
                    </div>
                    <Badge className={cn(
                      lesson.status === 'COMPLETED' ? 'bg-accent-50 text-accent-700 border-accent-200' :
                      lesson.status === 'LEAVE' ? 'bg-warning-50 text-warning-700 border-warning-200' :
                      'bg-primary-50 text-primary-700 border-primary-200'
                    )} size="sm">
                      {lesson.status === 'COMPLETED' ? '已完成' :
                       lesson.status === 'LEAVE' ? '请假' :
                       lesson.status === 'MAKEUP' ? '补课' : lesson.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <Button className="flex-1">
                记录消课
              </Button>
              <Button variant="outline" className="flex-1">
                查看详情
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function StudentsPageContent() {
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 600);
    return () => clearTimeout(timer);
  }, []);

  const filteredStudents = mockStudents.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
          <div className="h-5 w-72 bg-gray-200 rounded animate-pulse mt-2" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">学生管理</h1>
        <p className="text-gray-500 mt-1">查看和管理所有学生的课时情况</p>
      </div>

      <div className="mb-6">
        <div className="relative">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            type="text"
            placeholder="搜索学生姓名..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredStudents.length > 0 ? (
          filteredStudents.map((student) => (
            <StudentCard key={student.id} student={student} />
          ))
        ) : (
          <div className="col-span-full">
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
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
                <p className="mt-4 text-gray-500">
                  {searchTerm ? '未找到匹配的学生' : '暂无学生数据'}
                </p>
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      <div className="mt-8">
        <Card className="bg-primary-50 border-primary-100">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-gray-900">快捷操作</h3>
                <p className="text-sm text-gray-600 mt-1">快速为任意学生记录消课</p>
              </div>
              <Button size="lg">
                一键消课
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function StudentsPage() {
  return (
    <TeacherOnly>
      <StudentsPageContent />
    </TeacherOnly>
  );
}
