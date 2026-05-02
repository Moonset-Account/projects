import type { APIRoute } from 'astro';
import { getDb, saveDatabase } from '@/lib/db';
import type { Database } from '@/lib/db';

function runQuery(db: Database, sql: string, params: any[] = []): any[] {
  const stmt = db.prepare(sql);
  if (params.length > 0) {
    stmt.bind(params);
  }
  const results: any[] = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

function getOne(db: Database, sql: string, params: any[] = []): any {
  const results = runQuery(db, sql, params);
  return results[0] || null;
}

function getLastInsertId(db: Database): number {
  const result = getOne(db, 'SELECT last_insert_rowid() as id');
  return result?.id || 0;
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const db = await getDb();
    const body = await request.json();
    
    const { log_exercise_id, set_number, reps_actual, weight_actual, is_completed, is_pr } = body;
    
    if (!log_exercise_id) {
      return new Response(JSON.stringify({
        success: false,
        error: '日志动作ID不能为空'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    db.run(`
      INSERT INTO log_sets (log_exercise_id, set_number, reps_actual, weight_actual, is_completed, is_pr)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [log_exercise_id, set_number, reps_actual || null, weight_actual || null, is_completed ? 1 : 0, is_pr ? 1 : 0]);
    
    const id = getLastInsertId(db);
    saveDatabase(db);
    
    return new Response(JSON.stringify({
      success: true,
      data: { id }
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    return new Response(JSON.stringify({
      success: false,
      error: (error as Error).message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const PUT: APIRoute = async ({ request, params }) => {
  try {
    const db = await getDb();
    const body = await request.json();
    const id = params.id;
    
    if (!id) {
      return new Response(JSON.stringify({
        success: false,
        error: '缺少组记录ID'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    const { reps_actual, weight_actual, is_completed, is_pr } = body;
    
    db.run(`
      UPDATE log_sets 
      SET reps_actual = ?, weight_actual = ?, is_completed = ?, is_pr = ?
      WHERE id = ?
    `, [reps_actual || null, weight_actual || null, is_completed ? 1 : 0, is_pr ? 1 : 0, id]);
    
    saveDatabase(db);
    
    return new Response(JSON.stringify({
      success: true
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    return new Response(JSON.stringify({
      success: false,
      error: (error as Error).message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const DELETE: APIRoute = async ({ params }) => {
  try {
    const db = await getDb();
    const id = params.id;
    
    if (!id) {
      return new Response(JSON.stringify({
        success: false,
        error: '缺少组记录ID'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    db.run('DELETE FROM log_sets WHERE id = ?', [id]);
    saveDatabase(db);
    
    return new Response(JSON.stringify({
      success: true
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    return new Response(JSON.stringify({
      success: false,
      error: (error as Error).message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
