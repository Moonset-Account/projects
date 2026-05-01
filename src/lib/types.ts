export interface Rabbit {
	id: string;
	name: string;
	identifier: string;
	breed: string | null;
	gender: string | null;
	birthDate: Date | null;
	groupName: string;
	status: string;
	notes: string | null;
	createdAt: Date;
	updatedAt: Date;
}

export interface WeightRecord {
	id: string;
	rabbitId: string;
	weight: number;
	recordDate: Date;
	notes: string | null;
	isAbnormal: boolean;
	abnormalReason: string | null;
	createdAt: Date;
}

export interface Medication {
	id: string;
	name: string;
	dosagePerKg: number;
	unit: string;
	isActive: boolean;
	notes: string | null;
	createdAt: Date;
	updatedAt: Date;
}

export interface FeedInventory {
	id: string;
	name: string;
	quantity: number;
	unit: string;
	minThreshold: number;
	lastUpdated: Date;
	createdAt: Date;
}

export interface RabbitWithStats extends Rabbit {
	latestWeight: number | null;
	weightChange: number | null;
	totalRecords: number;
}

export interface DosageCalculation {
	rabbitId: string;
	rabbitName: string;
	rabbitIdentifier: string;
	weight: number;
	medications: {
		medicationId: string;
		medicationName: string;
		dosage: number;
		unit: string;
		notes: string | null;
	}[];
	totalDailyDosage: number;
}

export interface FeedAlert {
	feedId: string;
	feedName: string;
	currentQuantity: number;
	unit: string;
	minThreshold: number;
	daysRemaining: number | null;
	status: 'critical' | 'warning' | 'ok';
}

export interface ApiResponse<T> {
	data: T | null;
	error: string | null;
	success: boolean;
}

export interface WeightChartData {
	labels: string[];
	datasets: {
		label: string;
		data: (number | null)[];
		borderColor: string;
		backgroundColor: string;
		pointRadius: number;
		pointHoverRadius: number;
		pointBackgroundColor: string[];
	}[];
	abnormalPoints: {
		index: number;
		reason: string;
	}[];
}
