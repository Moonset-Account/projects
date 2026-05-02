import { writable } from 'svelte/store';
import type { Zone, Slot, Product, Inventory, Transaction } from '$lib/types';

export const zones = writable<Zone[]>([]);
export const slots = writable<Slot[]>([]);
export const products = writable<Product[]>([]);
export const inventories = writable<Inventory[]>([]);
export const transactions = writable<Transaction[]>([]);

export const selectedZoneId = writable<string | null>(null);
export const selectedSlotId = writable<string | null>(null);

export const loading = writable<boolean>(false);
export const error = writable<string | null>(null);

export const currentOperator = writable<string>('管理员');
