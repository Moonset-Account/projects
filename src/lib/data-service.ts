import { mockRabbits, mockWeightRecords, mockMedications, mockFeedInventory } from './mock-data';
import type { Rabbit, WeightRecord, Medication, FeedInventory, RabbitWithStats, DosageCalculation, FeedAlert, WeightChartData } from './types';

class DataService {
	private rabbits: Rabbit[] = [...mockRabbits];
	private weightRecords: WeightRecord[] = [...mockWeightRecords];
	private medications: Medication[] = [...mockMedications];
	private feedInventory: FeedInventory[] = [...mockFeedInventory];

	getRabbits(): Rabbit[] {
		return [...this.rabbits];
	}

	getRabbitById(id: string): Rabbit | undefined {
		return this.rabbits.find((r) => r.id === id);
	}

	getRabbitsByGroup(groupName: string): Rabbit[] {
		if (groupName === 'all') return [...this.rabbits];
		return this.rabbits.filter((r) => r.groupName === groupName);
	}

	getGroups(): string[] {
		const groups = new Set(this.rabbits.map((r) => r.groupName));
		return ['all', ...Array.from(groups)];
	}

	getRabbitsWithStats(): RabbitWithStats[] {
		return this.rabbits.map((rabbit) => {
			const records = this.getWeightRecordsByRabbit(rabbit.id);
			const sortedRecords = [...records].sort((a, b) => a.recordDate.getTime() - b.recordDate.getTime());

			let latestWeight: number | null = null;
			let weightChange: number | null = null;

			if (sortedRecords.length >= 1) {
				latestWeight = sortedRecords[sortedRecords.length - 1].weight;
			}

			if (sortedRecords.length >= 2) {
				const firstWeight = sortedRecords[0].weight;
				const lastWeight = sortedRecords[sortedRecords.length - 1].weight;
				weightChange = lastWeight - firstWeight;
			}

			return {
				...rabbit,
				latestWeight,
				weightChange,
				totalRecords: records.length
			};
		});
	}

	getWeightRecords(): WeightRecord[] {
		return [...this.weightRecords];
	}

	getWeightRecordsByRabbit(rabbitId: string): WeightRecord[] {
		return this.weightRecords.filter((r) => r.rabbitId === rabbitId).sort((a, b) => a.recordDate.getTime() - b.recordDate.getTime());
	}

	addWeightRecord(record: Omit<WeightRecord, 'id' | 'createdAt'>): WeightRecord {
		const newRecord: WeightRecord = {
			...record,
			id: `record-${Date.now()}`,
			createdAt: new Date()
		};
		this.weightRecords.push(newRecord);
		return newRecord;
	}

	addWeightRecordsBatch(records: Omit<WeightRecord, 'id' | 'createdAt'>[]): WeightRecord[] {
		const newRecords: WeightRecord[] = records.map((record, index) => ({
			...record,
			id: `record-${Date.now()}-${index}`,
			createdAt: new Date()
		}));
		this.weightRecords.push(...newRecords);
		return newRecords;
	}

	getWeightChartData(rabbitId: string): WeightChartData {
		const records = this.getWeightRecordsByRabbit(rabbitId);
		const rabbit = this.getRabbitById(rabbitId);

		const labels = records.map((r) => r.recordDate.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' }));
		const data = records.map((r) => r.weight);
		const pointBackgroundColor = records.map((r) => (r.isAbnormal ? '#ef4444' : '#3b82f6'));

		const abnormalPoints = records
			.map((r, index) => (r.isAbnormal ? { index, reason: r.abnormalReason || '异常波动' } : null))
			.filter((p): p is NonNullable<typeof p> => p !== null);

		return {
			labels,
			datasets: [
				{
					label: rabbit?.name || '体重',
					data,
					borderColor: '#3b82f6',
					backgroundColor: 'rgba(59, 130, 246, 0.1)',
					pointRadius: 4,
					pointHoverRadius: 6,
					pointBackgroundColor
				}
			],
			abnormalPoints
		};
	}

	getMedications(): Medication[] {
		return [...this.medications];
	}

	getActiveMedications(): Medication[] {
		return this.medications.filter((m) => m.isActive);
	}

	calculateDosages(): DosageCalculation[] {
		const activeMeds = this.getActiveMedications();
		const rabbits = this.getRabbitsWithStats();

		return rabbits
			.filter((r) => r.latestWeight !== null)
			.map((rabbit) => {
				const weightInKg = (rabbit.latestWeight as number) / 1000;

				const medicationDosages = activeMeds.map((med) => ({
					medicationId: med.id,
					medicationName: med.name,
					dosage: Number((weightInKg * med.dosagePerKg).toFixed(2)),
					unit: med.unit,
					notes: med.notes
				}));

				const totalDailyDosage = medicationDosages.reduce((sum, m) => sum + m.dosage, 0);

				return {
					rabbitId: rabbit.id,
					rabbitName: rabbit.name,
					rabbitIdentifier: rabbit.identifier,
					weight: rabbit.latestWeight as number,
					medications: medicationDosages,
					totalDailyDosage: Number(totalDailyDosage.toFixed(2))
				};
			});
	}

	getFeedInventory(): FeedInventory[] {
		return [...this.feedInventory];
	}

	getFeedAlerts(): FeedAlert[] {
		return this.feedInventory.map((feed) => {
			const dailyConsumption = 5;
			const daysRemaining = feed.quantity > 0 ? Math.floor(feed.quantity / dailyConsumption) : 0;

			let status: 'critical' | 'warning' | 'ok';
			if (feed.quantity <= feed.minThreshold * 0.5) {
				status = 'critical';
			} else if (feed.quantity <= feed.minThreshold) {
				status = 'warning';
			} else {
				status = 'ok';
			}

			return {
				feedId: feed.id,
				feedName: feed.name,
				currentQuantity: feed.quantity,
				unit: feed.unit,
				minThreshold: feed.minThreshold,
				daysRemaining: daysRemaining > 0 ? daysRemaining : null,
				status
			};
		});
	}

	updateFeedQuantity(feedId: string, quantity: number): FeedInventory | undefined {
		const index = this.feedInventory.findIndex((f) => f.id === feedId);
		if (index !== -1) {
			this.feedInventory[index] = {
				...this.feedInventory[index],
				quantity,
				lastUpdated: new Date()
			};
			return this.feedInventory[index];
		}
		return undefined;
	}
}

export const dataService = new DataService();
