import React, { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import Head from 'next/head';
import Loading from '@/components/Loading';
import EmptyState from '@/components/EmptyState';
import ErrorMessage from '@/components/ErrorMessage';
import Button from '@/components/Button';
import { AttendanceStatus, Role } from '@prisma/client';
import { formatDate, getAttendanceStatusText, getAttendanceStatusColor, getDayName } from '@/lib/utils';
import { startOfWeek, endOfWeek, addDays, isSameDay, format } from 'date-fns';

interface Class {
  id: string;
  name: string;
  teacher?: { id: string; name: string; avatar?: string };
  _count?: { children: number };
}

interface Child {
  id: string;
  name: string;
  avatar?: string;
  allergies: string[];
  parent: { id: string; name: string };
  attendances: { id: string; status: AttendanceStatus }[];
}

export default function AttendancePage() {
  const { data: session } = useSession();
  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [submitting, setSubmitting] = useState(false);
  const [stats, setStats] = useState<{ total: number; present: number; rate: number } | null>(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportStartDate, setExportStartDate] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  const [exportEndDate, setExportEndDate] = useState(endOfWeek(new Date(), { weekStartsOn: 1 }));

  const fetchClasses = useCallback(async () => {
    try {
      const res = await fetch('/api/classes');
      if (!res.ok) throw new Error('获取班级列表失败');
      const data = await res.json();
      setClasses(data);
      if (data.length > 0 && !selectedClass) {
        setSelectedClass(data[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取数据失败');
    }
  }, [selectedClass]);

  const fetchChildren = useCallback(async () => {
    if (!selectedClass) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/classes/${selectedClass}/children`);
      if (!res.ok) throw new Error('获取孩子列表失败');
      const data = await res.json();
      setChildren(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取数据失败');
    } finally {
      setLoading(false);
    }
  }, [selectedClass]);

  const fetchStats = useCallback(async () => {
    if (!selectedClass) return;
    try {
      const res = await fetch(`/api/attendance?classId=${selectedClass}`);
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error('获取统计失败:', err);
    }
  }, [selectedClass]);

  useEffect(() => {
    if (session?.user.role === Role.TEACHER) {
      fetchClasses();
    }
  }, [session, fetchClasses]);

  useEffect(() => {
    if (selectedClass) {
      fetchChildren();
      fetchStats();
    }
  }, [selectedClass, fetchChildren, fetchStats]);

  const handleAttendanceClick = async (childId: string, currentStatus?: AttendanceStatus) => {
    const statuses = [AttendanceStatus.PRESENT, AttendanceStatus.ABSENT, AttendanceStatus.LEAVE, AttendanceStatus.LATE];
    const currentIndex = currentStatus ? statuses.indexOf(currentStatus) : -1;
    const nextStatus = statuses[(currentIndex + 1) % statuses.length];

    setSubmitting(true);
    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          childId,
          date: selectedDate.toISOString(),
          status: nextStatus,
        }),
      });

      if (res.ok) {
        setChildren((prev) =>
          prev.map((child) =>
            child.id === childId
              ? {
                  ...child,
                  attendances: [{ id: 'temp', status: nextStatus }],
                }
              : child
          )
        );
        fetchStats();
      }
    } catch (err) {
      console.error('记录出勤失败:', err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleExport = async () => {
    try {
      const url = `/api/attendance?classId=${selectedClass}&startDate=${exportStartDate.toISOString()}&endDate=${exportEndDate.toISOString()}&export=true`;
      const a = document.createElement('a');
      a.href = url;
      a.download = `出勤记录_${format(exportStartDate, 'yyyyMMdd')}-${format(exportEndDate, 'yyyyMMdd')}.xlsx`;
      a.click();
      setShowExportModal(false);
    } catch (err) {
      console.error('导出失败:', err);
    }
  };

  const weekDates = Array.from({ length: 5 }, (_, i) => addDays(startOfWeek(selectedDate, { weekStartsOn: 1 }), i));

  const getChildStatus = (child: Child): AttendanceStatus | undefined => {
    const todayAttendance = child.attendances.find((a) => 
      isSameDay(new Date(), selectedDate)
    );
    return todayAttendance?.status;
  };

  if (error) {
    return <ErrorMessage message={error} onRetry={() => { setError(''); fetchClasses(); }} />;
  }

  if (!session) {
    return <Loading fullScreen />;
  }

  if (session.user.role !== Role.TEACHER) {
    return <ErrorMessage title="无权限" message="只有教师可以访问出勤管理页面" />;
  }

  return (
    <>
      <Head>
        <title>出勤管理 - 阳光幼儿园</title>
        <meta name="description" content="幼儿园出勤点名管理页面，支持班级切换、头像点名卡、出勤率统计和导出名册" />
      </Head>

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">出勤管理</h1>
            <p className="text-gray-500 text-sm mt-1">点击孩子头像快速点名</p>
          </div>
          <Button onClick={() => setShowExportModal(true)} variant="secondary">
            📥 导出名册
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">今日人数</p>
                <p className="text-2xl font-bold text-gray-900">{children.length}</p>
              </div>
              <div className="text-3xl">👨‍👩‍👧‍👦</div>
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">本周出勤率</p>
                <p className="text-2xl font-bold text-green-600">{stats?.rate || 0}%</p>
              </div>
              <div className="text-3xl">📊</div>
            </div>
          </div>
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">本周出勤/总</p>
                <p className="text-2xl font-bold text-gray-900">{stats?.present || 0}/{stats?.total || 0}</p>
              </div>
              <div className="text-3xl">✅</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex-1">
              <label className="label">选择班级</label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="input"
              >
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name} ({cls._count?.children || 0}人)
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="label">选择日期</label>
              <div className="flex gap-2 overflow-x-auto pb-2">
                {weekDates.map((date, index) => (
                  <button
                    key={date.toISOString()}
                    onClick={() => setSelectedDate(date)}
                    className={`flex-shrink-0 px-4 py-2 rounded-lg text-center transition-colors ${
                      isSameDay(date, selectedDate)
                        ? 'bg-primary-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    <div className="text-xs">{getDayName(index)}</div>
                    <div className="font-medium">{formatDate(date, 'MM-dd')}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {loading ? (
          <Loading />
        ) : children.length === 0 ? (
          <EmptyState
            title="暂无孩子"
            description="该班级还没有添加孩子"
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {children.map((child) => {
              const status = getChildStatus(child);
              const statusColor = status ? getAttendanceStatusColor(status) : 'bg-gray-100 text-gray-500';
              
              return (
                <button
                  key={child.id}
                  onClick={() => handleAttendanceClick(child.id, status)}
                  disabled={submitting}
                  className="card text-center hover:shadow-md transition-all group"
                >
                  <div className="relative inline-block mb-3">
                    <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden border-4 ${
                      status === AttendanceStatus.PRESENT ? 'border-green-400' :
                      status === AttendanceStatus.ABSENT ? 'border-red-400' :
                      status === AttendanceStatus.LEAVE ? 'border-yellow-400' :
                      status === AttendanceStatus.LATE ? 'border-orange-400' :
                      'border-gray-200'
                    }`}>
                      {child.avatar ? (
                        <img
                          src={child.avatar}
                          alt={child.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-100 flex items-center justify-center text-2xl">
                          👶
                        </div>
                      )}
                    </div>
                    {status && (
                      <div className="absolute -bottom-1 left-1/2 -translate-x-1/2">
                        <span className={`badge ${statusColor} text-xs`}>
                          {getAttendanceStatusText(status)}
                        </span>
                      </div>
                    )}
                  </div>
                  <h4 className="font-medium text-gray-900 text-sm">{child.name}</h4>
                  {child.allergies.length > 0 && (
                    <div className="mt-1 flex flex-wrap justify-center gap-1">
                      {child.allergies.slice(0, 2).map((allergy, i) => (
                        <span key={i} className="text-xs bg-red-50 text-red-600 px-1.5 py-0.5 rounded">
                          ⚠️ {allergy}
                        </span>
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-gray-400 mt-1 group-hover:text-gray-600">
                    {status ? `点击切换` : '点击点名'}
                  </p>
                </button>
              );
            })}
          </div>
        )}

        <div className="card">
          <h3 className="card-title">状态说明</h3>
          <div className="flex flex-wrap gap-3">
            <span className="badge bg-green-100 text-green-800">出勤 (点击头像可循环切换状态)</span>
            <span className="badge bg-red-100 text-red-800">缺勤</span>
            <span className="badge bg-yellow-100 text-yellow-800">请假</span>
            <span className="badge bg-orange-100 text-orange-800">迟到</span>
          </div>
        </div>
      </div>

      {showExportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold mb-4">导出出勤记录</h3>
            <div className="space-y-4">
              <div>
                <label className="label">开始日期</label>
                <input
                  type="date"
                  value={format(exportStartDate, 'yyyy-MM-dd')}
                  onChange={(e) => setExportStartDate(new Date(e.target.value))}
                  className="input"
                />
              </div>
              <div>
                <label className="label">结束日期</label>
                <input
                  type="date"
                  value={format(exportEndDate, 'yyyy-MM-dd')}
                  onChange={(e) => setExportEndDate(new Date(e.target.value))}
                  className="input"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <Button variant="secondary" onClick={() => setShowExportModal(false)}>
                取消
              </Button>
              <Button onClick={handleExport}>
                导出 Excel
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
