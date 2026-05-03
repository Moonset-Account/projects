import { PGlite } from '@electric-sql/pglite';
import type { Route, Hold, MaintenanceRecord, Feedback, Difficulty, RouteColor, WallSection, WearLevel, RouteStatus, FeedbackStatus, DbResult } from '$lib/types';
import { schema } from './schema';
import { generateSampleData } from './sampleData';

let dbInstance: PGlite | null = null;

export async function getDb(): Promise<PGlite> {
	if (!dbInstance) {
		dbInstance = new PGlite('idb://climbing-gym-db');
		await initializeDb(dbInstance);
	}
	return dbInstance;
}

async function initializeDb(db: PGlite): Promise<void> {
	await db.exec(schema);
	const countResult = await db.query<{ count: string }>('SELECT COUNT(*) as count FROM routes');
	const routeCount = parseInt(countResult.rows[0].count);
	if (routeCount === 0) {
		await loadSampleData(db);
	}
}

async function loadSampleData(db: PGlite): Promise<void> {
	const sampleData = generateSampleData();
	for (const route of sampleData.routes) {
		await db.query(
			`INSERT INTO routes (id, name, difficulty, color, section, setter_name, set_date, popularity, status, hold_positions, notes)
			 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
			[
				route.id,
				route.name,
				route.difficulty,
				route.color,
				route.section,
				route.setter_name,
				route.set_date,
				route.popularity,
				route.status,
				JSON.stringify(route.hold_positions),
				route.notes
			]
		);
	}
	for (const hold of sampleData.holds) {
		await db.query(
			`INSERT INTO holds (id, grid_position, section, route_id, wear_level, last_maintenance_date, next_maintenance_date, notes)
			 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
			[
				hold.id,
				hold.grid_position,
				hold.section,
				hold.route_id,
				hold.wear_level,
				hold.last_maintenance_date,
				hold.next_maintenance_date,
				hold.notes
			]
		);
	}
	for (const record of sampleData.maintenanceRecords) {
		await db.query(
			`INSERT INTO maintenance_records (id, hold_id, route_id, action, performed_by, performed_date, notes)
			 VALUES ($1, $2, $3, $4, $5, $6, $7)`,
			[
				record.id,
				record.hold_id,
				record.route_id,
				record.action,
				record.performed_by,
				record.performed_date,
				record.notes
			]
		);
	}
	for (const feedback of sampleData.feedback) {
		await db.query(
			`INSERT INTO feedback (id, route_id, member_name, content, rating, wear_concern, status, created_at, resolved_by, resolved_at)
			 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
			[
				feedback.id,
				feedback.route_id,
				feedback.member_name,
				feedback.content,
				feedback.rating,
				feedback.wear_concern,
				feedback.status,
				feedback.created_at,
				feedback.resolved_by,
				feedback.resolved_at
			]
		);
	}
}

export async function getAllRoutes(): Promise<DbResult<Route[]>> {
	try {
		const db = await getDb();
		const result = await db.query<Route>('SELECT * FROM routes ORDER BY set_date DESC');
		return { success: true, data: result.rows };
	} catch (error) {
		return { success: false, error: error instanceof Error ? error.message : '未知错误' };
	}
}

export async function getRoutesByFilters(filters: {
	section?: WallSection;
	difficulty?: Difficulty;
	color?: RouteColor;
	status?: RouteStatus;
}): Promise<DbResult<Route[]>> {
	try {
		const db = await getDb();
		let query = 'SELECT * FROM routes WHERE 1=1';
		const params: unknown[] = [];
		let paramIndex = 1;
		if (filters.section) {
			query += ` AND section = $${paramIndex++}`;
			params.push(filters.section);
		}
		if (filters.difficulty) {
			query += ` AND difficulty = $${paramIndex++}`;
			params.push(filters.difficulty);
		}
		if (filters.color) {
			query += ` AND color = $${paramIndex++}`;
			params.push(filters.color);
		}
		if (filters.status) {
			query += ` AND status = $${paramIndex++}`;
			params.push(filters.status);
		}
		query += ' ORDER BY set_date DESC';
		const result = await db.query<Route>(query, params);
		return { success: true, data: result.rows };
	} catch (error) {
		return { success: false, error: error instanceof Error ? error.message : '未知错误' };
	}
}

export async function getRouteById(id: number): Promise<DbResult<Route | null>> {
	try {
		const db = await getDb();
		const result = await db.query<Route>('SELECT * FROM routes WHERE id = $1', [id]);
		return { success: true, data: result.rows.length > 0 ? result.rows[0] : null };
	} catch (error) {
		return { success: false, error: error instanceof Error ? error.message : '未知错误' };
	}
}

export async function createRoute(route: Omit<Route, 'id'>): Promise<DbResult<Route>> {
	try {
		const db = await getDb();
		const result = await db.query<Route>(
			`INSERT INTO routes (name, difficulty, color, section, setter_name, set_date, popularity, status, hold_positions, notes)
			 VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
			 RETURNING *`,
			[
				route.name,
				route.difficulty,
				route.color,
				route.section,
				route.setter_name,
				route.set_date,
				route.popularity,
				route.status,
				JSON.stringify(route.hold_positions),
				route.notes
			]
		);
		return { success: true, data: result.rows[0] };
	} catch (error) {
		return { success: false, error: error instanceof Error ? error.message : '未知错误' };
	}
}

export async function updateRoute(id: number, updates: Partial<Route>): Promise<DbResult<Route>> {
	try {
		const db = await getDb();
		const fields: string[] = [];
		const params: unknown[] = [];
		let paramIndex = 1;
		const allowedFields = ['name', 'difficulty', 'color', 'section', 'setter_name', 'set_date', 'popularity', 'status', 'hold_positions', 'notes'];
		for (const [key, value] of Object.entries(updates)) {
			if (allowedFields.includes(key)) {
				fields.push(`${key} = $${paramIndex++}`);
				params.push(key === 'hold_positions' ? JSON.stringify(value) : value);
			}
		}
		fields.push('updated_at = CURRENT_TIMESTAMP');
		params.push(id);
		const result = await db.query<Route>(
			`UPDATE routes SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
			params
		);
		return { success: true, data: result.rows[0] };
	} catch (error) {
		return { success: false, error: error instanceof Error ? error.message : '未知错误' };
	}
}

