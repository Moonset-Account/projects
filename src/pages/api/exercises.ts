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

export const GET: APIRoute = async ({ url }) => {
  try {
    const db = await getDb();
    await seedDatabase();
    
    const search = url.searchParams.get('search') || '';
    const category = url.searchParams.get('category') || '';
    const muscleGroup = url.searchParams.get('muscleGroup') || '';
    
    let query = `SELECT * FROM exercises WHERE 1=1`;
    const params: any[] = [];
    
    if (search) {
      query += ` AND (name LIKE ? OR description LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }
    
    if (category) {
      query += ` AND category = ?`;
      params.push(category);
    }
    
    if (muscleGroup) {
      query += ` AND muscle_group = ?`;
      params.push(muscleGroup);
    }
    
    query += ` ORDER BY name ASC`;
    
    const exercises = runQuery(db, query, params);
    
    return new Response(JSON.stringify({
      success: true,
      data: exercises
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

export const POST: APIRoute = async ({ request }) => {
  try {
    const db = await getDb();
    const body = await request.json();
    
    const { name, category, muscle_group, equipment, description } = body;
    
    if (!name || !category) {
      return new Response(JSON.stringify({
        success: false,
        error: '动作名称和分类不能为空'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    db.run(`
      INSERT INTO exercises (name, category, muscle_group, equipment, description, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `, [name, category, muscle_group || null, equipment || null, description || null]);
    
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
        error: '缺少动作ID'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    const { name, category, muscle_group, equipment, description } = body;
    
    db.run(`
      UPDATE exercises 
      SET name = ?, category = ?, muscle_group = ?, equipment = ?, description = ?, updated_at = datetime('now')
      WHERE id = ?
    `, [name, category, muscle_group || null, equipment || null, description || null, id]);
    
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
        error: '缺少动作ID'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    db.run('DELETE FROM exercises WHERE id = ?', [id]);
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
