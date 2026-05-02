import type { APIRoute } from 'astro';
import { getDb, saveDatabase } from '@/lib/db';
import { seedDatabase } from '@/lib/seedData';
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

export const GET: APIRoute = async ({ url, params }) => {
  try {
    const db = await getDb();
    await seedDatabase();
    
    const id = params.id;
    
    if (id) {
      const log = getOne(db, 'SELECT * FROM workout_logs WHERE id = ?', [id]);
      
      if (!log) {
        return new Response(JSON.stringify({
          success: false,
          error: '日志不存在'
        }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      
      const exercises = runQuery(db, `
        SELECT le.*, e.name as exercise_name, e.category, e.muscle_group,
               de.sets as planned_sets, de.reps as planned_reps, de.weight as planned_weight
        FROM log_exercises le
        LEFT JOIN exercises e ON le.exercise_id = e.id
        LEFT JOIN day_exercises de ON le.day_exercise_id = de.id
        WHERE le.log_id = ?
        ORDER BY le.exercise_order ASC
      `, [id]);
      
      const logWithExercises = {
        ...log,
        exercises: [] as any[]
      };
      
      for (const exercise of exercises) {
        const sets = runQuery(db, `
          SELECT * FROM log_sets 
          WHERE log_exercise_id = ? 
          ORDER BY set_number ASC
        `, [exercise.id]);
        
        logWithExercises.exercises.push({
          ...exercise,
          sets
        });
      }
      
      return new Response(JSON.stringify({
        success: true,
        data: logWithExercises
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    } else {
      const date = url.searchParams.get('date');
      const limit = url.searchParams.get('limit') || '50';
      
      let query = 'SELECT * FROM workout_logs WHERE 1=1';
      const params: any[] = [];
      
      if (date) {
        query += ' AND workout_date = ?';
        params.push(date);
      }
      
      query += ' ORDER BY workout_date DESC, created_at DESC LIMIT ?';
      params.push(parseInt(limit));
      
      const logs = runQuery(db, query, params);
      
      return new Response(JSON.stringify({
        success: true,
        data: logs
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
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

export const POST: APIRoute = async ({ request }) => {
  try {
    const db = await getDb();
    const body = await request.json();
    
    const { training_day_id, workout_date, notes, duration_minutes } = body;
    
    if (!workout_date) {
      return new Response(JSON.stringify({
        success: false,
        error: '训练日期不能为空'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    db.run(`
      INSERT INTO workout_logs (training_day_id, workout_date, notes, duration_minutes, created_at)
      VALUES (?, ?, ?, ?, datetime('now'))
    `, [training_day_id || null, workout_date, notes || null, duration_minutes || null]);
    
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
        error: '缺少日志ID'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    const { workout_date, notes, duration_minutes, is_completed } = body;
    
    db.run(`
      UPDATE workout_logs 
      SET workout_date = ?, notes = ?, duration_minutes = ?, is_completed = ?
      WHERE id = ?
    `, [workout_date, notes || null, duration_minutes || null, is_completed ? 1 : 0, id]);
    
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
        error: '缺少日志ID'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    db.run('DELETE FROM workout_logs WHERE id = ?', [id]);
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
