import type { BMIAssessment, BodyMeasurement, MeasurementComparison, ChartDataPoint } from "./types";

export function calculateBMI(weight: number, heightCm: number): number {
  const heightM = heightCm / 100;
  return parseFloat((weight / (heightM * heightM)).toFixed(1));
}

export function getBMIAssessment(weight: number, heightCm: number): BMIAssessment {
  const bmi = calculateBMI(weight, heightCm);
  const heightM = heightCm / 100;
  
  let category: string;
  let categoryColor: string;
  let status: BMIAssessment['status'];
  
  if (bmi < 18.5) {
    category = "偏瘦";
    categoryColor = "text-blue-600";
    status = "underweight";
  } else if (bmi < 24) {
    category = "正常";
    categoryColor = "text-green-600";
    status = "normal";
  } else if (bmi < 28) {
    category = "偏重";
    categoryColor = "text-yellow-600";
    status = "overweight";
  } else {
    category = "肥胖";
    categoryColor = "text-red-600";
    status = "obese";
  }
  
  return {
    bmi,
    category,
    categoryColor,
    idealWeightRange: {
      min: parseFloat((18.5 * heightM * heightM).toFixed(1)),
      max: parseFloat((24 * heightM * heightM).toFixed(1)),
    },
    currentWeight: weight,
    status,
  };
}

export function calculateMeasurementComparison(
  measurements: BodyMeasurement[]
): MeasurementComparison | null {
  if (measurements.length === 0) return null;
  
  const sorted = [...measurements].sort(
    (a, b) => new Date(b.measuredAt).getTime() - new Date(a.measuredAt).getTime()
  );
  
  const latest = sorted[0];
  const previous = sorted[1] || null;
  
  const weightChange = previous ? latest.weight - previous.weight : 0;
  const weightChangePercent = previous
    ? parseFloat(((weightChange / previous.weight) * 100).toFixed(1))
    : 0;
  
  const bodyFatChange = previous && latest.bodyFat && previous.bodyFat
    ? parseFloat((latest.bodyFat - previous.bodyFat).toFixed(1))
    : 0;
  
  const muscleMassChange = previous && latest.muscleMass && previous.muscleMass
    ? parseFloat((latest.muscleMass - previous.muscleMass).toFixed(1))
    : 0;
  
  return {
    latest,
    previous,
    weightChange,
    weightChangePercent,
    bodyFatChange,
    muscleMassChange,
  };
}

export function formatDate(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

export function formatDateShort(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString('zh-CN', {
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateMonth(date: Date | string): string {
  const d = new Date(date);
  return d.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
  });
}

export function formatNumber(value: number, decimals: number = 1): string {
  return value.toFixed(decimals);
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
  }).format(value);
}

export function getChangeColor(change: number, isPositiveGood: boolean = false): string {
  if (change === 0) return "text-gray-500";
  
  if (isPositiveGood) {
    return change > 0 ? "text-green-600" : "text-red-600";
  }
  
  return change < 0 ? "text-green-600" : "text-red-600";
}

export function getChangeIcon(change: number, isPositiveGood: boolean = false): string {
  if (change === 0) return "→";
  
  if (isPositiveGood) {
    return change > 0 ? "↑" : "↓";
  }
  
  return change < 0 ? "↓" : "↑";
}

export function calculateAge(birthDate: Date | string): number {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  
  return age;
}

export function getProgressColor(percentage: number): string {
  if (percentage >= 80) return "bg-green-500";
  if (percentage >= 50) return "bg-primary-500";
  if (percentage >= 25) return "bg-yellow-500";
  return "bg-red-500";
}

export function shouldRemind(remainingSessions: number, totalSessions: number): boolean {
  const percentage = (remainingSessions / totalSessions) * 100;
  return percentage <= 20;
}

export function prepareChartData(
  measurements: BodyMeasurement[],
  key: keyof BodyMeasurement
): ChartDataPoint[] {
  return measurements
    .filter(m => m[key] !== null && m[key] !== undefined)
    .sort((a, b) => new Date(a.measuredAt).getTime() - new Date(b.measuredAt).getTime())
    .map(m => ({
      label: formatDateShort(m.measuredAt),
      value: m[key] as number,
      date: new Date(m.measuredAt),
    }));
}

export function getTimeRangeDates(range: string): { start: Date; end: Date } {
  const end = new Date();
  let start = new Date();
  
  switch (range) {
    case 'week':
      start.setDate(start.getDate() - 7);
      break;
    case 'month':
      start.setMonth(start.getMonth() - 1);
      break;
    case 'quarter':
      start.setMonth(start.getMonth() - 3);
      break;
    case 'year':
      start.setFullYear(start.getFullYear() - 1);
      break;
    case 'all':
    default:
      start = new Date(2000, 0, 1);
      break;
  }
  
  return { start, end };
}

export function filterByDateRange<T extends { measuredAt: Date | string }>(
  items: T[],
  start: Date,
  end: Date
): T[] {
  return items.filter(item => {
    const date = new Date(item.measuredAt);
    return date >= start && date <= end;
  });
}
