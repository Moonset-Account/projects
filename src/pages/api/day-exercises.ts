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
    
    const { training_day_id, exercise_id, sets, reps, weight, rest_seconds, exercise_order, notes } = body;
    
    if (!training_day_id || !exercise_id) {
      return new Response(JSON.stringify({
        success: false,
        error: '训练日ID和动作ID不能为空'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    db.run(`
      INSERT INTO day_exercises (training_day_id, exercise_id, sets, reps, weight, rest_seconds, exercise_order, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      training_day_id, 
      exercise_id, 
      sets || 3, 
      reps || '8-12', 
      weight || null, 
      rest_seconds || 90, 
      exercise_order, 
      notes || null
    ]);
    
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
        error: '缺少训练日动作ID'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    const { sets, reps, weight, rest_seconds, exercise_order, notes } = body;
    
    db.run(`
      UPDATE day_exercises 
      SET sets = ?, reps = ?, weight = ?, rest_seconds = ?, exercise_order = ?, notes = ?
      WHERE id = ?
    `, [sets, reps, weight, rest_seconds, exercise_order, notes, id]);
    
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
        error: '缺少训练日动作ID'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    db.run('DELETE FROM day_exercises WHERE id = ?', [id]);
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
