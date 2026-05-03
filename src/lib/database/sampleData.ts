import type { Route, Hold, MaintenanceRecord, Feedback, Difficulty, RouteColor, WallSection, WearLevel, RouteStatus, FeedbackStatus } from '$lib/types';

const setters = ['张明', '李华', '王强', '陈教练', 'Alex Chen'];
const today = new Date();

function getRandomDifficulty(): Difficulty {
	const difficulties: Difficulty[] = ['V0', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'V7', 'V8', 'V9', 'V10+'];
	const weights = [15, 20, 20, 15, 10, 8, 5, 3, 2, 1, 1];
	const total = weights.reduce((a, b) => a + b, 0);
	let random = Math.random() * total;
	for (let i = 0; i < difficulties.length; i++) {
		random -= weights[i];
		if (random <= 0) return difficulties[i];
	}
	return 'V2';
}

function getRandomColor(): RouteColor {
	const colors: RouteColor[] = ['yellow', 'orange', 'red', 'blue', 'green', 'purple', 'pink'];
	return colors[Math.floor(Math.random() * colors.length)];
}

function getRandomSection(): WallSection {
	const sections: WallSection[] = ['A', 'B', 'C', 'D', 'E'];
	return sections[Math.floor(Math.random() * sections.length)];
}

function getRandomWearLevel(): WearLevel {
	const levels: WearLevel[] = ['low', 'medium', 'high', 'critical'];
	const weights = [50, 30, 15, 5];
	const total = weights.reduce((a, b) => a + b, 0);
	let random = Math.random() * total;
	for (let i = 0; i < levels.length; i++) {
		random -= weights[i];
		if (random <= 0) return levels[i];
	}
	return 'low';
}

function getRandomStatus(): RouteStatus {
	const statuses: RouteStatus[] = ['active', 'active', 'active', 'active', 'maintenance', 'closed'];
	return statuses[Math.floor(Math.random() * statuses.length)];
}

function getRandomDate(daysAgo: number): string {
	const date = new Date(today);
	date.setDate(date.getDate() - Math.floor(Math.random() * daysAgo));
	return date.toISOString().split('T')[0];
}

function getRandomFutureDate(daysAhead: number): string {
	const date = new Date(today);
	date.setDate(date.getDate() + Math.floor(Math.random() * daysAhead) + 1);
	return date.toISOString().split('T')[0];
}

const routeNames = [
	'初升朝阳', '夏日微风', '岩壁舞者', '自由飞翔', '云端漫步',
	'极限挑战', '垂直极限', '心跳加速', '勇者之路', '巅峰对决',
	'蓝色闪电', '橙色风暴', '红色闪电', '绿色奇迹', '紫色魅影'
];

export function generateSampleData(): {
	routes: Route[];
	holds: Hold[];
	maintenanceRecords: MaintenanceRecord[];
	feedback: Feedback[];
} {
	const routes: Route[] = [];
	const holds: Hold[] = [];
	const maintenanceRecords: MaintenanceRecord[] = [];
	const feedbackItems: Feedback[] = [];
	const gridCols = 12;
	const gridRows = 8;
	const totalCells = gridCols * gridRows;

	for (let i = 0; i < 15; i++) {
		const routeId = i + 1;
		const startPos = Math.floor(Math.random() * (totalCells - 20));
		const holdCount = Math.floor(Math.random() * 10) + 5;
		const holdPositions: number[] = [];
		for (let j = 0; j < holdCount; j++) {
			holdPositions.push(startPos + j * gridCols + Math.floor(Math.random() * 3));
		}

		routes.push({
			id: routeId,
			name: routeNames[i] || `线路 ${routeId}`,
			difficulty: getRandomDifficulty(),
			color: getRandomColor(),
			section: getRandomSection(),
			setter_name: setters[Math.floor(Math.random() * setters.length)],
			set_date: getRandomDate(60),
			popularity: Math.floor(Math.random() * 100) + 1,
			status: i === 12 ? 'maintenance' : (i === 14 ? 'closed' : 'active'),
			hold_positions: holdPositions,
			notes: i % 3 === 0 ? '注意：该线路部分岩点需要定期检查' : ''
		});
	}

	let holdId = 1;
	for (let row = 0; row < gridRows; row++) {
		for (let col = 0; col < gridCols; col++) {
			const gridPos = row * gridCols + col;
			const section = col < 3 ? 'A' : col < 6 ? 'B' : col < 8 ? 'C' : col < 10 ? 'D' : 'E';
			const associatedRoute = routes.find(r => r.hold_positions.includes(gridPos));
			const wearLevel = getRandomWearLevel();

			holds.push({
				id: holdId++,
				grid_position: gridPos,
				section: section,
				route_id: associatedRoute?.id || null,
				wear_level: wearLevel,
				last_maintenance_date: getRandomDate(120),
				next_maintenance_date: wearLevel === 'critical' || wearLevel === 'high' ? getRandomFutureDate(14) : null,
				notes: wearLevel === 'critical' ? '岩点螺丝松动，需要立即处理' : ''
			});
		}
	}

	const criticalHolds = holds.filter(h => h.wear_level === 'critical' || h.wear_level === 'high');
	for (let i = 0; i < 10; i++) {
		const hold = criticalHolds[i % criticalHolds.length];
		maintenanceRecords.push({
			id: i + 1,
			hold_id: hold.id,
			route_id: hold.route_id,
			action: i % 2 === 0 ? '更换岩点' : '拧紧螺丝',
			performed_by: setters[Math.floor(Math.random() * setters.length)],
			performed_date: getRandomDate(30),
			notes: i % 2 === 0 ? '更换了新的蓝色大岩点' : '检查了所有螺丝，确认安全'
		});
	}

	const members = ['攀岩爱好者小王', '新手小李', '老岩友老张', '周末岩友', '训练中的阿强'];
	const feedbackContent = [
		'这条线路很有意思，动作设计很巧妙！',
		'感觉岩点有些滑，是不是需要清理一下？',
		'难度设置很合理，V4的线路刚刚好。',
		'有一个岩点有些松动，建议检查一下。',
		'这条线路的热度很高，建议保留久一点。'
	];

	for (let i = 0; i < 12; i++) {
		const route = routes[Math.floor(Math.random() * routes.length)];
		feedbackItems.push({
			id: i + 1,
			route_id: route.id,
			member_name: members[Math.floor(Math.random() * members.length)],
			content: feedbackContent[Math.floor(Math.random() * feedbackContent.length)],
			rating: Math.floor(Math.random() * 3) + 3,
			wear_concern: i % 3 === 0,
			status: i < 3 ? 'pending' : (i < 7 ? 'reviewed' : 'resolved'),
			created_at: new Date(today.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
			resolved_by: i >= 7 ? setters[Math.floor(Math.random() * setters.length)] : null,
			resolved_at: i >= 7 ? new Date(today.getTime() - Math.random() * 3 * 24 * 60 * 60 * 1000).toISOString() : null
		});
	}

	return {
		routes,
		holds,
		maintenanceRecords,
		feedback: feedbackItems
	};
}
