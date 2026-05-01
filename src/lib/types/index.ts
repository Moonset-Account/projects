import type {
	Table,
	Order,
	OrderItem,
	Dish,
	Category,
	Station,
	TableStatus,
	OrderStatus,
	OrderItemStatus,
	PaymentStatus
} from '@prisma/client';

export type {
	Table,
	Order,
	OrderItem,
	Dish,
	Category,
	Station,
	TableStatus,
	OrderStatus,
	OrderItemStatus,
	PaymentStatus
};

export interface OrderWithItems extends Order {
	items: OrderItemWithDish[];
}

export interface OrderItemWithDish extends OrderItem {
	dish: DishWithCategoryAndStation;
}

export interface TableWithOrders extends Table {
	orders: OrderWithItems[];
}

export interface DishWithCategoryAndStation extends Dish {
	category: Category;
	station: Station;
}

export interface StationWithDishes extends Station {
	dishes: Dish[];
}

export interface CategoryWithDishes extends Category {
	dishes: DishWithStation[];
}

export interface DishWithStation extends Dish {
	station: Station;
}

export interface OrderWithTable extends Order {
	table: Table;
	items: OrderItemWithDishAndOrder[];
}

export interface OrderItemWithDishAndOrder extends OrderItemWithDish {
	order: OrderWithTable;
	waitTime?: number;
}

export interface HomePageData {
	tables: TableWithOrders[];
	categories: CategoryWithDishes[];
	stations: Station[];
	error?: string;
}

export interface KitchenPageData {
	stations: Station[];
	activeOrders: OrderWithTable[];
	error?: string;
}

export type TableStatusLabel = {
	[key in TableStatus]: string;
};

export const TABLE_STATUS_LABELS: TableStatusLabel = {
	AVAILABLE: '空闲',
	OCCUPIED: '已占用',
	ORDERING: '点餐中',
	COOKING: '制作中',
	SERVING: '上菜中',
	PAYING: '结账中',
	CLEANING: '清扫中'
};

export type TableStatusColor = {
	[key in TableStatus]: string;
};

export const TABLE_STATUS_COLORS: TableStatusColor = {
	AVAILABLE: 'bg-green-500',
	OCCUPIED: 'bg-yellow-500',
	ORDERING: 'bg-blue-500',
	COOKING: 'bg-orange-500',
	SERVING: 'bg-purple-500',
	PAYING: 'bg-pink-500',
	CLEANING: 'bg-gray-500'
};

export type OrderStatusLabel = {
	[key in OrderStatus]: string;
};

export const ORDER_STATUS_LABELS: OrderStatusLabel = {
	PENDING: '待确认',
	CONFIRMED: '已确认',
	COOKING: '制作中',
	PARTIALLY_COMPLETED: '部分完成',
	COMPLETED: '已完成',
	PAID: '已支付',
	CANCELLED: '已取消'
};

export type OrderItemStatusLabel = {
	[key in OrderItemStatus]: string;
};

export const ORDER_ITEM_STATUS_LABELS: OrderItemStatusLabel = {
	PENDING: '待制作',
	COOKING: '制作中',
	COMPLETED: '已完成',
	DELIVERED: '已上菜',
	CANCELLED: '已取消'
};

export type PaymentStatusLabel = {
	[key in PaymentStatus]: string;
};

export const PAYMENT_STATUS_LABELS: PaymentStatusLabel = {
	UNPAID: '未支付',
	PARTIALLY_PAID: '部分支付',
	PAID: '已支付'
};
