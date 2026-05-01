export const mockPlatforms: import('$lib/types').Platform[] = [
	{
		id: '1',
		name: '淘宝',
		code: 'taobao',
		icon: '🛒',
		color: '#FF4400',
		isActive: true,
		createdAt: new Date('2024-01-01'),
		updatedAt: new Date('2024-01-01')
	},
	{
		id: '2',
		name: '京东',
		code: 'jd',
		icon: '📦',
		color: '#E4393C',
		isActive: true,
		createdAt: new Date('2024-01-01'),
		updatedAt: new Date('2024-01-01')
	},
	{
		id: '3',
		name: '拼多多',
		code: 'pdd',
		icon: '💰',
		color: '#E02E24',
		isActive: true,
		createdAt: new Date('2024-01-01'),
		updatedAt: new Date('2024-01-01')
	},
	{
		id: '4',
		name: '孔夫子旧书网',
		code: 'kongfz',
		icon: '📚',
		color: '#1E88E5',
		isActive: true,
		createdAt: new Date('2024-01-01'),
		updatedAt: new Date('2024-01-01')
	},
	{
		id: '5',
		name: '闲鱼',
		code: 'xianyu',
		icon: '🐟',
		color: '#FFB800',
		isActive: true,
		createdAt: new Date('2024-01-01'),
		updatedAt: new Date('2024-01-01')
	}
];

export const mockBooks: import('$lib/types').Book[] = [
	{
		id: '1',
		isbn: '9787111213826',
		title: 'JavaScript高级程序设计（第3版）',
		author: 'Nicholas C. Zakas',
		publisher: '机械工业出版社',
		publishDate: new Date('2012-03-01'),
		coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=JavaScript%20programming%20book%20cover%20professional%20blue%20design&image_size=square',
		costPrice: 25.50,
		createdAt: new Date('2024-01-15'),
		updatedAt: new Date('2024-01-15')
	},
	{
		id: '2',
		isbn: '9787115545570',
		title: '深入理解TypeScript',
		author: 'Basarat Ali Syed',
		publisher: '人民邮电出版社',
		publishDate: new Date('2020-09-01'),
		coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=TypeScript%20programming%20book%20cover%20orange%20modern%20design&image_size=square',
		costPrice: 32.00,
		createdAt: new Date('2024-01-16'),
		updatedAt: new Date('2024-01-16')
	},
	{
		id: '3',
		isbn: '9787121362254',
		title: 'Vue.js设计与实现',
		author: '霍春阳',
		publisher: '电子工业出版社',
		publishDate: new Date('2021-03-01'),
		coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Vue.js%20framework%20book%20cover%20green%20tech%20design&image_size=square',
		costPrice: 28.80,
		createdAt: new Date('2024-01-17'),
		updatedAt: new Date('2024-01-17')
	}
];

export const mockPriceRecords: import('$lib/types').PriceRecord[] = [
	{
		id: '1',
		bookId: '1',
		platformId: '1',
		currentPrice: 49.90,
		competitorPrice: 55.00,
		suggestedPrice: 48.00,
		isLowestPrice: false,
		priceTrend: 'down',
		lastUpdated: new Date('2024-05-01T10:30:00'),
		createdAt: new Date('2024-01-15'),
		updatedAt: new Date('2024-05-01')
	},
	{
		id: '2',
		bookId: '1',
		platformId: '2',
		currentPrice: 52.00,
		competitorPrice: 49.90,
		suggestedPrice: 47.50,
		isLowestPrice: false,
		priceTrend: 'stable',
		lastUpdated: new Date('2024-05-01T10:25:00'),
		createdAt: new Date('2024-01-15'),
		updatedAt: new Date('2024-05-01')
	},
	{
		id: '3',
		bookId: '1',
		platformId: '3',
		currentPrice: 45.00,
		competitorPrice: 48.00,
		suggestedPrice: 45.00,
		isLowestPrice: true,
		priceTrend: 'up',
		lastUpdated: new Date('2024-05-01T10:35:00'),
		createdAt: new Date('2024-01-15'),
		updatedAt: new Date('2024-05-01')
	},
	{
		id: '4',
		bookId: '1',
		platformId: '4',
		currentPrice: 58.00,
		competitorPrice: 52.00,
		suggestedPrice: 50.00,
		isLowestPrice: false,
		priceTrend: 'down',
		lastUpdated: new Date('2024-05-01T10:20:00'),
		createdAt: new Date('2024-01-15'),
		updatedAt: new Date('2024-05-01')
	},
	{
		id: '5',
		bookId: '1',
		platformId: '5',
		currentPrice: 48.50,
		competitorPrice: 45.00,
		suggestedPrice: 44.00,
		isLowestPrice: false,
		priceTrend: 'stable',
		lastUpdated: new Date('2024-05-01T10:28:00'),
		createdAt: new Date('2024-01-15'),
		updatedAt: new Date('2024-05-01')
	}
];

