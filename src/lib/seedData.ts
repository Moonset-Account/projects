import { getDb, saveDatabase } from './db';
import type { Database } from './db';

const exercises = [
  { name: '杠铃深蹲', category: '力量', muscle_group: '腿部', equipment: '杠铃', description: '主要训练股四头肌、臀大肌' },
  { name: '硬拉', category: '力量', muscle_group: '背部', equipment: '杠铃', description: '全身复合动作，训练背部和腿部' },
  { name: '卧推', category: '力量', muscle_group: '胸部', equipment: '杠铃', description: '主要训练胸大肌、三角肌前束' },
  { name: '杠铃划船', category: '力量', muscle_group: '背部', equipment: '杠铃', description: '训练背阔肌、斜方肌' },
  { name: '杠铃过头推', category: '力量', muscle_group: '肩部', equipment: '杠铃', description: '训练三角肌、肱三头肌' },
  { name: '哑铃飞鸟', category: '孤立', muscle_group: '胸部', equipment: '哑铃', description: '孤立训练胸大肌中缝' },
  { name: '绳索下压', category: '孤立', muscle_group: '三头', equipment: '绳索', description: '训练肱三头肌' },
  { name: '哑铃弯举', category: '孤立', muscle_group: '二头', equipment: '哑铃', description: '训练肱二头肌' },
  { name: '腿举', category: '力量', muscle_group: '腿部', equipment: '腿举机', description: '训练股四头肌' },
  { name: '引体向上', category: '复合', muscle_group: '背部', equipment: '单杠', description: '训练背阔肌、肱二头肌' },
  { name: '双杠臂屈伸', category: '复合', muscle_group: '胸部', equipment: '双杠', description: '训练胸肌下部、肱三头肌' },
  { name: '卷腹', category: '核心', muscle_group: '腹部', equipment: '自重', description: '训练腹肌' },
];

const templates = [
  { name: '四分化训练计划', description: '经典四分化训练，周一胸、周二背、周三肩、周四腿，周末休息或有氧', cycle_weeks: 1 },
];

