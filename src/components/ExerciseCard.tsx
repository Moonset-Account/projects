import { GripVertical, Trash2, Edit2, Settings } from 'lucide-react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { cn, formatDuration } from '@/lib/utils';
import type { Exercise } from '@/types';

interface ExerciseCardProps {
  id: string | number;
  exercise: Exercise;
  sets?: number;
  reps?: string;
  weight?: number | null;
  restSeconds?: number;
  onEdit?: () => void;
  onDelete?: () => void;
  onConfigure?: () => void;
  isDragging?: boolean;
  isPlaceholder?: boolean;
  compact?: boolean;
}

export function ExerciseCard({
  id,
  exercise,
  sets = 3,
  reps = '8-12',
  weight,
  restSeconds = 90,
  onEdit,
  onDelete,
  onConfigure,
  isDragging = false,
  isPlaceholder = false,
  compact = false,
}: ExerciseCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  if (isPlaceholder) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="border-2 border-dashed border-slate-700 rounded-lg p-4 bg-slate-800/30"
      >
        <div className="text-center text-slate-500 text-sm">
          拖放动作到此处
        </div>
      </div>
    );
  }

  const muscleGroupColor: Record<string, string> = {
    胸部: 'bg-pink-500/20 text-pink-400',
    背部: 'bg-blue-500/20 text-blue-400',
    肩部: 'bg-yellow-500/20 text-yellow-400',
    腿部: 'bg-green-500/20 text-green-400',
    二头: 'bg-purple-500/20 text-purple-400',
    三头: 'bg-cyan-500/20 text-cyan-400',
    腹部: 'bg-red-500/20 text-red-400',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'bg-slate-800/50 border border-slate-700 rounded-lg overflow-hidden transition-all duration-200',
        isDragging && 'opacity-50 scale-105 z-50',
        !isDragging && 'hover:border-slate-600 hover:bg-slate-800'
      )}
    >
      <div className="flex items-center gap-2 p-3">
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing p-1 hover:bg-slate-700 rounded transition-colors"
        >
          <GripVertical className="w-4 h-4 text-slate-500" />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-medium text-slate-200 truncate">{exercise.name}</h4>
            {exercise.muscle_group && (
              <span className={cn(
                'badge text-[10px] shrink-0',
                muscleGroupColor[exercise.muscle_group] || 'badge-primary'
              )}>
                {exercise.muscle_group}
              </span>
            )}
          </div>
          
          {!compact && (
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span className="flex items-center gap-1">
                <span className="text-primary-400 font-medium">{sets}</span> 组
              </span>
              <span className="text-slate-600">×</span>
              <span className="flex items-center gap-1">
                <span className="text-accent-400 font-medium">{reps}</span> 次
              </span>
              {weight !== null && weight !== undefined && (
                <>
                  <span className="text-slate-600">|</span>
                  <span className="flex items-center gap-1">
                    <span className="text-success-400 font-medium">{weight}</span> kg
                  </span>
                </>
              )}
              <span className="text-slate-600">|</span>
              <span className="flex items-center gap-1">
                休息 <span className="text-slate-300">{formatDuration(restSeconds)}</span>
              </span>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-1 shrink-0">
          {onConfigure && (
            <button
              onClick={onConfigure}
              className="p-1.5 hover:bg-slate-700 rounded transition-colors text-slate-400 hover:text-slate-200"
              title="配置组数/重量/休息"
            >
              <Settings className="w-4 h-4" />
            </button>
          )}
          {onEdit && (
            <button
              onClick={onEdit}
              className="p-1.5 hover:bg-slate-700 rounded transition-colors text-slate-400 hover:text-slate-200"
              title="编辑"
            >
              <Edit2 className="w-4 h-4" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={onDelete}
              className="p-1.5 hover:bg-danger-500/20 rounded transition-colors text-slate-400 hover:text-danger-400"
              title="删除"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
