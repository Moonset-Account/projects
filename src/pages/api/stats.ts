import type { APIRoute } from 'astro';
import { getDb } from '@/lib/db';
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

export const GET: APIRoute = async ({ url }) => {
  try {
    const db = await getDb();
    await seedDatabase();
    
    const exercise_id = url.searchParams.get('exercise_id');
    const type = url.searchParams.get('type') || 'progress';
    const days = parseInt(url.searchParams.get('days') || '90');
    
    const today = new Date();
    const startDate = new Date();
    startDate.setDate(today.getDate() - days);
    
    const startDateStr = startDate.toISOString().split('T')[0];
    
    if (type === 'volume') {
      const volumeTrend = runQuery(db, `
        SELECT 
          wl.workout_date,
          SUM(ls.weight_actual * ls.reps_actual) as total_volume,
          COUNT(DISTINCT wl.id) as sessions
        FROM workout_logs wl
        LEFT JOIN log_exercises le ON wl.id = le.log_id
        LEFT JOIN log_sets ls ON le.id = ls.log_exercise_id
        WHERE wl.workout_date >= ?
          AND ls.weight_actual IS NOT NULL 
          AND ls.reps_actual IS NOT NULL
        GROUP BY wl.workout_date
        ORDER BY wl.workout_date ASC
      `, [startDateStr]);
      
      return new Response(JSON.stringify({
        success: true,
        data: volumeTrend
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    if (type === 'prs') {
      const prs = runQuery(db, `
        SELECT 
          e.id as exercise_id,
          e.name as exercise_name,
          e.category,
          e.muscle_group,
          MAX(ls.weight_actual) as max_weight,
          ls.reps_actual as reps_at_pr,
          wl.workout_date as pr_date
        FROM log_sets ls
        LEFT JOIN log_exercises le ON ls.log_exercise_id = le.id
        LEFT JOIN exercises e ON le.exercise_id = e.id
        LEFT JOIN workout_logs wl ON le.log_id = wl.id
        WHERE ls.is_pr = 1 AND ls.weight_actual IS NOT NULL
        GROUP BY e.id, e.name, e.category, e.muscle_group
        ORDER BY max_weight DESC
      `);
      
      return new Response(JSON.stringify({
        success: true,
        data: prs
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    if (type === 'progress' && exercise_id) {
      const progress = runQuery(db, `
        SELECT 
          wl.workout_date,
          ls.weight_actual as weight,
          ls.reps_actual as reps,
          ls.is_pr
        FROM log_sets ls
        LEFT JOIN log_exercises le ON ls.log_exercise_id = le.id
        LEFT JOIN workout_logs wl ON le.log_id = wl.id
        WHERE le.exercise_id = ?
          AND wl.workout_date >= ?
          AND ls.weight_actual IS NOT NULL
          AND ls.is_completed = 1
        ORDER BY wl.workout_date ASC, ls.set_number ASC
      `, [exercise_id, startDateStr]);
      
      return new Response(JSON.stringify({
        success: true,
        data: progress
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    if (type === 'summary') {
      const totalWorkouts = getOne(db, `
        SELECT COUNT(*) as count FROM workout_logs
      `);
      
      const totalVolume = getOne(db, `
        SELECT SUM(ls.weight_actual * ls.reps_actual) as total
        FROM log_sets ls
        WHERE ls.weight_actual IS NOT NULL AND ls.reps_actual IS NOT NULL
      `);
      
      const prCount = getOne(db, `
        SELECT COUNT(*) as count FROM log_sets WHERE is_pr = 1
      `);
      
      const exercisesWithPR = runQuery(db, `
        SELECT COUNT(DISTINCT le.exercise_id) as count
        FROM log_sets ls
        LEFT JOIN log_exercises le ON ls.log_exercise_id = le.id
        WHERE ls.is_pr = 1
      `);
      
      return new Response(JSON.stringify({
        success: true,
        data: {
          total_workouts: totalWorkouts?.count || 0,
          total_volume: totalVolume?.total || 0,
          pr_count: prCount?.count || 0,
          exercises_with_pr: exercisesWithPR[0]?.count || 0
        }
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    return new Response(JSON.stringify({
      success: true,
      data: []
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