export async function getAllHolds(): Promise<DbResult<Hold[]>> {
	try {
		const db = await getDb();
		const result = await db.query<Hold>('SELECT * FROM holds ORDER BY grid_position');
		return { success: true, data: result.rows };
	} catch (error) {
		return { success: false, error: error instanceof Error ? error.message : '未知错误' };
	}
}

export async function getHoldsByWearLevel(wearLevel: WearLevel): Promise<DbResult<Hold[]>> {
	try {
		const db = await getDb();
		const result = await db.query<Hold>('SELECT * FROM holds WHERE wear_level = $1 ORDER BY grid_position', [wearLevel]);
		return { success: true, data: result.rows };
	} catch (error) {
		return { success: false, error: error instanceof Error ? error.message : '未知错误' };
	}
}

export async function getHoldsForMaintenance(): Promise<DbResult<Hold[]>> {
	try {
		const db = await getDb();
		const result = await db.query<Hold>(
			`SELECT * FROM holds 
			 WHERE wear_level IN ('high', 'critical') 
			 OR next_maintenance_date <= CURRENT_DATE
			 ORDER BY wear_level DESC, next_maintenance_date ASC`
		);
		return { success: true, data: result.rows };
	} catch (error) {
		return { success: false, error: error instanceof Error ? error.message : '未知错误' };
	}
}

