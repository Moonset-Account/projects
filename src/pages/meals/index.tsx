import React, { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import Head from 'next/head';
import Loading from '@/components/Loading';
import EmptyState from '@/components/EmptyState';
import ErrorMessage from '@/components/ErrorMessage';
import Button from '@/components/Button';
import { MealType, Role, Meal } from '@prisma/client';
import { formatDate, getMealTypeName, getMealTypeIcon, getDayName } from '@/lib/utils';
import { startOfWeek, addDays, isSameDay, format } from 'date-fns';

interface MealWeek {
  id: string;
  weekStart: string;
  isCurrent: boolean;
  isPublished: boolean;
  meals: Meal[];
}

interface FormMeal {
  dayOfWeek: number;
  mealType: MealType;
  name: string;
  description?: string;
  ingredients: string[];
  nutrients: string[];
  allergens: string[];
}

export default function MealsPage() {
  const { data: session } = useSession();
  const [mealWeeks, setMealWeeks] = useState<MealWeek[]>([]);
  const [selectedWeekId, setSelectedWeekId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isEditMode, setIsEditMode] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [showArchive, setShowArchive] = useState(false);

  const isTeacher = session?.user.role === Role.TEACHER;

  const fetchMealWeeks = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/meals');
      if (!res.ok) throw new Error('获取菜谱失败');
      const data = await res.json();
      setMealWeeks(data);
      if (data.length > 0 && !selectedWeekId) {
        const current = data.find((w: MealWeek) => w.isCurrent) || data[0];
        setSelectedWeekId(current.id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取数据失败');
    } finally {
      setLoading(false);
    }
  }, [selectedWeekId]);

  useEffect(() => {
    fetchMealWeeks();
  }, [fetchMealWeeks]);

  const selectedWeek = mealWeeks.find((w) => w.id === selectedWeekId);
  const weekDates = selectedWeek
    ? Array.from({ length: 5 }, (_, i) => addDays(new Date(selectedWeek.weekStart), i))
    : [];

  const getMealsForDay = (dayOfWeek: number) => {
    return selectedWeek?.meals.filter((m) => m.dayOfWeek === dayOfWeek) || [];
  };

  const getMealForSlot = (dayOfWeek: number, mealType: MealType) => {
    return selectedWeek?.meals.find((m) => m.dayOfWeek === dayOfWeek && m.mealType === mealType);
  };

  const handlePublish = async (publish: boolean) => {
    if (!selectedWeek) return;
    setProcessing(true);
    try {
      const res = await fetch(`/api/meals/${selectedWeek.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: publish }),
      });
      if (res.ok) {
        fetchMealWeeks();
      }
    } catch (err) {
      console.error('发布失败:', err);
    } finally {
      setProcessing(false);
    }
  };

  const handleSetCurrent = async () => {
    if (!selectedWeek) return;
    setProcessing(true);
    try {
      const res = await fetch(`/api/meals/${selectedWeek.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isCurrent: true }),
      });
      if (res.ok) {
        fetchMealWeeks();
      }
    } catch (err) {
      console.error('设置当前周失败:', err);
    } finally {
      setProcessing(false);
    }
  };

  if (error) {
    return <ErrorMessage message={error} onRetry={() => { setError(''); fetchMealWeeks(); }} />;
  }

  return (
    <>
      <Head>
        <title>{isTeacher ? '膳食管理' : '每日菜谱'} - 阳光幼儿园</title>
        <meta name="description" content={isTeacher ? '幼儿园膳食管理，支持周视图菜谱编辑、营养素标签和过敏原提示' : '查看幼儿园每日膳食安排、营养成分和过敏原提示'} />
      </Head>

      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isTeacher ? '膳食管理' : '每日菜谱'}
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {selectedWeek
                ? `${formatDate(new Date(selectedWeek.weekStart))} 周菜谱`
                : '查看本周膳食安排'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {isTeacher && (
              <>
                <Button
                  variant={selectedWeek?.isCurrent ? 'primary' : 'secondary'}
                  onClick={handleSetCurrent}
                  loading={processing}
                  disabled={selectedWeek?.isCurrent}
                  size="sm"
                >
                  ☀️ 设为当前周
                </Button>
                {selectedWeek && (
                  <Button
                    variant={selectedWeek.isPublished ? 'secondary' : 'primary'}
                    onClick={() => handlePublish(!selectedWeek.isPublished)}
                    loading={processing}
                    size="sm"
                  >
                    {selectedWeek.isPublished ? '🔒 取消发布' : '📢 发布菜谱'}
                  </Button>
                )}
              </>
            )}
            <Button
              variant="secondary"
              onClick={() => setShowArchive(!showArchive)}
              size="sm"
            >
              📁 {showArchive ? '隐藏' : '查看'}历史
            </Button>
          </div>
        </div>

        {showArchive && (
          <div className="card">
            <h3 className="card-title">历史菜谱</h3>
            <div className="flex flex-wrap gap-2">
              {mealWeeks.map((week) => (
                <button
                  key={week.id}
                  onClick={() => {
                    setSelectedWeekId(week.id);
                    setShowArchive(false);
                  }}
                  className={`px-4 py-2 rounded-lg text-sm transition-colors ${
                    week.id === selectedWeekId
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {formatDate(new Date(week.weekStart))}
                  {week.isCurrent && ' (当前)'}
                  {week.isPublished ? ' ✓' : ' (未发布)'}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <Loading />
        ) : !selectedWeek ? (
          <EmptyState
            title="暂无菜谱"
            description={isTeacher ? '请创建本周菜谱' : '请等待老师发布本周菜谱'}
          />
        ) : (
          <>
            {!selectedWeek.isPublished && !isTeacher && (
              <div className="card bg-yellow-50 border-yellow-200">
                <p className="text-yellow-700 text-sm">
                  ⚠️ 该周菜谱尚未发布，请等待老师发布后再查看。
                </p>
              </div>
            )}

            {isTeacher && !selectedWeek.isPublished && (
              <div className="card bg-blue-50 border-blue-200">
                <p className="text-blue-700 text-sm">
                  💡 该周菜谱尚未发布。编辑完成后，请点击"发布菜谱"按钮让家长查看。
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {weekDates.map((date, dayIndex) => {
                const dayMeals = getMealsForDay(dayIndex);
                return (
                  <div key={date.toISOString()} className="card">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-semibold text-gray-900">{getDayName(dayIndex)}</h3>
                        <p className="text-sm text-gray-500">{formatDate(date, 'MM月dd日')}</p>
                      </div>
                      {isSameDay(date, new Date()) && (
                        <span className="badge bg-primary-100 text-primary-700">
                          今天
                        </span>
                      )}
                    </div>

                    <div className="space-y-3">
                      {[MealType.BREAKFAST, MealType.LUNCH, MealType.DINNER, MealType.SNACK].map((mealType) => {
                        const meal = getMealForSlot(dayIndex, mealType);
                        return (
                          <div key={mealType} className="bg-gray-50 rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="text-lg">{getMealTypeIcon(mealType)}</span>
                              <span className="font-medium text-gray-700 text-sm">{getMealTypeName(mealType)}</span>
                            </div>
                            {meal ? (
                              <>
                                <h4 className="font-medium text-gray-900">{meal.name}</h4>
                                {meal.description && (
                                  <p className="text-sm text-gray-500 mt-1">{meal.description}</p>
                                )}
                                {meal.ingredients.length > 0 && (
                                  <div className="mt-2">
                                    <p className="text-xs text-gray-400 mb-1">食材：</p>
                                    <div className="flex flex-wrap gap-1">
                                      {meal.ingredients.map((ing, i) => (
                                        <span key={i} className="text-xs bg-white text-gray-600 px-2 py-0.5 rounded">
                                          {ing}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                {meal.nutrients.length > 0 && (
                                  <div className="mt-2">
                                    <div className="flex flex-wrap gap-1">
                                      {meal.nutrients.map((n, i) => (
                                        <span key={i} className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                                          💪 {n}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                                {meal.allergens.length > 0 && (
                                  <div className="mt-2">
                                    <div className="flex flex-wrap gap-1">
                                      {meal.allergens.map((a, i) => (
                                        <span key={i} className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full">
                                          ⚠️ {a}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </>
                            ) : (
                              <p className="text-sm text-gray-400 italic">暂未设置</p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="card">
              <h3 className="card-title">📌 图例说明</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{getMealTypeIcon(MealType.BREAKFAST)}</span>
                  <span className="text-sm text-gray-600">早餐</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xl">{getMealTypeIcon(MealType.LUNCH)}</span>
                  <span className="text-sm text-gray-600">午餐</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xl">{getMealTypeIcon(MealType.DINNER)}</span>
                  <span className="text-sm text-gray-600">晚餐</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xl">{getMealTypeIcon(MealType.SNACK)}</span>
                  <span className="text-sm text-gray-600">点心</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-gray-100">
                <span className="badge bg-green-100 text-green-700">💪 营养素标签</span>
                <span className="badge bg-red-100 text-red-700">⚠️ 过敏原提示</span>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
