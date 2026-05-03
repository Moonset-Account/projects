export type Difficulty = 'V0' | 'V1' | 'V2' | 'V3' | 'V4' | 'V5' | 'V6' | 'V7' | 'V8' | 'V9' | 'V10+';

export type RouteColor = 'yellow' | 'orange' | 'red' | 'blue' | 'green' | 'purple' | 'pink';

export type WallSection = 'A' | 'B' | 'C' | 'D' | 'E';

export type WearLevel = 'low' | 'medium' | 'high' | 'critical';

export type RouteStatus = 'active' | 'closed' | 'maintenance';

export type FeedbackStatus = 'pending' | 'reviewed' | 'resolved';

export interface Route {
	id: number;
	name: string;
	difficulty: Difficulty;
	color: RouteColor;
	section: WallSection;
	setter_name: string;
	set_date: string;
	popularity: number;
	status: RouteStatus;
	hold_positions: number[];
	notes: string;
}

export interface Hold {
	id: number;
	grid_position: number;
	section: WallSection;
	route_id: number | null;
	wear_level: WearLevel;
	last_maintenance_date: string;
	next_maintenance_date: string | null;
	notes: string;
}

export interface MaintenanceRecord {
	id: number;
	hold_id: number;
	route_id: number | null;
	action: string;
	performed_by: string;
	performed_date: string;
	notes: string;
}

export interface Feedback {
	id: number;
	route_id: number;
	member_name: string;
	content: string;
	rating: number;
	wear_concern: boolean;
	status: FeedbackStatus;
	created_at: string;
	resolved_by: string | null;
	resolved_at: string | null;
}

export interface WallLayout {
	sections: WallSection[];
	grid_size: {
		rows: number;
		cols: number;
	};
	section_positions: Record<WallSection, { row: number; col: number; rows: number; cols: number }>;
}

export interface DbResult<T> {
	success: boolean;
	data?: T;
	error?: string;
}

export const DIFFICULTY_ORDER: Difficulty[] = ['V0', 'V1', 'V2', 'V3', 'V4', 'V5', 'V6', 'V7', 'V8', 'V9', 'V10+'];

export const DIFFICULTY_COLORS: Record<Difficulty, string> = {
	V0: '#4ade80',
	V1: '#86efac',
	V2: '#a3e635',
	V3: '#facc15',
	V4: '#fbbf24',
	V5: '#f59e0b',
	V6: '#fb923c',
	V7: '#f97316',
	V8: '#ef4444',
	V9: '#dc2626',
	'V10+': '#7c2d12'
};

export const DIFFICULTY_LABELS: Record<Difficulty, string> = {
	V0: '入门级',
	V1: '新手',
	V2: '初级',
	V3: '初中级',
	V4: '中级',
	V5: '中高级',
	V6: '高级',
	V7: '专家级',
	V8: '精英级',
	V9: '大师级',
	'V10+': '宗师级'
};

export const ROUTE_COLOR_LABELS: Record<RouteColor, string> = {
	yellow: '黄色',
	orange: '橙色',
	red: '红色',
	blue: '蓝色',
	green: '绿色',
	purple: '紫色',
	pink: '粉色'
};

export const WALL_SECTION_LABELS: Record<WallSection, string> = {
	A: '主墙 A区',
	B: '仰角 B区',
	C: '屋檐 C区',
	D: '速度 D区',
	E: '新手 E区'
};

export const WEAR_LEVEL_LABELS: Record<WearLevel, string> = {
	low: '磨损轻微',
	medium: '磨损中等',
	high: '磨损严重',
	critical: '急需更换'
};

export const WEAR_LEVEL_COLORS: Record<WearLevel, string> = {
	low: '#4ade80',
	medium: '#fbbf24',
	high: '#ef4444',
	critical: '#7f1d1d'
};

export const ROUTE_STATUS_LABELS: Record<RouteStatus, string> = {
	active: '开放中',
	closed: '已关闭',
	maintenance: '维护中'
};

export const FEEDBACK_STATUS_LABELS: Record<FeedbackStatus, string> = {
	pending: '待处理',
	reviewed: '已审阅',
	resolved: '已解决'
};
