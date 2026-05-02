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
      const template = getOne(db, 'SELECT * FROM plan_templates WHERE id = ?', [id]);
      
      if (!template) {
        return new Response(JSON.stringify({
          success: false,
          error: '模板不存在'
        }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      
      const trainingDays = runQuery(db, `
        SELECT * FROM training_days 
        WHERE template_id = ? 
        ORDER BY day_order ASC
      `, [id]);
      
      const templateWithDays = {
        ...template,
        training_days: [] as any[]
      };
      
      for (const day of trainingDays) {
        const exercises = runQuery(db, `
          SELECT de.*, e.name as exercise_name, e.category, e.muscle_group, e.equipment
          FROM day_exercises de
          LEFT JOIN exercises e ON de.exercise_id = e.id
          WHERE de.training_day_id = ?
          ORDER BY de.exercise_order ASC
        `, [day.id]);
        
        templateWithDays.training_days.push({
          ...day,
          exercises
        });
      }
      
      return new Response(JSON.stringify({
        success: true,
        data: templateWithDays
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    } else {
      const templates = runQuery(db, 'SELECT * FROM plan_templates ORDER BY created_at DESC');
      
      return new Response(JSON.stringify({
        success: true,
        data: templates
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
    
    const { name, description, cycle_weeks } = body;
    
    if (!name) {
      return new Response(JSON.stringify({
        success: false,
        error: '模板名称不能为空'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    db.run(`
      INSERT INTO plan_templates (name, description, cycle_weeks, created_at, updated_at)
      VALUES (?, ?, ?, datetime('now'), datetime('now'))
    `, [name, description || null, cycle_weeks || 1]);
    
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
        error: '缺少模板ID'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    const { name, description, cycle_weeks } = body;
    
    db.run(`
      UPDATE plan_templates 
      SET name = ?, description = ?, cycle_weeks = ?, updated_at = datetime('now')
      WHERE id = ?
    `, [name, description || null, cycle_weeks || 1, id]);
    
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
        error: '缺少模板ID'
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    db.run('DELETE FROM plan_templates WHERE id = ?', [id]);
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
