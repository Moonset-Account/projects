'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { LoadingPage, CardSkeleton } from '@/components/ui/Loading';
import { TeacherOnly, ParentOnly } from '@/components/ui/RoleGuard';
import { LessonCheckinForm } from '@/components/teacher/LessonCheckinForm';
import { Timeline } from '@/components/shared/Timeline';
import { Card, CardHeader, CardContent, InfoCard } from '@/components/ui/Card';
import { Badge, ProgressBadge } from '@/components/ui/Badge';
import { getTeacherLessons, getStudentLessons, mockPackages, mockStudents, getExpiringPackages } from '@/lib/mockData';
import { formatDate, getDaysUntilExpire, isExpiringSoon, isExpired } from '@/lib/utils';
import { LessonPackage } from '@/types';

function TeacherDashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [lessons, setLessons] = useState<any[]>([]);
  const [expiringPackages, setExpiringPackages] = useState<LessonPackage[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLessons(getTeacherLessons('mock-teacher-id'));
      setExpiringPackages(getExpiringPackages());
      setIsLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const handleRefresh = () => {
    setIsLoading(true);
    setTimeout(() => {
      setLessons(getTeacherLessons('mock-teacher-id'));
      setExpiringPackages(getExpiringPackages());
      setIsLoading(false);
    }, 500);
  };

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <CardSkeleton />
          </div>
          <div className="lg:col-span-2">
            <CardSkeleton />
            <CardSkeleton className="mt-6" />
          </div>
        </div>
      </div>
    );
  }

  const totalStudents = mockStudents.length;
  const totalLessonsThisMonth = lessons.length;
  const expiringCount = expiringPackages.length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">教师工作台</h1>
        <p className="text-gray-500 mt-1">管理课程、记录消课、查看学生情况</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <InfoCard
          label="学生总数"
          value={totalStudents}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
          }
        />
        <InfoCard
          label="本月消课"
          value={totalLessonsThisMonth}
          trend="较上周 +5"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          }
        />
        <InfoCard
          label="即将到期"
          value={expiringCount}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <InfoCard
          label="待处理请假"
          value={2}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <LessonCheckinForm onSuccess={handleRefresh} />

          {expiringPackages.length > 0 && (
            <Card className="mt-6 border-warning-200 bg-warning-50">
              <CardHeader title="⚠️ 课时即将到期" />
              <CardContent className="space-y-3">
                {expiringPackages.map((pkg) => {
                  const student = mockStudents.find(s => s.id === pkg.studentId);
                  const daysLeft = pkg.expireDate ? getDaysUntilExpire(pkg.expireDate) : 0;
                  return (
                    <div key={pkg.id} className="flex items-center justify-between p-3 bg-white rounded-lg">
                      <div>
                        <p className="font-medium text-gray-900">{student?.name}</p>
                        <p className="text-sm text-gray-500">{pkg.course?.name}</p>
                      </div>
                      <Badge variant="warning" size="sm">
                        {daysLeft} 天后到期
                      </Badge>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="最近消课记录"
              action={
                <button
                  onClick={handleRefresh}
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                >
                  刷新
                </button>
              }
            />
            <CardContent>
              <Timeline lessons={lessons.slice(0, 5)} />
              {lessons.length > 5 && (
                <div className="mt-4 text-center">
                  <button className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                    查看全部记录 →
                  </button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ParentDashboard() {
  const [isLoading, setIsLoading] = useState(true);
  const [lessons, setLessons] = useState<any[]>([]);
  const [packages, setPackages] = useState<any[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLessons(getStudentLessons('student-1'));
      setPackages(mockPackages.filter(p => p.studentId === 'student-1'));
      setIsLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <CardSkeleton className="mt-6" />
      </div>
    );
  }

  const totalRegularRemaining = packages.reduce((sum, p) => sum + p.remainingRegularHours, 0);
  const totalBonusRemaining = packages.reduce((sum, p) => sum + p.remainingBonusHours, 0);
  const completedLessons = lessons.filter(l => l.status === 'COMPLETED').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">课时统计</h1>
        <p className="text-gray-500 mt-1">查看孩子的课时剩余情况和学习进度</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <InfoCard
          label="常规课时剩余"
          value={totalRegularRemaining}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <InfoCard
          label="赠送课时剩余"
          value={totalBonusRemaining}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <InfoCard
          label="已完成课程"
          value={completedLessons}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          }
        />
        <InfoCard
          label="在学课程"
          value={packages.length}
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
          }
        />
      </div>

      <div className="mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">课时包进度</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {packages.map((pkg) => {
            const daysLeft = pkg.expireDate ? getDaysUntilExpire(pkg.expireDate) : null;
            const isExpiring = pkg.expireDate ? isExpiringSoon(pkg.expireDate) : false;
            const isPkgExpired = pkg.expireDate ? isExpired(pkg.expireDate) : false;

            return (
              <Card
                key={pkg.id}
                className={cn(
                  'overflow-hidden',
                  isExpiring && !isPkgExpired && 'border-warning-200',
                  isPkgExpired && 'border-gray-200 bg-gray-50'
                )}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">{pkg.course?.name}</h3>
                      {pkg.expireDate && (
                        <p className="text-sm text-gray-500 mt-1">
                          有效期至: {formatDate(pkg.expireDate)}
                        </p>
                      )}
                    </div>
                    {isPkgExpired ? (
                      <Badge variant="danger" size="sm">已过期</Badge>
                    ) : isExpiring ? (
                      <Badge variant="warning" size="sm">
                        {daysLeft} 天后到期
                      </Badge>
                    ) : null}
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-gray-500 mb-1">常规课时</p>
                      <ProgressBadge
                        current={pkg.usedRegularHours}
                        total={pkg.regularHours}
                        size="sm"
                      />
                    </div>
                    <div>
                      <p className="text-sm text-gray-500 mb-1">赠送课时</p>
                      <ProgressBadge
                        current={pkg.usedBonusHours}
                        total={pkg.bonusHours || 0}
                        size="sm"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <div className="flex gap-2">
                      <Badge variant="primary" size="sm">
                        常规剩余 {pkg.remainingRegularHours} 节
                      </Badge>
                      {pkg.remainingBonusHours > 0 && (
                        <Badge variant="success" size="sm">
                          赠送剩余 {pkg.remainingBonusHours} 节
                        </Badge>
                      )}
                    </div>
                    <span className="text-sm text-gray-500">
                      总计剩余 {pkg.totalRemainingHours} 节
                    </span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      <Card>
        <CardHeader title="最近学习记录" />
        <CardContent>
          <Timeline lessons={lessons.slice(0, 5)} />
        </CardContent>
      </Card>
    </div>
  );
}

export default function HomePage() {
  const { isLoading } = useAuth();

  if (isLoading) {
    return <LoadingPage message="加载中..." />;
  }

  return (
    <>
      <TeacherOnly>
        <TeacherDashboard />
      </TeacherOnly>
      <ParentOnly>
        <ParentDashboard />
      </ParentOnly>
    </>
  );
}
