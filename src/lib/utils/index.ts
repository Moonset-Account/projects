import type { Slot, SlotWithInventory, Inventory, TransactionType, TransactionStatus } from '$lib/types';

export function formatDate(date: Date): string {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const seconds = String(d.getSeconds()).padStart(2, '0');
  return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
}

export function getOccupancyColor(rate: number): string {
  if (rate === 0) return '#e5e7eb';
  if (rate <= 30) return '#bbf7d0';
  if (rate <= 60) return '#fef08a';
  if (rate <= 80) return '#fed7aa';
  return '#fecaca';
}

export function getSlotCode(row: number, col: number): string {
  const rowLetter = String.fromCharCode(65 + row - 1);
  return `${rowLetter}-${String(col).padStart(2, '0')}`;
}

export function enhanceSlotWithInventory(
  slot: Slot,
  inventories: Inventory[] = []
): SlotWithInventory {
  const slotInventories = inventories.filter(inv => inv.slotId === slot.id);
  const totalQuantity = slotInventories.reduce((sum, inv) => sum + inv.quantity, 0);
  const occupancyRate = slot.capacity > 0 
    ? Math.min((totalQuantity / slot.capacity) * 100, 100) 
    : 0;
  
  return {
    ...slot,
    inventories: slotInventories,
    totalQuantity,
    occupancyRate
  };
}

export function getTransactionTypeLabel(type: TransactionType): string {
  return type === 'IN' ? '入库' : '出库';
}

export function getTransactionStatusLabel(status: TransactionStatus): string {
  return status === 'NORMAL' ? '正常' : '异常';
}

export function getTransactionTypeColor(type: TransactionType): string {
  return type === 'IN' ? 'text-green-600' : 'text-red-600';
}

export function getTransactionStatusColor(status: TransactionStatus): string {
  return status === 'NORMAL' ? 'text-gray-600' : 'text-orange-600';
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  fn: T,
  delay: number
): (...args: Parameters<T>) => void {
  let timeoutId: number;
  return (...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay) as unknown as number;
  };
}

export function generateId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}
