import type { 
	GearItem, 
	GearPackage, 
	PackageItem, 
	Rental, 
	RentalItem, 
	DamageReport,
	User,
	GearStatus,
	RentalStatus,
	DamageSeverity,
	RepairStatus
} from '@prisma/client';

export type {
	GearItem,
	GearPackage,
	PackageItem,
	Rental,
	RentalItem,
	DamageReport,
	User,
	GearStatus,
	RentalStatus,
	DamageSeverity,
	RepairStatus
};

export type GearPackageWithItems = GearPackage & {
	items: (PackageItem & {
		gear: GearItem;
	})[];
};

export type RentalWithDetails = Rental & {
	user: User;
	items: (RentalItem & {
		gear: GearItem;
	})[];
	damages: DamageReport[];
};

export type DamageReportWithDetails = DamageReport & {
	rental: Rental & {
		user: User;
	};
	gear: GearItem;
};

export type InventoryStats = {
	total: number;
	available: number;
	rented: number;
	inRepair: number;
	lost: number;
};

export type TurnoverStats = {
	month: string;
	rentals: number;
	revenue: number;
	damages: number;
};

export type ApiResponse<T> = {
	success: boolean;
	data?: T;
	error?: string;
};

export type CartItem = {
	gearId: string;
	packageId?: string;
	quantity: number;
	name: string;
	pricePerDay: number;
	deposit: number;
	isPackage: boolean;
};

export type DateRange = {
	start: Date;
	end: Date;
};

export type CalendarDay = {
	date: Date;
	isAvailable: boolean;
	hasConflict: boolean;
	isSelected: boolean;
	isInRange: boolean;
	isToday: boolean;
	isPast: boolean;
	conflicts?: string[];
};

export type InspectionItem = {
	id: string;
	name: string;
	checked: boolean;
	status: 'pass' | 'fail' | 'pending';
	notes?: string;
	photoUrls?: string[];
};
