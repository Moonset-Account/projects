import { writable, derived } from 'svelte/store';
import type { GearItem, GearPackage, Rental, DamageReport } from '@prisma/client';
import type { DateRange } from './utils';

export type CartItem = {
	gearId: string;
	packageId?: string;
	quantity: number;
	name: string;
	pricePerDay: number;
	deposit: number;
	isPackage: boolean;
};

export type Cart = {
	items: CartItem[];
	dateRange: DateRange | null;
};

function createCartStore() {
	const { subscribe, set, update } = writable<Cart>({
		items: [],
		dateRange: null
	});

	return {
		subscribe,
		set,
		addItem: (item: CartItem) => {
			update(cart => {
				const existingIndex = cart.items.findIndex(
					i => i.gearId === item.gearId && i.packageId === item.packageId
				);
				
				if (existingIndex >= 0) {
					const newItems = [...cart.items];
					newItems[existingIndex] = {
						...newItems[existingIndex],
						quantity: newItems[existingIndex].quantity + item.quantity
					};
					return { ...cart, items: newItems };
				}
				
				return { ...cart, items: [...cart.items, item] };
			});
		},
		removeItem: (index: number) => {
			update(cart => ({
				...cart,
				items: cart.items.filter((_, i) => i !== index)
			}));
		},
		updateQuantity: (index: number, quantity: number) => {
			update(cart => {
				if (quantity <= 0) {
					return {
						...cart,
						items: cart.items.filter((_, i) => i !== index)
					};
				}
				
				const newItems = [...cart.items];
				newItems[index] = { ...newItems[index], quantity };
				return { ...cart, items: newItems };
			});
		},
		setDateRange: (range: DateRange | null) => {
			update(cart => ({ ...cart, dateRange: range }));
		},
		clear: () => {
			set({ items: [], dateRange: null });
		}
	};
}

export const cart = createCartStore();

export const cartSummary = derived(cart, ($cart) => {
	const days = $cart.dateRange ? differenceInDays($cart.dateRange.end, $cart.dateRange.start) + 1 : 0;
	
	let totalPrice = 0;
	let totalDeposit = 0;
	
	$cart.items.forEach(item => {
		const itemTotal = item.pricePerDay * item.quantity * days;
		totalPrice += itemTotal;
		totalDeposit += item.deposit * item.quantity;
	});
	
	return {
		itemCount: $cart.items.length,
		days,
		totalPrice,
		totalDeposit
	};
});

function differenceInDays(date1: Date, date2: Date): number {
	const oneDay = 24 * 60 * 60 * 1000;
	const d1 = new Date(date1).setHours(0, 0, 0, 0);
	const d2 = new Date(date2).setHours(0, 0, 0, 0);
	return Math.round(Math.abs((d1 - d2) / oneDay));
}

export const isLoading = writable(false);
export const toastMessage = writable<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
