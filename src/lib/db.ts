import Database from 'better-sqlite3';
import type { WeddingEvent, ShotListItem, DeliveryPackage, PhotoItem, VersionRecord, Feedback, TeamMember } from './types';

const DB_PATH = './wedding-photo.db';

let db: Database.Database;

export function initDB() {
  db = new Database(DB_PATH);
  
  // 启用外键约束
  db.pragma('foreign_keys = ON');
  
  // 创建表
  db.exec(`
    CREATE TABLE IF NOT EXISTS wedding_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      time TEXT NOT NULL,
      description TEXT,
      completed INTEGER DEFAULT 0,
      "order" INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS shot_list_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      assignee TEXT NOT NULL,
      completed INTEGER DEFAULT 0,
      notes TEXT,
      "order" INTEGER DEFAULT 0,
      FOREIGN KEY (event_id) REFERENCES wedding_events(id)
    );

    CREATE TABLE IF NOT EXISTS delivery_packages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      status TEXT NOT NULL DEFAULT 'pending',
      download_url TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS photo_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      package_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      thumbnail_url TEXT NOT NULL,
      selected_by_client INTEGER DEFAULT 0,
      retouch_status TEXT NOT NULL DEFAULT 'original',
      notes TEXT,
      "order" INTEGER DEFAULT 0,
      FOREIGN KEY (package_id) REFERENCES delivery_packages(id)
    );

    CREATE TABLE IF NOT EXISTS version_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      package_id INTEGER NOT NULL,
      version TEXT NOT NULL,
      description TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      download_url TEXT,
      FOREIGN KEY (package_id) REFERENCES delivery_packages(id)
    );

    CREATE TABLE IF NOT EXISTS feedback (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      package_id INTEGER NOT NULL,
      rating INTEGER NOT NULL,
      comment TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      from_client INTEGER DEFAULT 1,
      FOREIGN KEY (package_id) REFERENCES delivery_packages(id)
    );

    CREATE TABLE IF NOT EXISTS team_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      avatar_url TEXT NOT NULL
    );
  `);
  
  // 检查是否已有数据，如果没有则插入示例数据
  const eventCount = db.prepare('SELECT COUNT(*) as count FROM wedding_events').get() as { count: number };
  
  if (eventCount.count === 0) {
    seedSampleData();
  }
  
  return db;
}

