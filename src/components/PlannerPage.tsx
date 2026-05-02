import { useState, useEffect, useCallback } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Search, Plus, Save, Trash2, X, ChevronDown, ChevronRight, RotateCcw } from 'lucide-react';
import { Loading, LoadingSpinner } from '@/components/ui/Loading';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { ExerciseCard } from '@/components/ExerciseCard';
import { cn, formatDuration } from '@/lib/utils';
import type { Exercise, PlanTemplate, TrainingDay, DayExercise } from '@/types';

const muscleGroups = ['全部', '胸部', '背部', '肩部', '腿部', '二头', '三头', '腹部', '核心'];
const categories = ['全部', '力量', '复合', '孤立'];

export function PlannerPage() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [templates, setTemplates] = useState<PlanTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<number | null>(null);
  const [templateData, setTemplateData] = useState<{
    template: PlanTemplate;
    training_days: (TrainingDay & { exercises: (DayExercise & { exercise: Exercise })[] })[];
  } | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMuscleGroup, setSelectedMuscleGroup] = useState('全部');
  const [selectedCategory, setSelectedCategory] = useState('全部');
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeExercise, setActiveExercise] = useState<Exercise | null>(null);
  
  const [expandedDays, setExpandedDays] = useState<Set<number>>(new Set([1, 2]));
  
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [configData, setConfigData] = useState<{
    dayExerciseId: number;
    sets: number;
    reps: string;
    weight: number | null;
    restSeconds: number;
  } | null>(null);

  const [showExerciseModal, setShowExerciseModal] = useState(false);
  const [newExercise, setNewExercise] = useState({
    name: '',
    category: '力量',
    muscle_group: '',
    equipment: '',
    description: '',
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [exercisesRes, templatesRes] = await Promise.all([
        fetch('/api/exercises'),
        fetch('/api/templates'),
      ]);
      
      const exercisesData = await exercisesRes.json();
      const templatesData = await templatesRes.json();
      
      if (exercisesData.success) {
        setExercises(exercisesData.data);
      }
      
      if (templatesData.success && templatesData.data.length > 0) {
        setTemplates(templatesData.data);
        setSelectedTemplate(templatesData.data[0].id);
      }
    } catch (err) {
      setError('加载数据失败，请重试');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchTemplateData = useCallback(async (templateId: number) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/templates/${templateId}`);
      const data = await res.json();
      
      if (data.success) {
        setTemplateData(data.data);
        if (data.data.training_days.length > 0) {
          setExpandedDays(new Set([data.data.training_days[0].id]));
        }
      }
    } catch (err) {
      console.error('获取模板数据失败', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (selectedTemplate) {
      fetchTemplateData(selectedTemplate);
    }
  }, [selectedTemplate, fetchTemplateData]);

  const filteredExercises = exercises.filter((ex) => {
    const matchesSearch = ex.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (ex.description?.toLowerCase() || '').includes(searchQuery.toLowerCase());
    const matchesMuscle = selectedMuscleGroup === '全部' || ex.muscle_group === selectedMuscleGroup;
    const matchesCategory = selectedCategory === '全部' || ex.category === selectedCategory;
    return matchesSearch && matchesMuscle && matchesCategory;
  });

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    setActiveId(active.id as string);
    
    if (active.id.toString().startsWith('exercise-')) {
      const exerciseId = parseInt(active.id.toString().replace('exercise-', ''));
      const exercise = exercises.find(e => e.id === exerciseId);
      setActiveExercise(exercise || null);
    } else {
      setActiveExercise(null);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    setActiveExercise(null);
    
    if (!over || !templateData) return;
    
    const activeId = active.id.toString();
    const overId = over.id.toString();
    
    if (activeId.startsWith('exercise-') && overId.startsWith('day-')) {
      const exerciseId = parseInt(activeId.replace('exercise-', ''));
      const dayId = parseInt(overId.replace('day-', ''));
      
      addExerciseToDay(exerciseId, dayId);
    }
    
    if (activeId.startsWith('day-exercise-') && overId.startsWith('day-')) {
      const dayExerciseId = parseInt(activeId.replace('day-exercise-', ''));
      const targetDayId = parseInt(overId.replace('day-', ''));
      
      moveExerciseBetweenDays(dayExerciseId, targetDayId);
    }
    
    if (activeId.startsWith('day-exercise-') && overId.startsWith('day-exercise-')) {
      const sourceId = parseInt(activeId.replace('day-exercise-', ''));
      const targetId = parseInt(overId.replace('day-exercise-', ''));
      
      reorderExercisesInDay(sourceId, targetId);
    }
  };

  const addExerciseToDay = async (exerciseId: number, dayId: number) => {
    if (!templateData) return;
    
    const day = templateData.training_days.find(d => d.id === dayId);
    if (!day) return;
    
    const newExerciseOrder = day.exercises.length + 1;
    
    try {
      const res = await fetch('/api/day-exercises', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          training_day_id: dayId,
          exercise_id: exerciseId,
          exercise_order: newExerciseOrder,
        }),
      });
      
      const data = await res.json();
      if (data.success && selectedTemplate) {
        fetchTemplateData(selectedTemplate);
      }
    } catch (err) {
      console.error('添加动作失败', err);
    }
  };

  const moveExerciseBetweenDays = async (dayExerciseId: number, targetDayId: number) => {
    console.log('Moving exercise between days', dayExerciseId, targetDayId);
  };

  const reorderExercisesInDay = async (sourceId: number, targetId: number) => {
    if (!templateData) return;
    
    let sourceDay = null;
    let sourceIndex = -1;
    let targetDay = null;
    let targetIndex = -1;
    
    for (const day of templateData.training_days) {
      const idx = day.exercises.findIndex(e => e.id === sourceId);
      if (idx !== -1) {
        sourceDay = day;
        sourceIndex = idx;
      }
      const idx2 = day.exercises.findIndex(e => e.id === targetId);
      if (idx2 !== -1) {
        targetDay = day;
        targetIndex = idx2;
      }
    }
    
    if (sourceDay && sourceDay.id === targetDay?.id && sourceIndex !== targetIndex) {
      const newExercises = arrayMove(sourceDay.exercises, sourceIndex, targetIndex);
      
      const updates = newExercises.map((ex, idx) => ({
        id: ex.id,
        exercise_order: idx + 1,
      }));
      
      try {
        await Promise.all(updates.map(update => 
          fetch(`/api/day-exercises/${update.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              sets: templateData?.training_days.find(d => d.id === sourceDay?.id)?.exercises.find(e => e.id === update.id)?.sets || 3,
              reps: templateData?.training_days.find(d => d.id === sourceDay?.id)?.exercises.find(e => e.id === update.id)?.reps || '8-12',
              exercise_order: update.exercise_order,
            }),
          })
        ));
        
        if (selectedTemplate) {
          fetchTemplateData(selectedTemplate);
        }
      } catch (err) {
        console.error('重新排序失败', err);
      }
    }
  };

  const openConfigModal = (dayExercise: DayExercise & { exercise: Exercise }) => {
    setConfigData({
      dayExerciseId: dayExercise.id,
      sets: dayExercise.sets,
      reps: dayExercise.reps,
      weight: dayExercise.weight,
      restSeconds: dayExercise.rest_seconds,
    });
    setShowConfigModal(true);
  };

  const saveConfig = async () => {
    if (!configData) return;
    
    try {
      setSaving(true);
      await fetch(`/api/day-exercises/${configData.dayExerciseId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sets: configData.sets,
          reps: configData.reps,
          weight: configData.weight,
          rest_seconds: configData.restSeconds,
        }),
      });
      
      setShowConfigModal(false);
      if (selectedTemplate) {
        fetchTemplateData(selectedTemplate);
      }
    } catch (err) {
      console.error('保存配置失败', err);
    } finally {
      setSaving(false);
    }
  };

  const removeExerciseFromDay = async (dayExerciseId: number) => {
    try {
      await fetch(`/api/day-exercises/${dayExerciseId}`, {
        method: 'DELETE',
      });
      
      if (selectedTemplate) {
        fetchTemplateData(selectedTemplate);
      }
    } catch (err) {
      console.error('删除动作失败', err);
    }
  };

  const addNewTrainingDay = async () => {
    if (!templateData) return;
    
    const newDayOrder = templateData.training_days.length + 1;
    try {
      await fetch('/api/training-days', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          template_id: selectedTemplate,
          day_name: `训练日 ${newDayOrder}`,
          day_order: newDayOrder,
        }),
      });
      
      if (selectedTemplate) {
        fetchTemplateData(selectedTemplate);
      }
    } catch (err) {
      console.error('添加训练日失败', err);
    }
  };

  const createNewExercise = async () => {
    if (!newExercise.name) return;
    
    try {
      setSaving(true);
      const res = await fetch('/api/exercises', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newExercise),
      });
      
      const data = await res.json();
      if (data.success) {
        setShowExerciseModal(false);
        setNewExercise({
          name: '',
          category: '力量',
          muscle_group: '',
          equipment: '',
          description: '',
        });
        fetchData();
      }
    } catch (err) {
      console.error('创建动作失败', err);
    } finally {
      setSaving(false);
    }
  };

  const toggleDayExpanded = (dayId: number) => {
    const newExpanded = new Set(expandedDays);
    if (newExpanded.has(dayId)) {
      newExpanded.delete(dayId);
    } else {
      newExpanded.add(dayId);
    }
    setExpandedDays(newExpanded);
  };

  if (loading && !templateData) {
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
    <div className="flex-1 flex">
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="w-80 border-r border-slate-800 flex flex-col bg-slate-900/50">
          <div className="panel-header">
            <h2 className="font-semibold text-slate-200">动作库</h2>
            <button
              onClick={() => setShowExerciseModal(true)}
              className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1"
            >
              <Plus className="w-3 h-3" />
              新增
            </button>
          </div>
          
          <div className="p-3 space-y-2 border-b border-slate-800">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="搜索动作..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="form-input w-full pl-9 text-sm"
              />
            </div>
            
            <div className="flex gap-2 flex-wrap">
              <select
                value={selectedMuscleGroup}
                onChange={(e) => setSelectedMuscleGroup(e.target.value)}
                className="form-select text-xs flex-1"
              >
                {muscleGroups.map((group) => (
                  <option key={group} value={group}>{group}</option>
                ))}
              </select>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="form-select text-xs flex-1"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto scrollbar-thin p-3 space-y-2">
            {filteredExercises.length === 0 ? (
              <EmptyState
                type={searchQuery || selectedMuscleGroup !== '全部' || selectedCategory !== '全部' ? 'search' : 'exercises'}
              />
            ) : (
              filteredExercises.map((exercise) => (
                <div
                  key={`exercise-${exercise.id}`}
                  id={`exercise-${exercise.id}`}
                  className="bg-slate-800/50 border border-slate-700 rounded-lg p-3 cursor-grab active:cursor-grabbing hover:border-slate-600 hover:bg-slate-800 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-primary-500 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-slate-200 truncate">{exercise.name}</h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        {exercise.muscle_group && (
                          <span className="text-xs text-slate-500">{exercise.muscle_group}</span>
                        )}
                        <span className="text-xs text-slate-600">•</span>
                        <span className="text-xs text-slate-500">{exercise.category}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="panel-header shrink-0">
            <div className="flex items-center gap-4">
              <h2 className="font-semibold text-slate-200">周期计划编排</h2>
              {templates.length > 0 && (
                <select
                  value={selectedTemplate || ''}
                  onChange={(e) => setSelectedTemplate(parseInt(e.target.value))}
                  className="form-select text-sm"
                >
                  {templates.map((t) => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={fetchData}
                className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                刷新
              </button>
              <button
                onClick={addNewTrainingDay}
                className="btn-primary text-xs px-3 py-1.5 flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                添加训练日
              </button>
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto scrollbar-thin p-4">
            {!templateData || templateData.training_days.length === 0 ? (
              <div className="h-full flex items-center justify-center">
                <EmptyState
                  type="templates"
                  action={{
                    label: '添加第一个训练日',
                    onClick: addNewTrainingDay,
                  }}
                />
              </div>
            ) : (
              <div className="space-y-4">
                {templateData.training_days.map((day) => {
                  const isExpanded = expandedDays.has(day.id);
                  
                  return (
                    <div
                      key={day.id}
                      id={`day-${day.id}`}
                      className="panel"
                    >
                      <button
                        onClick={() => toggleDayExpanded(day.id)}
                        className="panel-header w-full flex items-center justify-between hover:bg-slate-800/30 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className={cn(
                            'w-8 h-8 rounded-lg flex items-center justify-center text-sm font-medium',
                            day.exercises.length > 0
                              ? 'bg-primary-500/20 text-primary-400'
                              : 'bg-slate-800 text-slate-500'
                          )}>
                            {day.day_order}
                          </div>
                          <div className="text-left">
                            <h3 className="font-medium text-slate-200">{day.day_name}</h3>
                            <p className="text-xs text-slate-500">
                              {day.exercises.length} 个动作
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {isExpanded ? (
                            <ChevronDown className="w-5 h-5 text-slate-500" />
                          ) : (
                            <ChevronRight className="w-5 h-5 text-slate-500" />
                          )}
                        </div>
                      </button>
                      
                      {isExpanded && (
                        <div className="p-4">
                          <SortableContext
                            items={day.exercises.map(e => `day-exercise-${e.id}`)}
                            strategy={verticalListSortingStrategy}
                          >
                            <div className="space-y-2">
                              {day.exercises.length === 0 ? (
                                <div
                                  className="border-2 border-dashed border-slate-700 rounded-lg p-8 bg-slate-800/20 text-center"
                                >
                                  <p className="text-slate-500 text-sm">
                                    从左侧动作库拖拽动作到此处添加
                                  </p>
                                </div>
                              ) : (
                                day.exercises.map((dayExercise) => (
                                  <ExerciseCard
                                    key={`day-exercise-${dayExercise.id}`}
                                    id={`day-exercise-${dayExercise.id}`}
                                    exercise={dayExercise.exercise}
                                    sets={dayExercise.sets}
                                    reps={dayExercise.reps}
                                    weight={dayExercise.weight}
                                    restSeconds={dayExercise.rest_seconds}
                                    onConfigure={() => openConfigModal(dayExercise)}
                                    onDelete={() => removeExerciseFromDay(dayExercise.id)}
                                  />
                                ))
                              )}
                            </div>
                          </SortableContext>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        
        <DragOverlay>
          {activeId && activeExercise ? (
            <div className="bg-slate-800 border border-slate-600 rounded-lg p-3 opacity-90 shadow-xl">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-primary-500" />
                <span className="text-sm text-slate-200 font-medium">{activeExercise.name}</span>
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
      
      {showConfigModal && configData && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md overflow-hidden">
            <div className="panel-header">
              <h3 className="font-semibold text-slate-200">配置动作参数</h3>
              <button
                onClick={() => setShowConfigModal(false)}
                className="p-1 hover:bg-slate-800 rounded transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">组数</label>
                  <input
                    type="number"
                    value={configData.sets}
                    onChange={(e) => setConfigData({ ...configData, sets: parseInt(e.target.value) || 3 })}
                    className="form-input w-full"
                    min="1"
                    max="20"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">次数 (如 8-12)</label>
                  <input
                    type="text"
                    value={configData.reps}
                    onChange={(e) => setConfigData({ ...configData, reps: e.target.value })}
                    className="form-input w-full"
                    placeholder="8-12"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">计划重量 (kg)</label>
                  <input
                    type="number"
                    value={configData.weight || ''}
                    onChange={(e) => setConfigData({ ...configData, weight: e.target.value ? parseFloat(e.target.value) : null })}
                    className="form-input w-full"
                    placeholder="可选"
                    min="0"
                    step="0.5"
                  />
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">组间休息 (秒)</label>
                  <select
                    value={configData.restSeconds}
                    onChange={(e) => setConfigData({ ...configData, restSeconds: parseInt(e.target.value) })}
                    className="form-select w-full"
                  >
                    <option value="30">30秒</option>
                    <option value="60">1分钟</option>
                    <option value="90">1.5分钟</option>
                    <option value="120">2分钟</option>
                    <option value="180">3分钟</option>
                    <option value="240">4分钟</option>
                    <option value="300">5分钟</option>
                  </select>
                </div>
              </div>
              
              <div className="pt-4 flex gap-3 justify-end">
                <button
                  onClick={() => setShowConfigModal(false)}
                  className="btn-secondary"
                >
                  取消
                </button>
                <button
                  onClick={saveConfig}
                  disabled={saving}
                  className="btn-primary flex items-center gap-2"
                >
                  {saving ? <LoadingSpinner size="sm" /> : <Save className="w-4 h-4" />}
                  保存
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {showExerciseModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-md overflow-hidden">
            <div className="panel-header">
              <h3 className="font-semibold text-slate-200">添加新动作</h3>
              <button
                onClick={() => setShowExerciseModal(false)}
                className="p-1 hover:bg-slate-800 rounded transition-colors"
              >
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm text-slate-400 mb-1">动作名称 *</label>
                <input
                  type="text"
                  value={newExercise.name}
                  onChange={(e) => setNewExercise({ ...newExercise, name: e.target.value })}
                  className="form-input w-full"
                  placeholder="例如：杠铃深蹲"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-slate-400 mb-1">分类</label>
                  <select
                    value={newExercise.category}
                    onChange={(e) => setNewExercise({ ...newExercise, category: e.target.value })}
                    className="form-select w-full"
                  >
                    <option value="力量">力量</option>
                    <option value="复合">复合</option>
                    <option value="孤立">孤立</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-slate-400 mb-1">目标肌群</label>
                  <select
                    value={newExercise.muscle_group}
                    onChange={(e) => setNewExercise({ ...newExercise, muscle_group: e.target.value })}
                    className="form-select w-full"
                  >
                    <option value="">请选择</option>
                    {muscleGroups.slice(1).map((group) => (
                      <option key={group} value={group}>{group}</option>
                    ))}
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm text-slate-400 mb-1">器械</label>
                <input
                  type="text"
                  value={newExercise.equipment}
                  onChange={(e) => setNewExercise({ ...newExercise, equipment: e.target.value })}
                  className="form-input w-full"
                  placeholder="例如：杠铃、哑铃、自重"
                />
              </div>
              
              <div>
                <label className="block text-sm text-slate-400 mb-1">描述</label>
                <textarea
                  value={newExercise.description}
                  onChange={(e) => setNewExercise({ ...newExercise, description: e.target.value })}
                  className="form-input w-full resize-none"
                  rows={3}
                  placeholder="动作说明..."
                />
              </div>
              
              <div className="pt-4 flex gap-3 justify-end">
                <button
                  onClick={() => setShowExerciseModal(false)}
                  className="btn-secondary"
                >
                  取消
                </button>
                <button
                  onClick={createNewExercise}
                  disabled={saving || !newExercise.name}
                  className="btn-primary flex items-center gap-2"
                >
                  {saving ? <LoadingSpinner size="sm" /> : <Plus className="w-4 h-4" />}
                  添加
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
