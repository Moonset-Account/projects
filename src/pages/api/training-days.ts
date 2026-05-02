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
    
    const { template_id, day_name, day_order } = body;
    
    if (!day_name) {
      return new Response(JSON.stringify({
        success: false,
        error: '训练日名称不能为空'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    db.run(`
      INSERT INTO training_days (template_id, day_name, day_order)
      VALUES (?, ?, ?)
    `, [template_id || null, day_name, day_order]);
    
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
        error: '缺少训练日ID'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    const { day_name, day_order } = body;
    
    db.run(`
      UPDATE training_days 
      SET day_name = ?, day_order = ?
      WHERE id = ?
    `, [day_name, day_order, id]);
    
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
        error: '缺少训练日ID'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    db.run('DELETE FROM training_days WHERE id = ?', [id]);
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
