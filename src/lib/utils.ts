import { format, differenceInDays, startOfDay, isBefore, isAfter, isSameDay } from 'date-fns';

export type DateRange = {
	start: Date;
	end: Date;
};

export function formatCurrency(amount: number): string {
	return new Intl.NumberFormat('zh-CN', {
		style: 'currency',
		currency: 'CNY'
	}).format(amount);
}

export function formatDate(date: Date): string {
	return format(date, 'yyyy-MM-dd');
}

export function formatDateTime(date: Date): string {
	return format(date, 'yyyy-MM-dd HH:mm');
}

export function calculateDays(start: Date, end: Date): number {
	return Math.max(1, differenceInDays(end, start) + 1);
}

export function isDateInRange(date: Date, range: DateRange): boolean {
	const checkDate = startOfDay(date);
	const startDate = startOfDay(range.start);
	const endDate = startOfDay(range.end);
	
	return (isSameDay(checkDate, startDate) || isAfter(checkDate, startDate)) &&
		   (isSameDay(checkDate, endDate) || isBefore(checkDate, endDate));
}

export function doRangesOverlap(range1: DateRange, range2: DateRange): boolean {
	const r1Start = startOfDay(range1.start);
	const r1End = startOfDay(range1.end);
	const r2Start = startOfDay(range2.start);
	const r2End = startOfDay(range2.end);
	
	return isDateInRange(r1Start, { start: r2Start, end: r2End }) ||
		   isDateInRange(r1End, { start: r2Start, end: r2End }) ||
		   isDateInRange(r2Start, { start: r1Start, end: r1End });
}

export function generateId(): string {
	return Math.random().toString(36).substring(2, 11);
}

export function debounce<T extends (...args: any[]) => any>(
	func: T,
	wait: number
): (...args: Parameters<T>) => void {
	let timeout: ReturnType<typeof setTimeout> | null = null;
	
	return function (this: any, ...args: Parameters<T>) {
		if (timeout) clearTimeout(timeout);
		timeout = setTimeout(() => func.apply(this, args), wait);
	};
}

export async function sleep(ms: number): Promise<void> {
	return new Promise(resolve => setTimeout(resolve, ms));
}