export async function updateHold(id: number, updates: Partial<Hold>): Promise<DbResult<Hold>> {
	try {
		const db = await getDb();
		const fields: string[] = [];
		const params: unknown[] = [];
		let paramIndex = 1;
		const allowedFields = ['grid_position', 'section', 'route_id', 'wear_level', 'last_maintenance_date', 'next_maintenance_date', 'notes'];
		for (const [key, value] of Object.entries(updates)) {
			if (allowedFields.includes(key)) {
				fields.push(`${key} = $${paramIndex++}`);
				params.push(value);
			}
		}
		fields.push('updated_at = CURRENT_TIMESTAMP');
		params.push(id);
		const result = await db.query<Hold>(
			`UPDATE holds SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
			params
		);
		return { success: true, data: result.rows[0] };
	} catch (error) {
		return { success: false, error: error instanceof Error ? error.message : '未知错误' };
	}
}

export async function getMaintenanceRecords(limit: number = 50): Promise<DbResult<MaintenanceRecord[]>> {
	try {
		const db = await getDb();
		const result = await db.query<MaintenanceRecord>(
			`SELECT * FROM maintenance_records ORDER BY performed_date DESC LIMIT $1`,
			[limit]
		);
		return { success: true, data: result.rows };
	} catch (error) {
		return { success: false, error: error instanceof Error ? error.message : '未知错误' };
	}
}

export async function createMaintenanceRecord(record: Omit<MaintenanceRecord, 'id'>): Promise<DbResult<MaintenanceRecord>> {
	try {
		const db = await getDb();
		const result = await db.query<MaintenanceRecord>(
			`INSERT INTO maintenance_records (hold_id, route_id, action, performed_by, performed_date, notes)
			 VALUES ($1, $2, $3, $4, $5, $6)
			 RETURNING *`,
			[record.hold_id, record.route_id, record.action, record.performed_by, record.performed_date, record.notes]
		);
		return { success: true, data: result.rows[0] };
	} catch (error) {
		return { success: false, error: error instanceof Error ? error.message : '未知错误' };
	}
}

export async function getFeedbackByStatus(status: FeedbackStatus): Promise<DbResult<Feedback[]>> {
	try {
		const db = await getDb();
		const result = await db.query<Feedback>(
			`SELECT * FROM feedback WHERE status = $1 ORDER BY created_at DESC`,
			[status]
		);
		return { success: true, data: result.rows };
	} catch (error) {
		return { success: false, error: error instanceof Error ? error.message : '未知错误' };
	}
}

export async function createFeedback(feedback: Omit<Feedback, 'id' | 'created_at' | 'resolved_by' | 'resolved_at'>): Promise<DbResult<Feedback>> {
	try {
		const db = await getDb();
		const result = await db.query<Feedback>(
			`INSERT INTO feedback (route_id, member_name, content, rating, wear_concern, status)
			 VALUES ($1, $2, $3, $4, $5, $6)
			 RETURNING *`,
			[feedback.route_id, feedback.member_name, feedback.content, feedback.rating, feedback.wear_concern, feedback.status]
		);
		return { success: true, data: result.rows[0] };
	} catch (error) {
		return { success: false, error: error instanceof Error ? error.message : '未知错误' };
	}
}

export async function updateFeedbackStatus(id: number, status: FeedbackStatus, resolvedBy?: string): Promise<DbResult<Feedback>> {
	try {
		const db = await getDb();
		const result = await db.query<Feedback>(
			`UPDATE feedback 
			 SET status = $1, resolved_by = $2, resolved_at = CASE WHEN $1 = 'resolved' THEN CURRENT_TIMESTAMP ELSE resolved_at END
			 WHERE id = $3
			 RETURNING *`,
			[status, resolvedBy || null, id]
		);
		return { success: true, data: result.rows[0] };
	} catch (error) {
		return { success: false, error: error instanceof Error ? error.message : '未知错误' };
	}
}

export async function getStatistics(): Promise<DbResult<{
	totalRoutes: number;
	activeRoutes: number;
	totalHolds: number;
	criticalWearHolds: number;
	pendingFeedback: number;
	avgPopularity: number;
}>> {
	try {
		const db = await getDb();
		const routesResult = await db.query<{ count: string }>('SELECT COUNT(*) as count FROM routes');
		const activeResult = await db.query<{ count: string }>("SELECT COUNT(*) as count FROM routes WHERE status = 'active'");
		const holdsResult = await db.query<{ count: string }>('SELECT COUNT(*) as count FROM holds');
		const criticalResult = await db.query<{ count: string }>("SELECT COUNT(*) as count FROM holds WHERE wear_level IN ('high', 'critical')");
		const feedbackResult = await db.query<{ count: string }>("SELECT COUNT(*) as count FROM feedback WHERE status = 'pending'");
		const popularityResult = await db.query<{ avg: number }>('SELECT AVG(popularity) as avg FROM routes');
		return {
			success: true,
			data: {
				totalRoutes: parseInt(routesResult.rows[0].count),
				activeRoutes: parseInt(activeResult.rows[0].count),
				totalHolds: parseInt(holdsResult.rows[0].count),
				criticalWearHolds: parseInt(criticalResult.rows[0].count),
				pendingFeedback: parseInt(feedbackResult.rows[0].count),
				avgPopularity: popularityResult.rows[0].avg || 0
			}
		};
	} catch (error) {
		return { success: false, error: error instanceof Error ? error.message : '未知错误' };
	}
}
