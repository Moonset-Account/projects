import Dexie, { type Table } from 'dexie';
import type {
  Customer,
  SubscriptionPlan,
  CustomerSubscription,
  Address,
  PauseRecord,
  Anniversary,
  DeliveryCalendar,
  FlowerMaterial,
  PurchaseBatch,
  WastageRecord,
  PurchaseSuggestion,
  RouteGroup,
} from './types';
import { seedDatabase } from './seedData';

export class FlowerSubscriptionDB extends Dexie {
  customers!: Table<Customer, number>;
  subscriptionPlans!: Table<SubscriptionPlan, number>;
  customerSubscriptions!: Table<CustomerSubscription, number>;
  addresses!: Table<Address, number>;
  pauseRecords!: Table<PauseRecord, number>;
  anniversaries!: Table<Anniversary, number>;
  deliveryCalendars!: Table<DeliveryCalendar, number>;
  flowerMaterials!: Table<FlowerMaterial, number>;
  purchaseBatches!: Table<PurchaseBatch, number>;
  wastageRecords!: Table<WastageRecord, number>;
  purchaseSuggestions!: Table<PurchaseSuggestion, number>;
  routeGroups!: Table<RouteGroup, number>;

  constructor() {
    super('FlowerSubscriptionDB');

    this.version(1).stores({
      customers: '++id, name, phone, email, createdAt',
      subscriptionPlans: '++id, name, price, frequency, isActive, createdAt',
      customerSubscriptions: '++id, customerId, planId, status, startDate, nextDeliveryDate, createdAt',
      addresses: '++id, customerId, label, isDefault, routeGroup, createdAt',
      pauseRecords: '++id, subscriptionId, startDate, isActive, createdAt',
      anniversaries: '++id, customerId, date, isActive, createdAt',
      deliveryCalendars: '++id, date, subscriptionId, customerId, status, routeGroup, createdAt',
      flowerMaterials: '++id, name, category, unit, createdAt',
      purchaseBatches: '++id, batchNumber, materialId, purchaseDate, expiryDate, status, currentStock, createdAt',
      wastageRecords: '++id, batchId, materialId, wastageDate, reasonCategory, createdAt',
      purchaseSuggestions: '++id, materialId, urgency, isActioned, generatedAt',
      routeGroups: '++id, name, color, order, createdAt',
    });
  }

  async initialize(): Promise<void> {
    const isInitialized = await this.checkIfInitialized();
    if (!isInitialized) {
      await seedDatabase(this);
    }
  }

  private async checkIfInitialized(): Promise<boolean> {
    try {
      const planCount = await this.subscriptionPlans.count();
      return planCount > 0;
    } catch (error) {
      return false;
    }
  }
}

export const db = new FlowerSubscriptionDB();

db.on('populate', async () => {
  await seedDatabase(db);
});

export default db;
