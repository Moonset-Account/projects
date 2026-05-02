export interface Exercise {
  id: number;
  name: string;
  category: string;
  muscle_group: string | null;
  equipment: string | null;
  description: string | null;
  created_at: string;
  updated_at: string;
}

export interface PlanTemplate {
  id: number;
  name: string;
  description: string | null;
  cycle_weeks: number;
  created_at: string;
  updated_at: string;
}

export interface TrainingDay {
  id: number;
  template_id: number | null;
  day_name: string;
  day_order: number;
}

export interface DayExercise {
  id: number;
  training_day_id: number;
  exercise_id: number;
  sets: number;
  reps: string;
  weight: number | null;
  rest_seconds: number;
  exercise_order: number;
  notes: string | null;
  exercise?: Exercise;
}

export interface TrainingLog {
  id: number;
  date: string;
  training_day_id: number | null;
  notes: string | null;
  completed: number;
  created_at: string;
}

export interface LogSet {
  id: number;
  log_id: number;
  day_exercise_id: number;
  set_number: number;
  weight: number | null;
  reps: number | null;
  completed: number;
  notes: string | null;
  created_at: string;
}

export interface TrainingDayWithExercises extends TrainingDay {
  exercises: (DayExercise & { exercise: Exercise })[];
}

export interface PlanTemplateWithDays extends PlanTemplate {
  training_days: TrainingDayWithExercises[];
}

export interface TrainingLogWithSets extends TrainingLog {
  sets: (LogSet & { day_exercise: DayExercise & { exercise: Exercise } })[];
}

export interface ExerciseStats {
  exerciseId: number;
  exerciseName: string;
  totalVolume: number;
  maxWeight: number;
  avgWeight: number;
  totalSets: number;
  dataPoints: {
    date: string;
    weight: number;
    volume: number;
    reps: number;
  }[];
}

export interface TrainingVolumeTrend {
  date: string;
  totalVolume: number;
  totalSets: number;
  totalWeight: number;
}
