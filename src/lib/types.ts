export interface Client {
  id: string;
  name: string;
  gender: string;
  birthDate: Date;
  phone?: string;
  email?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface BodyMeasurement {
  id: string;
  clientId: string;
  weight: number;
  height: number;
  bodyFat?: number;
  muscleMass?: number;
  bmi?: number;
  waist?: number;
  hip?: number;
  chest?: number;
  shoulder?: number;
  armLeft?: number;
  armRight?: number;
  thighLeft?: number;
  thighRight?: number;
  calfLeft?: number;
  calfRight?: number;
  restingHR?: number;
  bloodPressureSystolic?: number;
  bloodPressureDiastolic?: number;
  flexibility?: number;
  endurance?: number;
  strengthUpper?: number;
  strengthLower?: number;
  frontPhoto?: string;
  sidePhoto?: string;
  backPhoto?: string;
  notes?: string;
  measuredAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface Course {
  id: string;
  clientId: string;
  name: string;
  totalSessions: number;
  usedSessions: number;
  price: number;
  startDate: Date;
  endDate?: Date;
  isActive: boolean;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CourseUsage {
  id: string;
  courseId: string;
  usedAt: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface BMIAssessment {
  bmi: number;
  category: string;
  categoryColor: string;
  idealWeightRange: {
    min: number;
    max: number;
  };
  currentWeight: number;
  status: 'underweight' | 'normal' | 'overweight' | 'obese';
}

export interface MeasurementComparison {
  latest: BodyMeasurement;
  previous: BodyMeasurement | null;
  weightChange: number;
  weightChangePercent: number;
  bodyFatChange: number;
  muscleMassChange: number;
}

export interface ChartDataPoint {
  label: string;
  value: number;
  date: Date;
}

export interface TimeRange {
  label: string;
  value: 'week' | 'month' | 'quarter' | 'year' | 'all';
  startDate?: Date;
  endDate?: Date;
}

export interface AppError {
  message: string;
  code?: string;
}

export interface DashboardStats {
  totalClients: number;
  activeCourses: number;
  totalSessionsThisMonth: number;
  revenueThisMonth: number;
}
