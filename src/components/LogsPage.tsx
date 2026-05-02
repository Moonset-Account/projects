import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import {
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Save,
  Plus,
  Trash2,
  X,
  Trophy,
  TrendingUp,
  RotateCcw,
  Activity,
  Dumbbell,
} from 'lucide-react';
import { Loading, LoadingSpinner } from '@/components/ui/Loading';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { formatDate, formatDateDisplay, calculateVolume, cn } from '@/lib/utils';
import type { Exercise, LogSet, TrainingLog } from '@/types';

interface LogWithSets extends TrainingLog {
  sets: (LogSet & {
    exercise_id: number;
    exercise_name: string;
    planned_sets?: number;
    planned_reps?: string;
    planned_weight?: number | null;
  })[];
}

interface ExerciseRecord {
  exercise_id: number;
  exercise_name: string;
  muscle_group: string | null;
  max_weight: number;
  max_reps: number;
  record_date: string;
}

interface VolumeData {
  date: string;
  total_volume: number;
  total_sets: number;
  total_weight: number;
}

const COLORS = ['#0ea5e9', '#f59e0b', '#22c55e', '#ef4444', '#8b5cf6', '#ec4899'];

export function LogsPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [todayLog, setTodayLog] = useState<LogWithSets | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [records, setRecords] = useState<ExerciseRecord[]>([]);
  const [volumeData, setVolumeData] = useState<VolumeData[]>([]);
  const [selectedExercises, setSelectedExercises] = useState<number[]>([]);
  const [exerciseProgress, setExerciseProgress] = useState<Record<number, any[]>>({});
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'today' | 'progress' | 'records'>('today');

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const dateStr = formatDate(currentDate);
      
      const [logRes, exercisesRes, recordsRes, volumeRes] = await Promise.all([
        fetch(`/api/logs?date=${dateStr}`),
        fetch('/api/exercises'),
        fetch('/api/stats?type=records'),
        fetch('/api/stats?type=volume&days=30'),
      ]);
      
      const logData = await logRes.json();
      const exercisesData = await exercisesRes.json();
      const recordsData = await recordsRes.json();
      const volumeData = await volumeRes.json();
      
      if (logData.success) {
        setTodayLog(logData.data);
      }
      
      if (exercisesData.success) {
        setExercises(exercisesData.data);
      }
      
      if (recordsData.success) {
        setRecords(recordsData.data);
      }
      
      if (volumeData.success) {
        setVolumeData(volumeData.data);
      }
    } catch (err) {
      setError('加载数据失败，请重试');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [currentDate]);

  const fetchExerciseProgress = useCallback(async (exerciseIds: number[]) => {
    try {
      const newProgress: Record<number, any[]> = {};
      
      for (const id of exerciseIds) {
        if (!exerciseProgress[id]) {
          const res = await fetch(`/api/stats?type=exercises&exerciseId=${id}&days=90`);
          const data = await res.json();
          if (data.success) {
            newProgress[id] = data.data.progress || [];
          }
        } else {
          newProgress[id] = exerciseProgress[id];
        }
      }
      
      setExerciseProgress(prev => ({ ...prev, ...newProgress }));
    } catch (err) {
      console.error('获取动作进度失败', err);
    }
  }, [exerciseProgress]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (selectedExercises.length > 0) {
      fetchExerciseProgress(selectedExercises);
    }
  }, [selectedExercises, fetchExerciseProgress]);

  const goToPrevDay = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 1);
    setCurrentDate(newDate);
  };

  const goToNextDay = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 1);
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const groupedSets = useMemo(() => {
    if (!todayLog?.sets) return {};
    
    const groups: Record<string, typeof todayLog.sets> = {};
    
    for (const set of todayLog.sets) {
      const key = `${set.exercise_id}-${set.exercise_name}`;
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(set);
    }
    
    return groups;
  }, [todayLog]);

  const updateSet = async (setId: number, updates: Partial<LogSet>) => {
    try {
      await fetch(`/api/log-sets/${setId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      
      fetchData();
    } catch (err) {
      console.error('更新组记录失败', err);
    }
  };

  const createOrUpdateLog = async () => {
    try {
      setSaving(true);
      const dateStr = formatDate(currentDate);
      
      await fetch('/api/logs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: dateStr,
          notes: todayLog?.notes || '',
          completed: todayLog?.completed || 0,
        }),
      });
      
      fetchData();
    } catch (err) {
      console.error('保存日志失败', err);
    } finally {
      setSaving(false);
    }
  };

  const toggleExerciseSelection = (exerciseId: number) => {
    setSelectedExercises(prev => {
      if (prev.includes(exerciseId)) {
        return prev.filter(id => id !== exerciseId);
      }
      return [...prev, exerciseId];
    });
  };

  const chartData = useMemo(() => {
    if (selectedExercises.length === 0) return [];
    
    const allDates = new Set<string>();
    
    for (const id of selectedExercises) {
      const progress = exerciseProgress[id] || [];
      for (const point of progress) {
        allDates.add(point.date);
      }
    }
    
    const sortedDates = Array.from(allDates).sort();
    
    return sortedDates.map(date => {
      const point: Record<string, any> = { date };
      
      for (const id of selectedExercises) {
        const progress = exerciseProgress[id] || [];
        const dataPoint = progress.find(p => p.date === date);
        const exercise = exercises.find(e => e.id === id);
        
        if (dataPoint && exercise) {
          point[`${exercise.name}_weight`] = dataPoint.max_weight;
          point[`${exercise.name}_volume`] = dataPoint.volume;
        }
      }
      
      return point;
    });
  }, [selectedExercises, exerciseProgress, exercises]);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loading fullScreen text="加载中..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <ErrorState fullScreen onRetry={fetchData} message={error} />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div className="panel-header shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h2 className="font-semibold text-slate-200">训练日志</h2>
            <div className="flex gap-1 bg-slate-800 rounded-lg p-1">
              {[
                { id: 'today' as const, label: '今日打卡', icon: Activity },
                { id: 'progress' as const, label: '进步曲线', icon: TrendingUp },
                { id: 'records' as const, label: '个人记录', icon: Trophy },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      'flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-colors',
                      isActive
                        ? 'bg-primary-500 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
          <button
            onClick={fetchData}
            className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" />
            刷新
          </button>
        </div>
      </div>

      {activeTab === 'today' && (
        <div className="flex-1 overflow-y-auto scrollbar-thin">
          <div className="p-4 space-y-4">
            <div className="panel">
              <div className="panel-header">
                <div className="flex items-center gap-3">
                  <button
                    onClick={goToPrevDay}
                    className="p-1.5 hover:bg-slate-800 rounded transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4 text-slate-400" />
                  </button>
                  
                  <button
                    onClick={goToToday}
                    className="btn-secondary text-xs px-2 py-1"
                  >
                    今天
                  </button>
                  
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary-400" />
                    <span className="text-sm font-medium text-slate-200">
                      {formatDateDisplay(currentDate)}
                    </span>
                  </div>
                  
                  <button
                    onClick={goToNextDay}
                    className="p-1.5 hover:bg-slate-800 rounded transition-colors"
                  >
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </button>
                </div>
                
                <div className="flex items-center gap-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={todayLog?.completed === 1}
                      onChange={(e) => {
                        if (todayLog) {
                          setTodayLog({ ...todayLog, completed: e.target.checked ? 1 : 0 });
                        }
                      }}
                      className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-primary-500 focus:ring-primary-500"
                    />
                    <span className="text-sm text-slate-300">已完成</span>
                  </label>
                  
                  <button
                    onClick={createOrUpdateLog}
                    disabled={saving}
                    className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1"
                  >
                    {saving ? <LoadingSpinner size="sm" /> : <Save className="w-3 h-3" />}
                    保存
                  </button>
                </div>
              </div>
            </div>

            {Object.keys(groupedSets).length === 0 ? (
              <EmptyState
                type="logs"
                title="今日暂无训练记录"
                description="开始记录您的训练数据"
              />
            ) : (
              <div className="space-y-4">
                {Object.entries(groupedSets).map(([key, sets]) => {
                  const [exerciseId, exerciseName] = key.split('-');
                  const firstSet = sets[0];
                  
                  const totalVolume = sets.reduce((sum, s) => sum + calculateVolume(s.weight, s.reps), 0);
                  const maxWeight = Math.max(...sets.map(s => s.weight || 0));
                  
                  return (
                    <div key={key} className="panel">
                      <div className="panel-header">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-primary-500/20 flex items-center justify-center">
                            <Dumbbell className="w-5 h-5 text-primary-400" />
                          </div>
                          <div>
                            <h3 className="font-medium text-slate-200">{exerciseName}</h3>
                            <div className="flex items-center gap-3 text-xs text-slate-500">
                              <span>总容量: <span className="text-primary-400">{totalVolume} kg</span></span>
                              <span>最大重量: <span className="text-accent-400">{maxWeight} kg</span></span>
                              <span>组数: <span className="text-slate-300">{sets.length}</span></span>
                            </div>
                          </div>
                        </div>
                        
                        {firstSet?.planned_sets && (
                          <div className="text-xs text-slate-500">
                            计划: {firstSet.planned_sets}组 × {firstSet.planned_reps}次
                            {firstSet.planned_weight && ` @ ${firstSet.planned_weight}kg`}
                          </div>
                        )}
                      </div>
                      
                      <div className="panel-body">
                        <div className="grid gap-2">
                          <div className="grid grid-cols-12 gap-2 px-2 py-1 text-xs text-slate-500 border-b border-slate-800">
                            <div className="col-span-1">组</div>
                            <div className="col-span-3">重量 (kg)</div>
                            <div className="col-span-2">次数</div>
                            <div className="col-span-3">容量</div>
                            <div className="col-span-2">对比计划</div>
                            <div className="col-span-1">完成</div>
                          </div>
                          
                          {sets.map((set, idx) => {
                            const volume = calculateVolume(set.weight, set.reps);
                            const plannedReps = firstSet.planned_reps ? parseInt(firstSet.planned_reps.split('-')[0]) : null;
                            const plannedWeight = firstSet.planned_weight;
                            
                            const weightMet = plannedWeight && set.weight ? set.weight >= plannedWeight : true;
                            const repsMet = plannedReps && set.reps ? set.reps >= plannedReps : true;
                            const isPr = set.completed === 1 && (
                              (plannedWeight && set.weight && set.weight > plannedWeight) ||
                              (plannedReps && set.reps && set.reps > plannedReps)
                            );
                            
                            return (
                              <div key={set.id} className="grid grid-cols-12 gap-2 items-center p-2 rounded-lg hover:bg-slate-800/50 transition-colors">
                                <div className="col-span-1 text-sm font-medium text-slate-400">
                                  {idx + 1}
                                </div>
                                
                                <div className="col-span-3">
                                  <input
                                    type="number"
                                    value={set.weight || ''}
                                    onChange={(e) => updateSet(set.id, { weight: e.target.value ? parseFloat(e.target.value) : null })}
                                    className="form-input w-full text-sm py-1"
                                    placeholder="0"
                                    min="0"
                                    step="0.5"
                                  />
                                </div>
                                
                                <div className="col-span-2">
                                  <input
                                    type="number"
                                    value={set.reps || ''}
                                    onChange={(e) => updateSet(set.id, { reps: e.target.value ? parseInt(e.target.value) : null })}
                                    className="form-input w-full text-sm py-1"
                                    placeholder="0"
                                    min="0"
                                  />
                                </div>
                                
                                <div className={cn(
                                  'col-span-3 text-sm font-medium',
                                  volume > 0 ? 'text-primary-400' : 'text-slate-500'
                                )}>
                                  {volume > 0 ? `${volume} kg` : '-'}
                                </div>
                                
                                <div className="col-span-2">
                                  {isPr ? (
                                    <span className="badge badge-accent text-[10px] flex items-center gap-1">
                                      <Trophy className="w-3 h-3" />
                                      PR!
                                    </span>
                                  ) : (
                                    <span className={cn(
                                      'badge text-[10px]',
                                      weightMet && repsMet ? 'badge-success' : 'badge-danger'
                                    )}>
                                      {weightMet && repsMet ? '达标' : '未达标'}
                                    </span>
                                  )}
                                </div>
                                
                                <div className="col-span-1">
                                  <button
                                    onClick={() => updateSet(set.id, { completed: set.completed === 1 ? 0 : 1 })}
                                    className={cn(
                                      'w-5 h-5 rounded flex items-center justify-center transition-colors',
                                      set.completed === 1
                                        ? 'bg-success-500 text-white'
                                        : 'bg-slate-800 border border-slate-700'
                                    )}
                                  >
                                    {set.completed === 1 && <Check className="w-3 h-3" />}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'progress' && (
        <div className="flex-1 overflow-hidden flex">
          <div className="w-64 border-r border-slate-800 bg-slate-900/50 flex flex-col">
            <div className="panel-header">
              <h3 className="font-medium text-slate-200 text-sm">选择动作</h3>
            </div>
            <div className="flex-1 overflow-y-auto scrollbar-thin p-2 space-y-1">
              {records.length === 0 ? (
                <EmptyState type="search" title="暂无训练数据" description="先记录一些训练" />
              ) : (
                records.map((record, idx) => (
                  <button
                    key={record.exercise_id}
                    onClick={() => toggleExerciseSelection(record.exercise_id)}
                    className={cn(
                      'w-full flex items-center gap-3 p-2.5 rounded-lg transition-colors text-left',
                      selectedExercises.includes(record.exercise_id)
                        ? 'bg-primary-500/10 border border-primary-500/30'
                        : 'hover:bg-slate-800'
                    )}
                  >
                    <div
                      className="w-3 h-3 rounded-full shrink-0"
                      style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-slate-200 truncate">{record.exercise_name}</p>
                      <p className="text-xs text-slate-500">
                        PR: {record.max_weight}kg
                      </p>
                    </div>
                    {selectedExercises.includes(record.exercise_id) && (
                      <Check className="w-4 h-4 text-primary-400 shrink-0" />
                    )}
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-4">
            {selectedExercises.length === 0 ? (
              <div className="h-full flex items-center justify-center">
                <EmptyState
                  type="search"
                  title="选择动作查看进度"
                  description="从左侧选择一个或多个动作查看力量进步曲线"
                />
              </div>
            ) : (
              <>
                <div className="panel">
                  <div className="panel-header">
                    <h3 className="font-medium text-slate-200">重量进步曲线</h3>
                  </div>
                  <div className="panel-body h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis
                          dataKey="date"
                          stroke="#64748b"
                          fontSize={11}
                          tickFormatter={(value) => value.slice(5)}
                        />
                        <YAxis stroke="#64748b" fontSize={11} unit="kg" />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#1e293b',
                            border: '1px solid #334155',
                            borderRadius: '8px',
                          }}
                        />
                        <Legend />
                        {selectedExercises.map((id, idx) => {
                          const exercise = exercises.find(e => e.id === id);
                          if (!exercise) return null;
                          return (
                            <Line
                              key={id}
                              type="monotone"
                              dataKey={`${exercise.name}_weight`}
                              stroke={COLORS[idx % COLORS.length]}
                              strokeWidth={2}
                              dot={{ fill: COLORS[idx % COLORS.length], r: 4 }}
                              activeDot={{ r: 6 }}
                              name={`${exercise.name} (重量)`}
                            />
                          );
                        })}
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="panel">
                  <div className="panel-header">
                    <h3 className="font-medium text-slate-200">训练量趋势</h3>
                  </div>
                  <div className="panel-body h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={volumeData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis
                          dataKey="date"
                          stroke="#64748b"
                          fontSize={11}
                          tickFormatter={(value) => value.slice(5)}
                        />
                        <YAxis stroke="#64748b" fontSize={11} unit="kg" />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#1e293b',
                            border: '1px solid #334155',
                            borderRadius: '8px',
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="total_volume"
                          stroke="#0ea5e9"
                          fill="url(#volumeGradient)"
                          strokeWidth={2}
                          name="总训练量"
                        />
                        <defs>
                          <linearGradient id="volumeGradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  {selectedExercises.map((id, idx) => {
                    const exercise = exercises.find(e => e.id === id);
                    const progress = exerciseProgress[id] || [];
                    const record = records.find(r => r.exercise_id === id);
                    
                    if (!exercise) return null;
                    
                    const recentWeight = progress.length > 0 ? progress[progress.length - 1].max_weight : 0;
                    const weekAgoWeight = progress.length > 7 ? progress[progress.length - 7].max_weight : 0;
                    const change = weekAgoWeight > 0 ? ((recentWeight - weekAgoWeight) / weekAgoWeight * 100).toFixed(1) : '0';
                    
                    return (
                      <div key={id} className="panel">
                        <div className="panel-body">
                          <div className="flex items-center justify-between mb-3">
                            <div
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                            />
                            {parseFloat(change) > 0 && (
                              <span className="text-xs text-success-400 flex items-center gap-1">
                                <TrendingUp className="w-3 h-3" />
                                +{change}%
                              </span>
                            )}
                          </div>
                          <h4 className="text-slate-200 font-medium mb-1">{exercise.name}</h4>
                          <div className="flex items-end gap-2">
                            <span className="text-2xl font-bold text-slate-100">
                              {record?.max_weight || 0}
                            </span>
                            <span className="text-sm text-slate-500 mb-1">kg PR</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {activeTab === 'records' && (
        <div className="flex-1 overflow-y-auto scrollbar-thin p-4">
          {records.length === 0 ? (
            <EmptyState
              type="logs"
              title="暂无个人记录"
              description="开始训练并记录数据来生成您的个人记录"
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {records.map((record, idx) => (
                <div key={record.exercise_id} className="panel overflow-hidden">
                  <div className="h-1" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                  <div className="panel-body">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="font-medium text-slate-200">{record.exercise_name}</h3>
                        {record.muscle_group && (
                          <p className="text-xs text-slate-500 mt-1">{record.muscle_group}</p>
                        )}
                      </div>
                      <Trophy className="w-5 h-5 text-accent-400" />
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <p className="text-xs text-slate-500 mb-1">最大重量</p>
                        <p className="text-xl font-bold text-accent-400">
                          {record.max_weight}
                          <span className="text-xs text-slate-500 ml-1">kg</span>
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1">最大次数</p>
                        <p className="text-xl font-bold text-primary-400">
                          {record.max_reps}
                          <span className="text-xs text-slate-500 ml-1">次</span>
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-1">创造日期</p>
                        <p className="text-sm text-slate-300">
                          {record.record_date?.slice(5) || '-'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