function runQuery(db: Database, sql: string, params: any[] = []): any {
  const stmt = db.prepare(sql);
  stmt.bind(params);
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

export async function seedDatabase(): Promise<void> {
  const db = await getDb();
  
  const countResult = getOne(db, 'SELECT COUNT(*) as count FROM exercises');
  
  if (countResult && countResult.count > 0) {
    return;
  }
  
  const exerciseIds: number[] = [];
  for (const exercise of exercises) {
    db.run(`
      INSERT INTO exercises (name, category, muscle_group, equipment, description, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
    `, [exercise.name, exercise.category, exercise.muscle_group || null, exercise.equipment || null, exercise.description || null]);
    const idResult = getOne(db, 'SELECT last_insert_rowid() as id');
    if (idResult) {
      exerciseIds.push(idResult.id);
    }
  }
  
  db.run(`
    INSERT INTO plan_templates (name, description, cycle_weeks, created_at, updated_at)
    VALUES (?, ?, ?, datetime('now'), datetime('now'))
  `, [templates[0].name, templates[0].description, templates[0].cycle_weeks]);
  
  const templateIdResult = getOne(db, 'SELECT last_insert_rowid() as id');
  const templateId = templateIdResult?.id || 1;
  
  const days = [
    { name: '周一 胸', order: 1 },
    { name: '周二 背', order: 2 },
    { name: '周三 肩', order: 3 },
    { name: '周四 腿', order: 4 },
  ];
  
  const dayIds: number[] = [];
  for (const day of days) {
    db.run(`
      INSERT INTO training_days (template_id, day_name, day_order)
      VALUES (?, ?, ?)
    `, [templateId, day.name, day.order]);
    const idResult = getOne(db, 'SELECT last_insert_rowid() as id');
    if (idResult) {
      dayIds.push(idResult.id);
    }
  }
  
  const dayExercises = [
    { dayIndex: 0, exerciseIndex: 2, sets: 4, reps: '8-10', rest: 180, order: 1 },
    { dayIndex: 0, exerciseIndex: 5, sets: 3, reps: '10-12', rest: 90, order: 2 },
    { dayIndex: 0, exerciseIndex: 6, sets: 3, reps: '12-15', rest: 60, order: 3 },
    { dayIndex: 1, exerciseIndex: 1, sets: 4, reps: '5-8', rest: 180, order: 1 },
    { dayIndex: 1, exerciseIndex: 3, sets: 4, reps: '8-10', rest: 120, order: 2 },
    { dayIndex: 1, exerciseIndex: 9, sets: 3, reps: '8-10', rest: 120, order: 3 },
    { dayIndex: 1, exerciseIndex: 7, sets: 3, reps: '12-15', rest: 60, order: 4 },
    { dayIndex: 2, exerciseIndex: 4, sets: 4, reps: '8-10', rest: 120, order: 1 },
    { dayIndex: 2, exerciseIndex: 10, sets: 3, reps: '10-12', rest: 90, order: 2 },
    { dayIndex: 3, exerciseIndex: 0, sets: 4, reps: '5-8', rest: 180, order: 1 },
    { dayIndex: 3, exerciseIndex: 8, sets: 4, reps: '10-12', rest: 120, order: 2 },
    { dayIndex: 3, exerciseIndex: 11, sets: 3, reps: '15-20', rest: 60, order: 3 },
  ];
  
  const dayExerciseIds: { [key: string]: number } = {};
  for (const de of dayExercises) {
    db.run(`
      INSERT INTO day_exercises (training_day_id, exercise_id, sets, reps, weight, rest_seconds, exercise_order, notes)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [dayIds[de.dayIndex], exerciseIds[de.exerciseIndex], de.sets, de.reps, null, de.rest, de.order, null]);
    const idResult = getOne(db, 'SELECT last_insert_rowid() as id');
    if (idResult) {
      dayExerciseIds[`${de.dayIndex}_${de.exerciseIndex}`] = idResult.id;
    }
  }
  
  const today = new Date();
  const logData = [
    { daysAgo: 7, dayIndex: 0, duration: 75, exercises: [
      { exercise: 2, sets: [ { w: 60, r: 10, pr: false }, { w: 60, r: 9, pr: false }, { w: 60, r: 8, pr: false }, { w: 65, r: 6, pr: true } ] },
      { exercise: 5, sets: [ { w: 12, r: 12, pr: false }, { w: 14, r: 10, pr: false }, { w: 14, r: 9, pr: false } ] },
    ]},
    { daysAgo: 6, dayIndex: 1, duration: 80, exercises: [
      { exercise: 1, sets: [ { w: 100, r: 6, pr: false }, { w: 100, r: 5, pr: false }, { w: 100, r: 5, pr: false }, { w: 105, r: 3, pr: true } ] },
      { exercise: 3, sets: [ { w: 40, r: 10, pr: false }, { w: 45, r: 8, pr: false }, { w: 45, r: 8, pr: false }, { w: 50, r: 5, pr: true } ] },
    ]},
    { daysAgo: 5, dayIndex: 2, duration: 60, exercises: [
      { exercise: 4, sets: [ { w: 40, r: 10, pr: false }, { w: 45, r: 8, pr: false }, { w: 45, r: 8, pr: false }, { w: 45, r: 7, pr: false } ] },
    ]},
    { daysAgo: 4, dayIndex: 3, duration: 90, exercises: [
      { exercise: 0, sets: [ { w: 80, r: 8, pr: false }, { w: 80, r: 7, pr: false }, { w: 80, r: 6, pr: false }, { w: 85, r: 4, pr: true } ] },
      { exercise: 8, sets: [ { w: 120, r: 12, pr: false }, { w: 140, r: 10, pr: false }, { w: 140, r: 9, pr: false }, { w: 160, r: 6, pr: true } ] },
    ]},
    { daysAgo: 0, dayIndex: 0, duration: 0, exercises: [
      { exercise: 2, sets: [ { w: 65, r: 8, pr: false }, { w: 65, r: 7, pr: false }, { w: 65, r: 7, pr: false }, { w: 70, r: 5, pr: true } ] },
      { exercise: 5, sets: [ { w: 14, r: 11, pr: false }, { w: 14, r: 10, pr: false }, { w: 16, r: 8, pr: false } ] },
    ]},
  ];
  
  for (const log of logData) {
    const logDate = new Date(today);
    logDate.setDate(today.getDate() - log.daysAgo);
    const dateStr = logDate.toISOString().split('T')[0];
    
    const notes = log.daysAgo === 0 ? '今天感觉状态不错，比上次重量有所突破！' : null;
    const isCompleted = log.daysAgo === 0 ? 0 : 1;
    
    db.run(`
      INSERT INTO workout_logs (training_day_id, workout_date, notes, duration_minutes, is_completed, created_at)
      VALUES (?, ?, ?, ?, ?, datetime('now'))
    `, [dayIds[log.dayIndex], dateStr, notes, log.duration || null, isCompleted]);
    
    const logIdResult = getOne(db, 'SELECT last_insert_rowid() as id');
    const logId = logIdResult?.id;
    
    if (logId) {
      let exerciseOrder = 1;
      for (const ex of log.exercises) {
        const dayExerciseId = dayExerciseIds[`${log.dayIndex}_${ex.exercise}`];
        
        db.run(`
          INSERT INTO log_exercises (log_id, exercise_id, day_exercise_id, exercise_order, notes)
          VALUES (?, ?, ?, ?, ?)
        `, [logId, exerciseIds[ex.exercise], dayExerciseId || null, exerciseOrder, null]);
        
        const logExerciseIdResult = getOne(db, 'SELECT last_insert_rowid() as id');
        const logExerciseId = logExerciseIdResult?.id;
        
        if (logExerciseId) {
          let setNum = 1;
          for (const set of ex.sets) {
            db.run(`
              INSERT INTO log_sets (log_exercise_id, set_number, weight_actual, reps_actual, is_completed, is_pr)
              VALUES (?, ?, ?, ?, ?, ?)
            `, [logExerciseId, setNum, set.w, set.r, isCompleted, set.pr ? 1 : 0]);
            setNum++;
          }
        }
        exerciseOrder++;
      }
    }
  }
  
  saveDatabase(db);
}
