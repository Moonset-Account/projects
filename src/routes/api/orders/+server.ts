import { json, error } from '@sveltejs/kit';
import { prisma } from '$lib';
import type { RequestHandler } from './$types';
import dayjs from 'dayjs';

export const GET: RequestHandler = async ({ url }) => {
	try {
		const status = url.searchParams.get('status');
		const includeDetails = url.searchParams.get('includeDetails') === 'true';

		const where: Record<string, unknown> = {};
		if (status) {
			where.status = status;
		}

		const orders = await prisma.order.findMany({
			where,
			include: includeDetails
				? {
						serviceItem: true,
						station: true,
						membershipCard: true
					}
				: undefined,
			orderBy: [
				{ status: 'asc' },
				{ queuePosition: 'asc' },
				{ createdAt: 'asc' }
			]
		});

		return json(orders);
	} catch (e) {
		console.error('Error fetching orders:', e);
		return error(500, '获取订单信息失败');
	}
};

export const POST: RequestHandler = async ({ request }) => {
	try {
		const data = await request.json();
		const today = dayjs().format('YYYYMMDD');

		const lastOrder = await prisma.order.findFirst({
			where: {
				orderNumber: {
					startsWith: `ORD${today}`
				}
			},
			orderBy: {
				orderNumber: 'desc'
			}
		});

		let sequence = 1;
		if (lastOrder) {
			const lastSeq = parseInt(lastOrder.orderNumber.slice(-3));
			sequence = lastSeq + 1;
		}

		const orderNumber = `ORD${today}${String(sequence).padStart(3, '0')}`;

		const pendingOrders = await prisma.order.findMany({
			where: { status: 'PENDING' },
			orderBy: { queuePosition: 'asc' }
		});

		const queuePosition = pendingOrders.length + 1;

		const serviceItem = await prisma.serviceItem.findUnique({
			where: { id: data.serviceItemId }
		});

		if (!serviceItem) {
			return error(400, '服务项目不存在');
		}

		let estimatedStart: Date | null = null;
		let estimatedEnd: Date | null = null;

		const inProgressOrders = await prisma.order.findMany({
			where: { status: 'IN_PROGRESS' },
			include: { serviceItem: true }
		});

		const availableStations = await prisma.station.findMany({
			where: { status: 'AVAILABLE' }
		});

		if (availableStations.length > 0 && queuePosition === 1) {
			estimatedStart = new Date();
			estimatedEnd = dayjs().add(serviceItem.duration, 'minute').toDate();
		} else {
			let maxEndTime = dayjs();

			for (const order of inProgressOrders) {
				if (order.estimatedEnd) {
					const endTime = dayjs(order.estimatedEnd);
					if (endTime.isAfter(maxEndTime)) {
						maxEndTime = endTime;
					}
				}
			}

			for (const order of pendingOrders) {
				if (order.estimatedEnd) {
					const endTime = dayjs(order.estimatedEnd);
					if (endTime.isAfter(maxEndTime)) {
						maxEndTime = endTime;
					}
				}
			}

			estimatedStart = maxEndTime.toDate();
			estimatedEnd = maxEndTime.add(serviceItem.duration, 'minute').toDate();
		}

		const order = await prisma.order.create({
			data: {
				orderNumber,
				plateNumber: data.plateNumber.toUpperCase(),
				ownerName: data.ownerName,
				phone: data.phone,
				serviceItemId: data.serviceItemId,
				membershipCardId: data.membershipCardId || null,
				status: 'PENDING',
				queuePosition,
				estimatedStart,
				estimatedEnd
			},
			include: {
				serviceItem: true,
				membershipCard: true
			}
		});

		if (data.membershipCardId) {
			await prisma.membershipCard.update({
				where: { id: data.membershipCardId },
				data: {
					usedTimes: {
						increment: 1
					}
				}
			});
		}

		return json(order);
	} catch (e) {
		console.error('Error creating order:', e);
		return error(500, '创建订单失败');
	}
};

export const PATCH: RequestHandler = async ({ request }) => {
	try {
		const data = await request.json();
		const { id, status, stationId } = data;

		const order = await prisma.order.findUnique({
			where: { id },
			include: { station: true }
		});

		if (!order) {
			return error(404, '订单不存在');
		}

		let updateData: Record<string, unknown> = { status };

		if (status === 'IN_PROGRESS' && stationId) {
			updateData = {
				...updateData,
				stationId,
				actualStart: new Date(),
				queuePosition: null
			};

			await prisma.station.update({
				where: { id: stationId },
				data: { status: 'OCCUPIED' }
			});

			await prisma.order.updateMany({
				where: {
					status: 'PENDING',
					queuePosition: {
						gt: order.queuePosition || 0
					}
				},
				data: {
					queuePosition: {
						decrement: 1
					}
				}
			});
		} else if (status === 'COMPLETED') {
			updateData = {
				...updateData,
				actualEnd: new Date()
			};

			if (order.stationId) {
				await prisma.station.update({
					where: { id: order.stationId },
					data: { status: 'AVAILABLE' }
				});
			}
		} else if (status === 'CANCELLED') {
			updateData = {
				...updateData,
				queuePosition: null
			};

			if (order.queuePosition) {
				await prisma.order.updateMany({
					where: {
						status: 'PENDING',
						queuePosition: {
							gt: order.queuePosition
						}
					},
					data: {
						queuePosition: {
							decrement: 1
						}
					}
				});
			}
		}

		const updatedOrder = await prisma.order.update({
			where: { id },
			data: updateData,
			include: {
				serviceItem: true,
				station: true,
				membershipCard: true
			}
		});

		return json(updatedOrder);
	} catch (e) {
		console.error('Error updating order:', e);
		return error(500, '更新订单失败');
	}
};
