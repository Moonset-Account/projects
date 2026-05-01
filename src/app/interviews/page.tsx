'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  Plus, Search, Filter, Calendar as CalendarIcon, List, 
  ChevronLeft, ChevronRight, Edit, Trash2, Eye, Check, 
  XCircle, Clock, AlertCircle, MessageSquare, Star
} from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, isToday } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { mockInterviews, mockNannies, interviewStatusOptions, Interview, Nanny } from '@/lib/mockData';
import { getStatusBadge, formatDate, formatDateTime, calculateAverageRating } from '@/lib/utils';
import LoadingSpinner, { LoadingPage } from '@/components/Loading';
import EmptyState, { ErrorState } from '@/components/EmptyState';
import Drawer from '@/components/Drawer';
import { Input, Textarea, Select, TagInput, Checkbox } from '@/components/Form';
import Button from '@/components/Button';
import RatingStars, { RatingBar, ScoreCard } from '@/components/Rating';
import Timeline, { createInterviewTimeline } from '@/components/Timeline';

type ViewMode = 'calendar' | 'list';

export default function InterviewsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [nannies, setNannies] = useState<Nanny[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [selectedInterview, setSelectedInterview] = useState<Interview | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  const [formData, setFormData] = useState<Partial<Interview>>({
    title: '',
    customerName: '',
    customerPhone: '',
    scheduledAt: undefined,
    location: '',
    nannyId: '',
    status: 'SCHEDULED',
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        await new Promise(resolve => setTimeout(resolve, 500));
        setInterviews(mockInterviews);
        setNannies(mockNannies);
        setLoading(false);
      } catch (err) {
        setError('加载数据失败，请稍后重试');
        setLoading(false);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    const interviewId = searchParams.get('id');
    if (interviewId) {
      const interview = interviews.find(i => i.id === interviewId);
      if (interview) {
        setSelectedInterview(interview);
        setIsDrawerOpen(true);
      }
    }
    
    const mode = searchParams.get('view') as ViewMode;
    if (mode && ['calendar', 'list'].includes(mode)) {
      setViewMode(mode);
    }
    
    const status = searchParams.get('status');
    if (status) {
      setStatusFilter(status);
    }
  }, [searchParams, interviews]);

  const updateUrlParams = useCallback((params: { 
    interviewId?: string; 
    viewMode?: ViewMode;
    status?: string;
  }) => {
    const newParams = new URLSearchParams(searchParams);
    
    if (params.interviewId) {
      newParams.set('id', params.interviewId);
    } else if (params.interviewId === undefined && newParams.has('id')) {
      // 不清除，让用户自己决定
    }
    
    if (params.viewMode) {
      newParams.set('view', params.viewMode);
    }
    
    if (params.status) {
      newParams.set('status', params.status);
    } else if (params.status === '') {
      newParams.delete('status');
    }
    
    router.replace(`/interviews?${newParams.toString()}`);
  }, [router, searchParams]);

  const handleViewModeChange = (mode: ViewMode) => {
    setViewMode(mode);
    updateUrlParams({ viewMode: mode });
  };

  const handleStatusFilterChange = (status: string) => {
    setStatusFilter(status);
    updateUrlParams({ status });
  };

  const filteredInterviews = useMemo(() => {
    return interviews.filter(interview => {
      const matchesSearch = searchTerm === '' || 
        interview.title.includes(searchTerm) || 
        (interview.customerName && interview.customerName.includes(searchTerm)) ||
        (interview.nanny?.name && interview.nanny.name.includes(searchTerm));
      const matchesStatus = statusFilter === '' || interview.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [interviews, searchTerm, statusFilter]);

  const calendarDays = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const getInterviewsForDate = (date: Date) => {
    return filteredInterviews.filter(interview => {
      if (!interview.scheduledAt) return false;
      return isSameDay(new Date(interview.scheduledAt), date);
    });
  };

  const handleViewInterview = (interview: Interview) => {
    setSelectedInterview(interview);
    setIsEditMode(false);
    setIsDrawerOpen(true);
    updateUrlParams({ interviewId: interview.id });
  };

  const handleEditInterview = (interview: Interview) => {
    setSelectedInterview(interview);
    setFormData({ 
      ...interview, 
      scheduledAt: interview.scheduledAt ? new Date(interview.scheduledAt) : undefined 
    });
    setIsEditMode(true);
    setIsCreating(false);
    setIsDrawerOpen(true);
    updateUrlParams({ interviewId: interview.id });
  };

  const handleCreateInterview = () => {
    setFormData({
      title: '',
      customerName: '',
      customerPhone: '',
      scheduledAt: undefined,
      location: '',
      nannyId: '',
      status: 'SCHEDULED',
    });
    setIsEditMode(true);
    setIsCreating(true);
    setSelectedInterview(null);
    setIsDrawerOpen(true);
    updateUrlParams({});
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
    setIsEditMode(false);
    setIsCreating(false);
    setSelectedInterview(null);
  };

  const handleFormChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!formData.title || !formData.nannyId) {
      alert('请填写必填项：面试标题、选择月嫂');
      return;
    }

    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const selectedNanny = nannies.find(n => n.id === formData.nannyId);
      
      if (isCreating) {
        const newInterview: Interview = {
          ...formData,
          id: Math.random().toString(36).substring(2, 15),
          nanny: selectedNanny,
          nannyId: formData.nannyId || '',
          status: formData.status as any || 'SCHEDULED',
          createdAt: new Date(),
          updatedAt: new Date(),
        } as any;
        setInterviews(prev => [...prev, newInterview]);
      } else if (selectedInterview) {
        setInterviews(prev => prev.map(i => 
          i.id === selectedInterview.id ? { 
            ...i, 
            ...formData, 
            nanny: selectedNanny || i.nanny,
            updatedAt: new Date() 
          } : i
        ));
      }
      
      handleCloseDrawer();
    } catch (err) {
      alert('保存失败，请重试');
    }
  };

  const handleDelete = async (interview: Interview) => {
    if (!confirm(`确定要删除面试 "${interview.title}" 吗？`)) return;
    
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      setInterviews(prev => prev.filter(i => i.id !== interview.id));
      if (selectedInterview?.id === interview.id) {
        handleCloseDrawer();
      }
    } catch (err) {
      alert('删除失败，请重试');
    }
  };

  const handleBulkStatusChange = async (newStatus: string) => {
    if (selectedIds.length === 0) return;
    if (!confirm(`确定要将 ${selectedIds.length} 个面试的状态更改为 "${interviewStatusOptions.find(o => o.value === newStatus)?.label}" 吗？`)) return;
    
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      setInterviews(prev => prev.map(i => 
        selectedIds.includes(i.id) ? { ...i, status: newStatus as any, updatedAt: new Date() } : i
      ));
      setSelectedIds([]);
    } catch (err) {
      alert('批量操作失败，请重试');
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredInterviews.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredInterviews.map(i => i.id));
    }
  };

  if (loading) {
    return <LoadingPage message="加载面试档期中..." />;
  }

  if (error) {
    return <ErrorState title="加载失败" message={error} onRetry={() => window.location.reload()} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">面试档期管理</h1>
          <p className="text-sm text-gray-500 mt-1">管理面试排期、状态流转和客户反馈</p>
        </div>
        <Button onClick={handleCreateInterview}>
          <Plus className="w-4 h-4 mr-2" />
          新建面试
        </Button>
      </div>

      <div className="card">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="搜索面试标题、客户姓名、月嫂姓名..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
          <div className="sm:w-48">
            <Select
              value={statusFilter}
              onChange={(e) => handleStatusFilterChange(e.target.value)}
              options={[
                { value: '', label: '全部状态' },
                ...interviewStatusOptions,
              ]}
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => handleViewModeChange('list')}
              className={`px-3 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                viewMode === 'list' 
                  ? 'bg-primary-100 text-primary-700' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <List className="w-4 h-4" />
              <span className="text-sm">列表</span>
            </button>
            <button
              onClick={() => handleViewModeChange('calendar')}
              className={`px-3 py-2 rounded-lg flex items-center gap-2 transition-colors ${
                viewMode === 'calendar' 
                  ? 'bg-primary-100 text-primary-700' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <CalendarIcon className="w-4 h-4" />
              <span className="text-sm">日历</span>
            </button>
          </div>
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div className="card bg-primary-50 border-primary-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Check className="w-5 h-5 text-primary-600" />
              <span className="text-primary-900 font-medium">
                已选择 {selectedIds.length} 个面试
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Select
                value=""
                onChange={(e) => e.target.value && handleBulkStatusChange(e.target.value)}
                options={[
                  { value: '', label: '批量更改状态' },
                  ...interviewStatusOptions,
                ]}
              />
              <Button variant="secondary" onClick={() => setSelectedIds([])}>
                取消选择
              </Button>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'calendar' ? (
        <CalendarView
          currentMonth={currentMonth}
          setCurrentMonth={setCurrentMonth}
          calendarDays={calendarDays}
          getInterviewsForDate={getInterviewsForDate}
          onViewInterview={handleViewInterview}
          selectedIds={selectedIds}
          onToggleSelect={toggleSelect}
        />
      ) : (
        <ListView
          interviews={filteredInterviews}
          selectedIds={selectedIds}
          onToggleSelect={toggleSelect}
          onToggleSelectAll={toggleSelectAll}
          onViewInterview={handleViewInterview}
          onEditInterview={handleEditInterview}
          onDeleteInterview={handleDelete}
        />
      )}

      <Drawer
        isOpen={isDrawerOpen}
        onClose={handleCloseDrawer}
        title={isEditMode ? (isCreating ? '新建面试' : '编辑面试') : '面试详情'}
        size="lg"
        position="right"
      >
        <div className="p-6">
          {!isEditMode && selectedInterview ? (
            <InterviewDetailView 
              interview={selectedInterview} 
              onEdit={() => handleEditInterview(selectedInterview)}
            />
          ) : (
            <InterviewFormView
              formData={formData}
              nannies={nannies}
              onChange={handleFormChange}
              onSave={handleSave}
              onCancel={handleCloseDrawer}
              isCreating={isCreating}
            />
          )}
        </div>
      </Drawer>
    </div>
  );
}