function seedSampleData() {
  // 插入团队成员
  const insertTeamMember = db.prepare(`
    INSERT INTO team_members (name, role, avatar_url)
    VALUES (?, ?, ?)
  `);
  
  insertTeamMember.run('张明', '主摄影师', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20male%20wedding%20photographer%20portrait&image_size=square');
  insertTeamMember.run('李华', '助理摄影师', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20female%20photography%20assistant%20portrait&image_size=square');
  insertTeamMember.run('王静', '后期修图师', 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=professional%20female%20photo%20editor%20portrait&image_size=square');
  
  // 插入婚礼事件
  const insertEvent = db.prepare(`
    INSERT INTO wedding_events (title, time, description, completed, "order")
    VALUES (?, ?, ?, ?, ?)
  `);
  
  insertEvent.run('新娘化妆', '06:00', '新娘化妆造型准备', 1, 1);
  insertEvent.run('新郎接亲', '08:00', '新郎到新娘家接亲', 1, 2);
  insertEvent.run('迎亲游戏', '08:30', '堵门游戏、找鞋等环节', 0, 3);
  insertEvent.run('出门', '09:00', '新娘出门、车队出发', 0, 4);
  insertEvent.run('酒店仪式', '11:00', '婚礼仪式', 0, 5);
  insertEvent.run('婚宴敬酒', '12:30', '婚宴敬酒环节', 0, 6);
  insertEvent.run('外景拍摄', '15:00', '外景婚纱照拍摄', 0, 7);
  insertEvent.run('晚宴', '18:00', '晚宴及互动环节', 0, 8);
  
  // 插入拍摄清单
  const insertShot = db.prepare(`
    INSERT INTO shot_list_items (event_id, title, description, assignee, completed, notes, "order")
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  
  // 新娘化妆环节
  insertShot.run(1, '化妆前素颜', '记录新娘化妆前的样子', '李华', 1, '', 1);
  insertShot.run(1, '化妆过程', '化妆师工作的细节', '李华', 1, '', 2);
  insertShot.run(1, '完成造型', '新娘化妆完成后的全身照', '张明', 1, '客户特别满意这个造型', 3);
  
  // 新郎接亲环节
  insertShot.run(2, '新郎车队到达', '车队抵达新娘家', '李华', 1, '', 1);
  insertShot.run(2, '新郎捧花', '新郎手持捧花的特写', '张明', 0, '', 2);
  insertShot.run(2, '伴郎团', '伴郎们的合照', '李华', 0, '', 3);
  
  // 迎亲游戏环节
  insertShot.run(3, '堵门互动', '新娘姐妹团堵门', '张明', 0, '', 1);
  insertShot.run(3, '找鞋环节', '新郎找婚鞋', '李华', 0, '', 2);
  insertShot.run(3, '求婚时刻', '新郎单膝跪地求婚', '张明', 0, '', 3);
  insertShot.run(3, '戴戒指', '互戴戒指的细节', '张明', 0, '', 4);
  
  // 出门环节
  insertShot.run(4, '拜别父母', '新娘拜别父母', '张明', 0, '', 1);
  insertShot.run(4, '出门瞬间', '新娘出门的那一刻', '李华', 0, '', 2);
  insertShot.run(4, '车队出发', '婚车车队全景', '张明', 0, '', 3);
  
  // 酒店仪式环节
  insertShot.run(5, '场地布置', '婚礼场地全景', '李华', 0, '', 1);
  insertShot.run(5, '新人入场', '新人步入会场', '张明', 0, '', 2);
  insertShot.run(5, '交换誓言', '新人宣读誓言', '张明', 0, '', 3);
  insertShot.run(5, '亲吻新娘', '经典亲吻时刻', '张明', 0, '', 4);
  insertShot.run(5, '抛捧花', '抛捧花环节', '李华', 0, '', 5);
  
  // 婚宴敬酒环节
  insertShot.run(6, '主桌敬酒', '新人向长辈敬酒', '张明', 0, '', 1);
  insertShot.run(6, '宾客互动', '宾客们的反应', '李华', 0, '', 2);
  insertShot.run(6, '切蛋糕', '切婚礼蛋糕', '张明', 0, '', 3);
  
  // 外景拍摄环节
  insertShot.run(7, '公园外景', '公园婚纱照', '张明', 0, '', 1);
  insertShot.run(7, '建筑背景', '建筑风格背景', '张明', 0, '', 2);
  insertShot.run(7, '夕阳剪影', '夕阳下的剪影', '张明', 0, '', 3);
  
  // 晚宴环节
  insertShot.run(8, '新人换装', '新人晚宴造型', '李华', 0, '', 1);
  insertShot.run(8, '游戏互动', '晚宴游戏环节', '李华', 0, '', 2);
  insertShot.run(8, '送客', '新人送客', '张明', 0, '', 3);
  
  // 插入交付包
  const insertPackage = db.prepare(`
    INSERT INTO delivery_packages (name, description, status, download_url, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  
  insertPackage.run('婚礼精修精选', '50张精选精修照片', 'completed', 'https://example.com/download/精修精选', '2024-05-01 10:00:00', '2024-05-15 16:30:00');
  insertPackage.run('婚礼原片全集', '所有原始照片（约2000张）', 'in_progress', null, '2024-05-01 10:00:00', '2024-05-10 14:20:00');
  insertPackage.run('婚礼视频剪辑', '婚礼精彩视频剪辑', 'reviewing', 'https://example.com/download/视频初版', '2024-05-01 10:00:00', '2024-05-12 09:15:00');
  insertPackage.run('相册设计稿', '婚礼相册设计稿', 'pending', null, '2024-05-01 10:00:00', '2024-05-01 10:00:00');
  
  // 插入照片项
  const insertPhoto = db.prepare(`
    INSERT INTO photo_items (package_id, title, thumbnail_url, selected_by_client, retouch_status, notes, "order")
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  
  // 精修精选包的照片
  for (let i = 1; i <= 20; i++) {
    const selected = i <= 15 ? 1 : 0;
    const retouchStatus = i <= 10 ? 'completed' : (i <= 15 ? 'in_progress' : 'original');
    insertPhoto.run(
      1,
      `精修照片 ${i}`,
      `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=beautiful%20wedding%20photo%20${i}%20romantic&image_size=square`,
      selected,
      retouchStatus,
      i === 5 ? '客户特别喜欢这张' : '',
      i
    );
  }
  
  // 插入版本记录
  const insertVersion = db.prepare(`
    INSERT INTO version_records (package_id, version, description, created_at, download_url)
    VALUES (?, ?, ?, ?, ?)
  `);
  
  insertVersion.run(1, 'v1.0', '初次交付精修50张', '2024-05-05 14:00:00', 'https://example.com/download/v1.0');
  insertVersion.run(1, 'v1.1', '根据客户反馈调整10张照片色调', '2024-05-10 10:30:00', 'https://example.com/download/v1.1');
  insertVersion.run(1, 'v1.2', '最终确认版本', '2024-05-15 16:30:00', 'https://example.com/download/v1.2');
  
  insertVersion.run(3, 'v1.0', '视频初剪版本（5分钟）', '2024-05-10 09:00:00', 'https://example.com/download/video_v1.0');
  insertVersion.run(3, 'v1.1', '调整背景音乐和转场效果', '2024-05-12 09:15:00', 'https://example.com/download/video_v1.1');
  
  // 插入反馈
  const insertFeedback = db.prepare(`
    INSERT INTO feedback (package_id, rating, comment, created_at, from_client)
    VALUES (?, ?, ?, ?, ?)
  `);
  
  insertFeedback.run(1, 5, '照片修得非常好，色调很喜欢！', '2024-05-08 15:30:00', 1);
  insertFeedback.run(1, 4, '有几张照片的亮度可以再调整一下', '2024-05-09 10:00:00', 1);
  insertFeedback.run(3, 4, '视频剪辑不错，但背景音乐可以换一下', '2024-05-11 14:20:00', 1);
}

// 婚礼事件相关操作
export function getWeddingEvents(): WeddingEvent[] {
  return db.prepare('SELECT * FROM wedding_events ORDER BY "order"').all() as WeddingEvent[];
}

export function getWeddingEventById(id: number): WeddingEvent | undefined {
  return db.prepare('SELECT * FROM wedding_events WHERE id = ?').get(id) as WeddingEvent | undefined;
}

export function updateEventCompletion(id: number, completed: boolean): void {
  db.prepare('UPDATE wedding_events SET completed = ? WHERE id = ?').run(completed ? 1 : 0, id);
}

// 拍摄清单相关操作
export function getShotListByEventId(eventId: number): ShotListItem[] {
  return db.prepare('SELECT * FROM shot_list_items WHERE event_id = ? ORDER BY "order"').all(eventId) as ShotListItem[];
}

export function getShotListItemById(id: number): ShotListItem | undefined {
  return db.prepare('SELECT * FROM shot_list_items WHERE id = ?').get(id) as ShotListItem | undefined;
}

export function updateShotCompletion(id: number, completed: boolean): void {
  db.prepare('UPDATE shot_list_items SET completed = ? WHERE id = ?').run(completed ? 1 : 0, id);
}

export function updateShotNotes(id: number, notes: string): void {
  db.prepare('UPDATE shot_list_items SET notes = ? WHERE id = ?').run(notes, id);
}

export function batchUpdateShots(ids: number[], updates: { completed?: boolean; assignee?: string }): void {
  const transaction = db.transaction(() => {
    for (const id of ids) {
      const fields: string[] = [];
      const values: (string | number)[] = [];
      
      if (updates.completed !== undefined) {
        fields.push('completed = ?');
        values.push(updates.completed ? 1 : 0);
      }
      
      if (updates.assignee !== undefined) {
        fields.push('assignee = ?');
        values.push(updates.assignee);
      }
      
      if (fields.length > 0) {
        values.push(id);
        db.prepare(`UPDATE shot_list_items SET ${fields.join(', ')} WHERE id = ?`).run(...values);
      }
    }
  });
  transaction();
}

// 交付包相关操作
export function getDeliveryPackages(): DeliveryPackage[] {
  return db.prepare('SELECT * FROM delivery_packages ORDER BY created_at').all() as DeliveryPackage[];
}

export function getDeliveryPackageById(id: number): DeliveryPackage | undefined {
  return db.prepare('SELECT * FROM delivery_packages WHERE id = ?').get(id) as DeliveryPackage | undefined;
}

export function updatePackageStatus(id: number, status: DeliveryPackage['status']): void {
  db.prepare('UPDATE delivery_packages SET status = ?, updated_at = datetime("now") WHERE id = ?').run(status, id);
}

// 照片项相关操作
export function getPhotosByPackageId(packageId: number): PhotoItem[] {
  return db.prepare('SELECT * FROM photo_items WHERE package_id = ? ORDER BY "order"').all(packageId) as PhotoItem[];
}

export function updatePhotoSelection(id: number, selected: boolean): void {
  db.prepare('UPDATE photo_items SET selected_by_client = ? WHERE id = ?').run(selected ? 1 : 0, id);
}

export function updatePhotoRetouchStatus(id: number, status: PhotoItem['retouchStatus']): void {
  db.prepare('UPDATE photo_items SET retouch_status = ? WHERE id = ?').run(status, id);
}

// 版本记录相关操作
export function getVersionsByPackageId(packageId: number): VersionRecord[] {
  return db.prepare('SELECT * FROM version_records WHERE package_id = ? ORDER BY created_at').all(packageId) as VersionRecord[];
}

// 反馈相关操作
export function getFeedbackByPackageId(packageId: number): Feedback[] {
  return db.prepare('SELECT * FROM feedback WHERE package_id = ? ORDER BY created_at').all(packageId) as Feedback[];
}

export function addFeedback(packageId: number, rating: number, comment: string, fromClient: boolean = true): void {
  db.prepare(`
    INSERT INTO feedback (package_id, rating, comment, from_client)
    VALUES (?, ?, ?, ?)
  `).run(packageId, rating, comment, fromClient ? 1 : 0);
}

// 团队成员相关操作
export function getTeamMembers(): TeamMember[] {
  return db.prepare('SELECT * FROM team_members').all() as TeamMember[];
}
