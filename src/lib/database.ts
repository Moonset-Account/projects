import initSqlJs, { type Database } from 'sql.js';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dataDir = join(__dirname, '../../data');
const dbPath = join(dataDir, 'library.db');

let db: Database | null = null;

async function initDatabase(): Promise<Database> {
  if (db) return db;

  const SQL = await initSqlJs();
  
  if (!existsSync(dataDir)) {
    mkdirSync(dataDir, { recursive: true });
  }

  if (existsSync(dbPath)) {
    const fileBuffer = readFileSync(dbPath);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
    createTables(db);
    insertSampleData(db);
    saveDatabase(db);
  }

  return db;
}

function createTables(db: Database): void {
  // 图书表
  db.run(`
    CREATE TABLE IF NOT EXISTS books (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      isbn TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      author TEXT,
      publisher TEXT,
      publish_date TEXT,
      tags TEXT,
      description TEXT,
      cover_url TEXT,
      status TEXT DEFAULT 'available',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 借阅人表
  db.run(`
    CREATE TABLE IF NOT EXISTS borrowers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT UNIQUE,
      email TEXT,
      address TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 借阅记录表
  db.run(`
    CREATE TABLE IF NOT EXISTS loans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      book_id INTEGER NOT NULL,
      borrower_id INTEGER NOT NULL,
      borrow_date TEXT NOT NULL,
      due_date TEXT NOT NULL,
      return_date TEXT,
      deposit_amount REAL DEFAULT 0,
      status TEXT DEFAULT 'active',
      reminder_sent INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (book_id) REFERENCES books(id),
      FOREIGN KEY (borrower_id) REFERENCES borrowers(id)
    )
  `);

  // 志愿者表
  db.run(`
    CREATE TABLE IF NOT EXISTS volunteers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT,
      email TEXT,
      skills TEXT,
      status TEXT DEFAULT 'active',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 值班表
  db.run(`
    CREATE TABLE IF NOT EXISTS shifts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      volunteer_id INTEGER NOT NULL,
      shift_date TEXT NOT NULL,
      shift_time TEXT NOT NULL,
      notes TEXT,
      status TEXT DEFAULT 'scheduled',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (volunteer_id) REFERENCES volunteers(id)
    )
  `);

  // 活动表
  db.run(`
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      event_date TEXT NOT NULL,
      event_time TEXT,
      location TEXT,
      max_participants INTEGER DEFAULT 50,
      current_participants INTEGER DEFAULT 0,
      status TEXT DEFAULT 'upcoming',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 活动报名表
  db.run(`
    CREATE TABLE IF NOT EXISTS event_registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      phone TEXT,
      email TEXT,
      registration_date TEXT DEFAULT CURRENT_TIMESTAMP,
      status TEXT DEFAULT 'registered',
      FOREIGN KEY (event_id) REFERENCES events(id)
    )
  `);

  // 创建索引
  db.run('CREATE INDEX IF NOT EXISTS idx_books_isbn ON books(isbn)');
  db.run('CREATE INDEX IF NOT EXISTS idx_books_status ON books(status)');
  db.run('CREATE INDEX IF NOT EXISTS idx_loans_book_id ON loans(book_id)');
  db.run('CREATE INDEX IF NOT EXISTS idx_loans_borrower_id ON loans(borrower_id)');
  db.run('CREATE INDEX IF NOT EXISTS idx_loans_due_date ON loans(due_date)');
  db.run('CREATE INDEX IF NOT EXISTS idx_loans_status ON loans(status)');
  db.run('CREATE INDEX IF NOT EXISTS idx_shifts_date ON shifts(shift_date)');
  db.run('CREATE INDEX IF NOT EXISTS idx_events_date ON events(event_date)');
}

function insertSampleData(db: Database): void {
  // 插入示例图书
  const books = [
    { isbn: '9787111213826', title: 'JavaScript高级程序设计', author: 'Nicholas C. Zakas', publisher: '机械工业出版社', publish_date: '2012-03-01', tags: '编程,JavaScript,前端', description: 'JavaScript经典入门书籍' },
    { isbn: '9787121155390', title: 'React实战', author: 'Mark Tielens Thomas', publisher: '电子工业出版社', publish_date: '2017-06-01', tags: '编程,React,前端', description: 'React框架实战指南' },
    { isbn: '9787115428028', title: 'TypeScript入门与实战', author: '钟胜平', publisher: '人民邮电出版社', publish_date: '2018-08-01', tags: '编程,TypeScript,前端', description: 'TypeScript语言入门书籍' },
    { isbn: '9787544270878', title: '解忧杂货店', author: '东野圭吾', publisher: '南海出版公司', publish_date: '2014-05-01', tags: '小说,推理,日本', description: '东野圭吾的温暖治愈小说' },
    { isbn: '9787544247245', title: '百年孤独', author: '加西亚·马尔克斯', publisher: '南海出版公司', publish_date: '2011-06-01', tags: '小说,魔幻现实主义,经典', description: '诺贝尔文学奖获奖作品' },
    { isbn: '9787020002207', title: '红楼梦', author: '曹雪芹', publisher: '人民文学出版社', publish_date: '2008-07-01', tags: '古典文学,四大名著,中国', description: '中国古典文学四大名著之一' },
  ];

  for (const book of books) {
    db.run(
      'INSERT INTO books (isbn, title, author, publisher, publish_date, tags, description, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [book.isbn, book.title, book.author, book.publisher, book.publish_date, book.tags, book.description, 'available']
    );
  }

  // 插入示例借阅人
  const borrowers = [
    { name: '张三', phone: '13800138001', email: 'zhangsan@example.com', address: '北京市朝阳区' },
    { name: '李四', phone: '13800138002', email: 'lisi@example.com', address: '北京市海淀区' },
    { name: '王五', phone: '13800138003', email: 'wangwu@example.com', address: '北京市西城区' },
  ];

  for (const borrower of borrowers) {
    db.run(
      'INSERT INTO borrowers (name, phone, email, address) VALUES (?, ?, ?, ?)',
      [borrower.name, borrower.phone, borrower.email, borrower.address]
    );
  }

  // 插入示例借阅记录（包括逾期的）
  const today = new Date();
  const loans = [
    { book_id: 1, borrower_id: 1, borrow_date: new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], due_date: new Date(today.getTime() - 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], deposit_amount: 50, status: 'overdue' },
    { book_id: 2, borrower_id: 2, borrow_date: new Date(today.getTime() - 20 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], due_date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], deposit_amount: 30, status: 'overdue' },
    { book_id: 3, borrower_id: 3, borrow_date: new Date(today.getTime() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], due_date: new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], deposit_amount: 40, status: 'active' },
    { book_id: 4, borrower_id: 1, borrow_date: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], due_date: new Date(today.getTime() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], deposit_amount: 20, status: 'active' },
  ];

  for (const loan of loans) {
    db.run(
      'INSERT INTO loans (book_id, borrower_id, borrow_date, due_date, deposit_amount, status) VALUES (?, ?, ?, ?, ?, ?)',
      [loan.book_id, loan.borrower_id, loan.borrow_date, loan.due_date, loan.deposit_amount, loan.status]
    );
  }

  // 更新被借阅图书的状态
  db.run("UPDATE books SET status = 'borrowed' WHERE id IN (1, 2, 3, 4)");

  // 插入示例志愿者
  const volunteers = [
    { name: '赵六', phone: '13800138004', email: 'zhaoliu@example.com', skills: '图书整理,读者咨询', status: 'active' },
    { name: '孙七', phone: '13800138005', email: 'sunqi@example.com', skills: '活动组织,技术支持', status: 'active' },
    { name: '周八', phone: '13800138006', email: 'zhouba@example.com', skills: '儿童阅读指导,故事分享', status: 'active' },
  ];

  for (const volunteer of volunteers) {
    db.run(
      'INSERT INTO volunteers (name, phone, email, skills, status) VALUES (?, ?, ?, ?, ?)',
      [volunteer.name, volunteer.phone, volunteer.email, volunteer.skills, volunteer.status]
    );
  }

  // 插入示例值班表
  const shifts = [
    { volunteer_id: 1, shift_date: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], shift_time: '09:00-12:00', notes: '周一上午值班' },
    { volunteer_id: 2, shift_date: new Date(today.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], shift_time: '14:00-17:00', notes: '周一下午值班' },
    { volunteer_id: 3, shift_date: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], shift_time: '09:00-12:00', notes: '周二上午值班' },
    { volunteer_id: 1, shift_date: new Date(today.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], shift_time: '09:00-17:00', notes: '周三全天值班' },
    { volunteer_id: 2, shift_date: new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], shift_time: '09:00-12:00', notes: '周五上午值班' },
  ];

  for (const shift of shifts) {
    db.run(
      'INSERT INTO shifts (volunteer_id, shift_date, shift_time, notes) VALUES (?, ?, ?, ?)',
      [shift.volunteer_id, shift.shift_date, shift.shift_time, shift.notes]
    );
  }

  // 插入示例活动
  const events = [
    { title: '周末亲子阅读会', description: '欢迎家长带小朋友参加周末亲子阅读活动，我们准备了丰富的儿童绘本和互动游戏。', event_date: new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], event_time: '10:00-12:00', location: '社区书屋儿童区', max_participants: 30, current_participants: 15, status: 'upcoming' },
    { title: '老年人智能手机培训', description: '为社区老年人提供智能手机使用培训，包括微信、视频通话、健康码等实用功能。', event_date: new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], event_time: '14:00-16:00', location: '社区书屋多功能厅', max_participants: 20, current_participants: 8, status: 'upcoming' },
    { title: '经典文学分享会', description: '一起探讨《百年孤独》中的魔幻现实主义，分享阅读心得和感悟。', event_date: new Date(today.getTime() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], event_time: '19:00-21:00', location: '社区书屋阅读区', max_participants: 15, current_participants: 10, status: 'upcoming' },
  ];

  for (const event of events) {
    db.run(
      'INSERT INTO events (title, description, event_date, event_time, location, max_participants, current_participants, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [event.title, event.description, event.event_date, event.event_time, event.location, event.max_participants, event.current_participants, event.status]
    );
  }
}

function saveDatabase(db: Database): void {
  const data = db.export();
  const buffer = Buffer.from(data);
  writeFileSync(dbPath, buffer);
}

export { initDatabase, saveDatabase };
export type { Database };