function CalendarView({
  currentMonth,
  setCurrentMonth,
  calendarDays,
  getInterviewsForDate,
  onViewInterview,
  selectedIds,
  onToggleSelect,
}: {
  currentMonth: Date;
  setCurrentMonth: (date: Date) => void;
  calendarDays: Date[];
  getInterviewsForDate: (date: Date) => Interview[];
  onViewInterview: (interview: Interview) => void;
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
}) {
  const weekDays = ['日', '一', '二', '三', '四', '五', '六'];

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-semibold text-gray-900">
          {format(currentMonth, 'yyyy年MM月', { locale: zhCN })}
        </h2>
        <button
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {weekDays.map(day => (
          <div key={day} className="text-center py-2 text-sm font-medium text-gray-500">
            {day}
          </div>
        ))}
        {calendarDays.map((day, index) => {
          const dayInterviews = getInterviewsForDate(day);
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const isTodayDate = isToday(day);

          return (
            <div
              key={index}
              className={`min-h-24 p-2 border rounded-lg ${
                isCurrentMonth 
                  ? isTodayDate 
                    ? 'bg-primary-50 border-primary-200' 
                    : 'bg-white border-gray-200'
                  : 'bg-gray-50 border-gray-100'
              }`}
            >
              <div className="flex justify-between items-start mb-1">
                <span className={`text-sm ${
                  isCurrentMonth 
                    ? isTodayDate ? 'font-bold text-primary-600' : 'text-gray-900'
                    : 'text-gray-400'
                }`}>
                  {format(day, 'd')}
                </span>
                {dayInterviews.length > 0 && (
                  <span className="badge badge-primary text-xs">
                    {dayInterviews.length}
                  </span>
                )}
              </div>
              <div className="space-y-1">
                {dayInterviews.slice(0, 3).map(interview => {
                  const statusBadge = getStatusBadge(interview.status);
                  return (
                    <div
                      key={interview.id}
                      onClick={() => onViewInterview(interview)}
                      className="text-xs p-1.5 rounded bg-gray-50 hover:bg-gray-100 cursor-pointer transition-colors group"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-900 truncate">
                          {interview.nanny?.name || '未知月嫂'}
                        </span>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(interview.id)}
                          onChange={(e) => {
                            e.stopPropagation();
                            onToggleSelect(interview.id);
                          }}
                          onClick={(e) => e.stopPropagation()}
                          className="w-3 h-3 text-primary-600 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                        />
                      </div>
                      {interview.scheduledAt && (
                        <p className="text-gray-500 mt-0.5">
                          {format(new Date(interview.scheduledAt), 'HH:mm')}
                        </p>
                      )}
                    </div>
                  );
                })}
                {dayInterviews.length > 3 && (
                  <p className="text-xs text-gray-500">+{dayInterviews.length - 3} 更多</p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ListView({
  interviews,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onViewInterview,
  onEditInterview,
  onDeleteInterview,
}: {
  interviews: Interview[];
  selectedIds: string[];
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  onViewInterview: (interview: Interview) => void;
  onEditInterview: (interview: Interview) => void;
  onDeleteInterview: (interview: Interview) => void;
}) {
  if (interviews.length === 0) {
    return (
      <EmptyState
        title="暂无面试档期"
        description="点击上方按钮创建第一个面试档期"
        action={
          <Button onClick={() => window.location.reload()}>
            刷新
          </Button>
        }
      />
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left">
                <input
                  type="checkbox"
                  checked={selectedIds.length === interviews.length && interviews.length > 0}
                  onChange={onToggleSelectAll}
                  className="w-4 h-4 text-primary-600 rounded"
                />
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                面试标题
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                月嫂
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                客户
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                预约时间
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                状态
              </th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                反馈
              </th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                操作
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {interviews.map((interview) => {
              const statusBadge = getStatusBadge(interview.status);
              return (
                <tr 
                  key={interview.id} 
                  className="hover:bg-gray-50 transition-colors"
                >
                  <td className="px-4 py-4">
                    <input
                      type="checkbox"
                      checked={selectedIds.includes(interview.id)}
                      onChange={() => onToggleSelect(interview.id)}
                      className="w-4 h-4 text-primary-600 rounded"
                    />
                  </td>
                  <td className="px-4 py-4">
                    <div className="text-sm font-medium text-gray-900">
                      {interview.title}
                    </div>
                    {interview.location && (
                      <div className="text-xs text-gray-500 mt-1">
                        {interview.location}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    {interview.nanny ? (
                      <div className="flex items-center gap-2">
                        <img
                          src={interview.nanny.avatar || 'https://api.dicebear.com/8.x/avataaars/svg?seed=default'}
                          alt={interview.nanny.name}
                          className="w-8 h-8 rounded-full"
                        />
                        <span className="text-sm text-gray-900">{interview.nanny.name}</span>
                      </div>
                    ) : (
                      <span className="text-sm text-gray-500">未分配</span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <div className="text-sm text-gray-900">
                      {interview.customerName || '未填写'}
                    </div>
                    {interview.customerPhone && (
                      <div className="text-xs text-gray-500">{interview.customerPhone}</div>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <div className="text-sm text-gray-900">
                      {interview.scheduledAt ? formatDateTime(interview.scheduledAt) : '未设置'}
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <span className={`badge ${statusBadge.className}`}>
                      {statusBadge.label}
                    </span>
                  </td>
                  <td className="px-4 py-4">
                    {interview.feedback ? (
                      <div className="flex items-center gap-1">
                        <RatingStars rating={interview.feedback.overallRating} size="sm" />
                        <MessageSquare className="w-4 h-4 text-gray-400" />
                      </div>
                    ) : (
                      <span className="text-sm text-gray-400">无</span>
                    )}
                  </td>
                  <td className="px-4 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => onViewInterview(interview)}
                        className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded transition-colors"
                        title="查看详情"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onEditInterview(interview)}
                        className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded transition-colors"
                        title="编辑"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDeleteInterview(interview)}
                        className="p-1.5 text-gray-400 hover:text-danger-600 hover:bg-danger-50 rounded transition-colors"
                        title="删除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function InterviewDetailView({ 
  interview, 
  onEdit 
}: { 
  interview: Interview; 
  onEdit: () => void;
}) {
  const statusBadge = getStatusBadge(interview.status);
  const timelineItems = createInterviewTimeline(interview);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-gray-900">{interview.title}</h2>
            <span className={`badge ${statusBadge.className}`}>
              {statusBadge.label}
            </span>
          </div>
          <p className="text-gray-500 mt-1">
            创建于 {formatDateTime(interview.createdAt)}
          </p>
        </div>
        <Button onClick={onEdit}>
          <Edit className="w-4 h-4 mr-2" />
          编辑
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {interview.nanny && (
          <div className="col-span-2 p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-500 mb-2">月嫂</p>
            <div className="flex items-center gap-3">
              <img
                src={interview.nanny.avatar || 'https://api.dicebear.com/8.x/avataaars/svg?seed=default'}
                alt={interview.nanny.name}
                className="w-12 h-12 rounded-full"
              />
              <div>
                <p className="font-medium text-gray-900">{interview.nanny.name}</p>
                <p className="text-sm text-gray-500">
                  {interview.nanny.age}岁 · {interview.nanny.experience}年经验
                </p>
              </div>
            </div>
          </div>
        )}
        <div>
          <p className="text-sm text-gray-500">客户姓名</p>
          <p className="font-medium text-gray-900">{interview.customerName || '未填写'}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">客户电话</p>
          <p className="font-medium text-gray-900">{interview.customerPhone || '未填写'}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500">预约时间</p>
          <p className="font-medium text-gray-900">
            {interview.scheduledAt ? formatDateTime(interview.scheduledAt) : '未设置'}
          </p>
        </div>
        <div>
          <p className="text-sm text-gray-500">实际时间</p>
          <p className="font-medium text-gray-900">
            {interview.actualAt ? formatDateTime(interview.actualAt) : '未开始'}
          </p>
        </div>
        <div className="col-span-2">
          <p className="text-sm text-gray-500">面试地点</p>
          <p className="font-medium text-gray-900">{interview.location || '未设置'}</p>
        </div>
      </div>

      {interview.feedback && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-primary-500" />
            客户反馈
          </h3>
          
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <RatingStars rating={interview.feedback.overallRating} size="lg" showValue />
              </div>
              <span className={`badge ${interview.feedback.recommended ? 'badge-success' : 'badge-warning'}`}>
                {interview.feedback.recommended ? '推荐录用' : '需要考虑'}
              </span>
            </div>

            {interview.feedback.comments && (
              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-gray-700">{interview.feedback.comments}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 mb-4">
              {interview.feedback.strengths.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                    <Check className="w-4 h-4 text-success-500" />
                    优势
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {interview.feedback.strengths.map((s, i) => (
                      <span key={i} className="badge badge-success">{s}</span>
                    ))}
                  </div>
                </div>
              )}
              {interview.feedback.weaknesses.length > 0 && (
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4 text-warning-500" />
                    待改进
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {interview.feedback.weaknesses.map((w, i) => (
                      <span key={i} className="badge badge-warning">{w}</span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <ScoreCard
              title="分项评分"
              scores={[
                { category: '专业技能', score: interview.feedback.skillsScore, maxScore: 5 },
                { category: '沟通能力', score: interview.feedback.communicationScore, maxScore: 5 },
                { category: '服务态度', score: interview.feedback.attitudeScore, maxScore: 5 },
                { category: '经验匹配', score: interview.feedback.experienceScore, maxScore: 5 },
              ]}
              overallScore={
                interview.feedback.skillsScore +
                interview.feedback.communicationScore +
                interview.feedback.attitudeScore +
                interview.feedback.experienceScore
              }
              overallMaxScore={20}
            />
          </div>
        </div>
      )}

      {timelineItems.length > 0 && (
        <Timeline items={timelineItems} title="面试时间线" />
      )}
    </div>
  );
}

function InterviewFormView({
  formData,
  nannies,
  onChange,
  onSave,
  onCancel,
  isCreating,
}: {
  formData: Partial<Interview>;
  nannies: Nanny[];
  onChange: (field: string, value: any) => void;
  onSave: () => void;
  onCancel: () => void;
  isCreating: boolean;
}) {
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await onSave();
    setSaving(false);
  };

  return (
    <div className="space-y-6">
      <Input
        label="面试标题"
        name="title"
        value={formData.title || ''}
        onChange={(e) => onChange('title', e.target.value)}
        placeholder="例如：初面 - 李女士家庭"
        required
      />

      <Select
        label="选择月嫂"
        name="nannyId"
        value={formData.nannyId || ''}
        onChange={(e) => onChange('nannyId', e.target.value)}
        options={nannies.map(n => ({ value: n.id, label: `${n.name} (${n.age}岁, ${n.experience}年经验)` }))}
        required
      />

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="客户姓名"
          name="customerName"
          value={formData.customerName || ''}
          onChange={(e) => onChange('customerName', e.target.value)}
          placeholder="客户姓名"
        />
        <Input
          label="客户电话"
          name="customerPhone"
          value={formData.customerPhone || ''}
          onChange={(e) => onChange('customerPhone', e.target.value)}
          placeholder="联系电话"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Input
          label="预约日期时间"
          name="scheduledAt"
          type="datetime-local"
          value={formData.scheduledAt ? format(new Date(formData.scheduledAt), "yyyy-MM-dd'T'HH:mm") : ''}
          onChange={(e) => onChange('scheduledAt', e.target.value ? new Date(e.target.value) : undefined)}
        />
        <Select
          label="状态"
          name="status"
          value={formData.status || ''}
          onChange={(e) => onChange('status', e.target.value)}
          options={interviewStatusOptions}
        />
      </div>

      <Input
        label="面试地点"
        name="location"
        value={formData.location || ''}
        onChange={(e) => onChange('location', e.target.value)}
        placeholder="例如：公司会议室A、线上视频会议"
      />

      <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
        <Button variant="secondary" onClick={onCancel}>
          取消
        </Button>
        <Button onClick={handleSave} loading={saving}>
          {isCreating ? '创建面试' : '保存修改'}
        </Button>
      </div>
    </div>
  );
}
