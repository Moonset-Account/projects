export interface Book {
	id: string;
	isbn: string;
	title: string;
	author?: string;
	publisher?: string;
	publishDate?: Date;
	coverImage?: string;
	costPrice: number;
	createdAt: Date;
	updatedAt: Date;
}

export interface Platform {
	id: string;
	name: string;
	code: string;
	icon?: string;
	color?: string;
	isActive: boolean;
	createdAt: Date;
	updatedAt: Date;
}

export interface PriceRecord {
	id: string;
	bookId: string;
	platformId: string;
	currentPrice: number;
	competitorPrice?: number;
	suggestedPrice?: number;
	isLowestPrice: boolean;
	priceTrend: 'up' | 'down' | 'stable';
	lastUpdated: Date;
	createdAt: Date;
	updatedAt: Date;
	book?: Book;
	platform?: Platform;
}

export interface Inventory {
	id: string;
	bookId: string;
	platformId: string;
	quantity: number;
	minStock: number;
	maxStock: number;
	isLowStock: boolean;
	lastChecked: Date;
	createdAt: Date;
	updatedAt: Date;
	book?: Book;
	platform?: Platform;
}

export interface PriceHistory {
	id: string;
	bookId: string;
	platformId: string;
	oldPrice: number;
	newPrice: number;
	priceChange: number;
	changePercent: number;
	reason?: string;
	operator?: string;
	isManual: boolean;
	isSuccess: boolean;
	errorMessage?: string;
	createdAt: Date;
	book?: Book;
	platform?: Platform;
}

export interface OperationLog {
	id: string;
	bookId?: string;
	platformId?: string;
	action: string;
	details?: string;
	status: 'pending' | 'success' | 'failed';
	operator?: string;
	errorMessage?: string;
	createdAt: Date;
	book?: Book;
	platform?: Platform;
}

export interface ProfitCalculation {
	costPrice: number;
	sellingPrice: number;
	platformFee: number;
	shippingFee: number;
	otherFees: number;
	grossProfit: number;
	grossProfitMargin: number;
	netProfit: number;
	netProfitMargin: number;
}

export interface PriceTrendData {
	date: string;
	price: number;
	platform: string;
}
