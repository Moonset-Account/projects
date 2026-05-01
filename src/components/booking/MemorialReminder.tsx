'use client';

import { Heart, Calendar, Bell } from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import type { Memorial } from '@/lib/types';

interface MemorialReminderProps {
  memorials: Memorial[];
  onSelectDate: (date: Date) => void;
}

export function MemorialReminder({ memorials, onSelectDate }: MemorialReminderProps) {
  const today = new Date();

  const getDaysUntil = (date: Date) => {
    const thisYearAnniversary = new Date(today.getFullYear(), date.getMonth(), date.getDate());
    if (thisYearAnniversary < today) {
      thisYearAnniversary.setFullYear(today.getFullYear() + 1);
    }
    return differenceInDays(thisYearAnniversary, today);
  };

  const sortedMemorials = [...memorials].sort((a, b) => getDaysUntil(a.date) - getDaysUntil(b.date));

  return (
    <div className="memorial-card p-6 bg-gradient-to-br from-rose-soft to-memorial-50">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-10 h-10 bg-rose-medium/30 rounded-full flex items-center justify-center">
          <Bell className="w-5 h-5 text-rose-deep" />
        </div>
        <div>
          <h3 className="font-semibold text-memorial-900">纪念日提醒</h3>
          <p className="text-xs text-memorial-500">重要的日子不会被遗忘</p>
        </div>
      </div>

      <div className="space-y-3">
        {sortedMemorials.map((memorial) => {
          const daysUntil = getDaysUntil(memorial.date);
          const isUpcoming = daysUntil <= 7 && daysUntil >= 0;
          const isTomorrow = daysUntil === 1;
          const isToday = daysUntil === 0;

          return (
            <button
              key={memorial.id}
              onClick={() => onSelectDate(new Date(today.getFullYear(), memorial.date.getMonth(), memorial.date.getDate()))}
              className={`
                w-full p-3 rounded-lg text-left transition-all duration-200
                ${isToday
                  ? 'bg-rose-deep/20 border border-rose-deep/30'
                  : isUpcoming
                  ? 'bg-amber-50 border border-amber-200 hover:bg-amber-100'
                  : 'bg-white/50 hover:bg-white/80'
                }
              `}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center">
                    {isToday ? (
                      <Heart className="w-4 h-4 text-rose-deep animate-pulse-soft" />
                    ) : (
                      <Calendar className="w-4 h-4 text-memorial-500" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-memorial-800">{memorial.title}</p>
                    <p className="text-xs text-memorial-500">
                      {format(memorial.date, 'MM月dd日', { locale: zhCN })} · 每年
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  {isToday ? (
                    <span className="text-sm font-bold text-rose-deep">今天</span>
                  ) : isTomorrow ? (
                    <span className="text-sm font-medium text-amber-600">明天</span>
                  ) : (
                    <span className="text-sm text-memorial-600">{daysUntil}天后</span>
                  )}
                </div>
              </div>
              {memorial.content && (
                <p className="text-xs text-memorial-500 mt-2 ml-11">
                  {memorial.content}
                </p>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 pt-4 border-t border-memorial-200/50">
        <p className="text-xs text-center text-memorial-400">
          💡 点击纪念日可快速选择祭扫日期
        </p>
      </div>
    </div>
  );
}