export const mockPriceHistories: import('$lib/types').PriceHistory[] = [
	{
		id: '1',
		bookId: '1',
		platformId: '1',
		oldPrice: 55.00,
		newPrice: 49.90,
		priceChange: -5.10,
		changePercent: -9.27,
		reason: '竞品降价',
		operator: '张三',
		isManual: true,
		isSuccess: true,
		createdAt: new Date('2024-04-28T14:30:00')
	},
	{
		id: '2',
		bookId: '1',
		platformId: '2',
		oldPrice: 48.00,
		newPrice: 52.00,
		priceChange: 4.00,
		changePercent: 8.33,
		reason: '库存紧张',
		operator: '系统',
		isManual: false,
		isSuccess: true,
		createdAt: new Date('2024-04-29T09:15:00')
	},
	{
		id: '3',
		bookId: '1',
		platformId: '3',
		oldPrice: 42.00,
		newPrice: 45.00,
		priceChange: 3.00,
		changePercent: 7.14,
		reason: '成本上涨',
		operator: '系统',
		isManual: false,
		isSuccess: true,
		createdAt: new Date('2024-04-30T11:20:00')
	}
];

export const mockInventories: import('$lib/types').Inventory[] = [
	{
		id: '1',
		bookId: '1',
		platformId: '1',
		quantity: 12,
		minStock: 5,
		maxStock: 50,
		isLowStock: false,
		lastChecked: new Date('2024-05-01T10:00:00'),
		createdAt: new Date('2024-01-15'),
		updatedAt: new Date('2024-05-01')
	},
	{
		id: '2',
		bookId: '1',
		platformId: '2',
		quantity: 3,
		minStock: 5,
		maxStock: 50,
		isLowStock: true,
		lastChecked: new Date('2024-05-01T10:05:00'),
		createdAt: new Date('2024-01-15'),
		updatedAt: new Date('2024-05-01')
	},
	{
		id: '3',
		bookId: '1',
		platformId: '3',
		quantity: 8,
		minStock: 5,
		maxStock: 50,
		isLowStock: false,
		lastChecked: new Date('2024-05-01T10:10:00'),
		createdAt: new Date('2024-01-15'),
		updatedAt: new Date('2024-05-01')
	},
	{
		id: '4',
		bookId: '1',
		platformId: '4',
		quantity: 15,
		minStock: 5,
		maxStock: 50,
		isLowStock: false,
		lastChecked: new Date('2024-05-01T10:15:00'),
		createdAt: new Date('2024-01-15'),
		updatedAt: new Date('2024-05-01')
	},
	{
		id: '5',
		bookId: '1',
		platformId: '5',
		quantity: 1,
		minStock: 5,
		maxStock: 50,
		isLowStock: true,
		lastChecked: new Date('2024-05-01T10:20:00'),
		createdAt: new Date('2024-01-15'),
		updatedAt: new Date('2024-05-01')
	}
];

export const mockOperationLogs: import('$lib/types').OperationLog[] = [
	{
		id: '1',
		bookId: '1',
		platformId: '1',
		action: '价格调整',
		details: '将价格从¥55.00调整为¥49.90',
		status: 'success',
		operator: '张三',
		createdAt: new Date('2024-04-28T14:30:00')
	},
	{
		id: '2',
		bookId: '1',
		platformId: '2',
		action: '价格调整',
		details: '将价格从¥48.00调整为¥52.00',
		status: 'success',
		operator: '系统',
		createdAt: new Date('2024-04-29T09:15:00')
	},
	{
		id: '3',
		bookId: '1',
		platformId: '3',
		action: '价格调整',
		details: '将价格从¥42.00调整为¥45.00',
		status: 'success',
		operator: '系统',
		createdAt: new Date('2024-04-30T11:20:00')
	},
	{
		id: '4',
		bookId: '1',
		platformId: '5',
		action: '批量价格调整',
		details: '尝试批量调整5个平台价格',
		status: 'failed',
		operator: '李四',
		errorMessage: '平台API调用超时，请稍后重试',
		createdAt: new Date('2024-05-01T08:45:00')
	}
];

export const mockPriceTrendData: import('$lib/types').PriceTrendData[] = [
	{ date: '04-25', price: 55.00, platform: '淘宝' },
	{ date: '04-26', price: 55.00, platform: '淘宝' },
	{ date: '04-27', price: 54.00, platform: '淘宝' },
	{ date: '04-28', price: 52.00, platform: '淘宝' },
	{ date: '04-29', price: 51.00, platform: '淘宝' },
	{ date: '04-30', price: 49.90, platform: '淘宝' },
	{ date: '05-01', price: 49.90, platform: '淘宝' },
	{ date: '04-25', price: 48.00, platform: '京东' },
	{ date: '04-26', price: 48.00, platform: '京东' },
	{ date: '04-27', price: 48.00, platform: '京东' },
	{ date: '04-28', price: 49.00, platform: '京东' },
	{ date: '04-29', price: 50.00, platform: '京东' },
	{ date: '04-30', price: 51.00, platform: '京东' },
	{ date: '05-01', price: 52.00, platform: '京东' },
	{ date: '04-25', price: 40.00, platform: '拼多多' },
	{ date: '04-26', price: 41.00, platform: '拼多多' },
	{ date: '04-27', price: 41.50, platform: '拼多多' },
	{ date: '04-28', price: 42.00, platform: '拼多多' },
	{ date: '04-29', price: 43.00, platform: '拼多多' },
	{ date: '04-30', price: 44.00, platform: '拼多多' },
	{ date: '05-01', price: 45.00, platform: '拼多多' }
];
