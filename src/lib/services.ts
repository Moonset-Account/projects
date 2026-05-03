import { initDatabase, saveDatabase } from './database';
import type { Book, Borrower, Loan, Volunteer, Shift, Event, EventRegistration, SearchParams, OverdueStats, PopularBook } from './types';

// 图书服务
export const bookService = {
  // 获取所有图书（支持搜索和筛选）
  async getAll(params?: SearchParams): Promise<{ books: Book[]; total: number }> {
    const db = await initDatabase();
    let query = 'SELECT * FROM books WHERE 1=1';
    const countQuery = 'SELECT COUNT(*) as total FROM books WHERE 1=1';
    const conditions: string[] = [];
    const values: (string | number)[] = [];

    if (params?.query) {
      conditions.push('(title LIKE ? OR author LIKE ? OR isbn LIKE ? OR tags LIKE ?)');
      const searchPattern = `%${params.query}%`;
      values.push(searchPattern, searchPattern, searchPattern, searchPattern);
    }

    if (params?.status) {
      conditions.push('status = ?');
      values.push(params.status);
    }

    if (params?.tags) {
      conditions.push('tags LIKE ?');
      values.push(`%${params.tags}%`);
    }

    const whereClause = conditions.length > 0 ? ' AND ' + conditions.join(' AND ') : '';
    query += whereClause;
    const finalCountQuery = countQuery + whereClause;

    // 排序
    const sortBy = params?.sortBy || 'created_at';
    const sortOrder = params?.sortOrder || 'desc';
    query += ` ORDER BY ${sortBy} ${sortOrder}`;

    // 分页
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 10;
    const offset = (page - 1) * pageSize;
    query += ` LIMIT ${pageSize} OFFSET ${offset}`;

    const books = db.exec(query, values)[0]?.values.map((row) => ({
      id: row[0] as number,
      isbn: row[1] as string,
      title: row[2] as string,
      author: row[3] as string | null,
      publisher: row[4] as string | null,
      publish_date: row[5] as string | null,
      tags: row[6] as string | null,
      description: row[7] as string | null,
      cover_url: row[8] as string | null,
      status: row[9] as Book['status'],
      created_at: row[10] as string,
      updated_at: row[11] as string,
    })) || [];

    const countResult = db.exec(finalCountQuery, values);
    const total = countResult[0]?.values[0]?.[0] as number || 0;

    return { books, total };
  },

  // 根据 ISBN 查找图书
  async getByIsbn(isbn: string): Promise<Book | null> {
    const db = await initDatabase();
    const result = db.exec('SELECT * FROM books WHERE isbn = ?', [isbn]);
    
    if (!result[0]?.values.length) return null;
    
    const row = result[0].values[0];
    return {
      id: row[0] as number,
      isbn: row[1] as string,
      title: row[2] as string,
      author: row[3] as string | null,
      publisher: row[4] as string | null,
      publish_date: row[5] as string | null,
      tags: row[6] as string | null,
      description: row[7] as string | null,
      cover_url: row[8] as string | null,
      status: row[9] as Book['status'],
      created_at: row[10] as string,
      updated_at: row[11] as string,
    };
  },

  // 根据 ID 查找图书
  async getById(id: number): Promise<Book | null> {
    const db = await initDatabase();
    const result = db.exec('SELECT * FROM books WHERE id = ?', [id]);
    
    if (!result[0]?.values.length) return null;
    
    const row = result[0].values[0];
    return {
      id: row[0] as number,
      isbn: row[1] as string,
      title: row[2] as string,
      author: row[3] as string | null,
      publisher: row[4] as string | null,
      publish_date: row[5] as string | null,
      tags: row[6] as string | null,
      description: row[7] as string | null,
      cover_url: row[8] as string | null,
      status: row[9] as Book['status'],
      created_at: row[10] as string,
      updated_at: row[11] as string,
    };
  },

  // 添加新图书
  async create(book: Omit<Book, 'id' | 'created_at' | 'updated_at'>): Promise<Book> {
    const db = await initDatabase();
    
    db.run(
      'INSERT INTO books (isbn, title, author, publisher, publish_date, tags, description, cover_url, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [book.isbn, book.title, book.author, book.publisher, book.publish_date, book.tags, book.description, book.cover_url, book.status]
    );
    
    saveDatabase(db);
    
    const result = db.exec('SELECT last_insert_rowid() as id');
    const id = result[0]?.values[0]?.[0] as number;
    
    const newBook = await this.getById(id);
    if (!newBook) throw new Error('Failed to create book');
    
    return newBook;
  },

  // 更新图书信息
  async update(id: number, updates: Partial<Book>): Promise<Book> {
    const db = await initDatabase();
    
    const fields: string[] = [];
    const values: (string | number | null)[] = [];
    
    if (updates.title !== undefined) { fields.push('title = ?'); values.push(updates.title); }
    if (updates.author !== undefined) { fields.push('author = ?'); values.push(updates.author); }
    if (updates.publisher !== undefined) { fields.push('publisher = ?'); values.push(updates.publisher); }
    if (updates.publish_date !== undefined) { fields.push('publish_date = ?'); values.push(updates.publish_date); }
    if (updates.tags !== undefined) { fields.push('tags = ?'); values.push(updates.tags); }
    if (updates.description !== undefined) { fields.push('description = ?'); values.push(updates.description); }
    if (updates.cover_url !== undefined) { fields.push('cover_url = ?'); values.push(updates.cover_url); }
    if (updates.status !== undefined) { fields.push('status = ?'); values.push(updates.status); }
    
    fields.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);
    
    db.run(`UPDATE books SET ${fields.join(', ')} WHERE id = ?`, values);
    saveDatabase(db);
    
    const updatedBook = await this.getById(id);
    if (!updatedBook) throw new Error('Failed to update book');
    
    return updatedBook;
  },

  // 获取所有标签
  async getAllTags(): Promise<string[]> {
    const db = await initDatabase();
    const result = db.exec('SELECT tags FROM books WHERE tags IS NOT NULL AND tags != ""');
    
    const allTags = new Set<string>();
    result[0]?.values.forEach((row) => {
      const tags = (row[0] as string).split(',');
      tags.forEach(tag => allTags.add(tag.trim()));
    });
    
    return Array.from(allTags).sort();
  }
};

// 借阅人服务
export const borrowerService = {
  async getAll(params?: SearchParams): Promise<{ borrowers: Borrower[]; total: number }> {
    const db = await initDatabase();
    let query = 'SELECT * FROM borrowers WHERE 1=1';
    const countQuery = 'SELECT COUNT(*) as total FROM borrowers WHERE 1=1';
    const conditions: string[] = [];
    const values: string[] = [];

    if (params?.query) {
      conditions.push('(name LIKE ? OR phone LIKE ? OR email LIKE ?)');
      const searchPattern = `%${params.query}%`;
      values.push(searchPattern, searchPattern, searchPattern);
    }

    const whereClause = conditions.length > 0 ? ' AND ' + conditions.join(' AND ') : '';
    query += whereClause + ' ORDER BY created_at DESC';
    const finalCountQuery = countQuery + whereClause;

    const borrowers = db.exec(query, values)[0]?.values.map((row) => ({
      id: row[0] as number,
      name: row[1] as string,
      phone: row[2] as string | null,
      email: row[3] as string | null,
      address: row[4] as string | null,
      created_at: row[5] as string,
    })) || [];

    const countResult = db.exec(finalCountQuery, values);
    const total = countResult[0]?.values[0]?.[0] as number || 0;

    return { borrowers, total };
  },

  async getById(id: number): Promise<Borrower | null> {
    const db = await initDatabase();
    const result = db.exec('SELECT * FROM borrowers WHERE id = ?', [id]);
    
    if (!result[0]?.values.length) return null;
    
    const row = result[0].values[0];
    return {
      id: row[0] as number,
      name: row[1] as string,
      phone: row[2] as string | null,
      email: row[3] as string | null,
      address: row[4] as string | null,
      created_at: row[5] as string,
    };
  },

  async getOrCreate(borrower: Omit<Borrower, 'id' | 'created_at'>): Promise<Borrower> {
    const db = await initDatabase();
    
    // 先尝试通过手机号查找
    if (borrower.phone) {
      const existing = db.exec('SELECT * FROM borrowers WHERE phone = ?', [borrower.phone]);
      if (existing[0]?.values.length) {
        const row = existing[0].values[0];
        return {
          id: row[0] as number,
          name: row[1] as string,
          phone: row[2] as string | null,
          email: row[3] as string | null,
          address: row[4] as string | null,
          created_at: row[5] as string,
        };
      }
    }
    
    // 创建新借阅人
    db.run(
      'INSERT INTO borrowers (name, phone, email, address) VALUES (?, ?, ?, ?)',
      [borrower.name, borrower.phone, borrower.email, borrower.address]
    );
    
    saveDatabase(db);
    
    const result = db.exec('SELECT last_insert_rowid() as id');
    const id = result[0]?.values[0]?.[0] as number;
    
    const newBorrower = await this.getById(id);
    if (!newBorrower) throw new Error('Failed to create borrower');
    
    return newBorrower;
  }
};

// 借阅记录服务
export const loanService = {
  async getAll(params?: SearchParams): Promise<{ loans: Loan[]; total: number }> {
    const db = await initDatabase();
    
    let query = `
      SELECT l.*, b.title as book_title, b.author as book_author, b.isbn as book_isbn,
             br.name as borrower_name, br.phone as borrower_phone
      FROM loans l
      LEFT JOIN books b ON l.book_id = b.id
      LEFT JOIN borrowers br ON l.borrower_id = br.id
      WHERE 1=1
    `;
    
    const countQuery = 'SELECT COUNT(*) as total FROM loans WHERE 1=1';
    const conditions: string[] = [];
    const values: (string | number)[] = [];

    if (params?.status) {
      conditions.push('l.status = ?');
      values.push(params.status);
    }

    if (params?.query) {
      conditions.push('(b.title LIKE ? OR br.name LIKE ? OR br.phone LIKE ?)');
      const searchPattern = `%${params.query}%`;
      values.push(searchPattern, searchPattern, searchPattern);
    }

    if (params?.startDate) {
      conditions.push('l.due_date >= ?');
      values.push(params.startDate);
    }

    if (params?.endDate) {
      conditions.push('l.due_date <= ?');
      values.push(params.endDate);
    }

    const whereClause = conditions.length > 0 ? ' AND ' + conditions.join(' AND ') : '';
    query += whereClause + ' ORDER BY l.due_date ASC';
    const finalCountQuery = countQuery + whereClause;

    const loans = db.exec(query, values)[0]?.values.map((row) => ({
      id: row[0] as number,
      book_id: row[1] as number,
      borrower_id: row[2] as number,
      borrow_date: row[3] as string,
      due_date: row[4] as string,
      return_date: row[5] as string | null,
      deposit_amount: row[6] as number,
      status: row[7] as Loan['status'],
      reminder_sent: row[8] as number,
      created_at: row[9] as string,
      updated_at: row[10] as string,
      book: {
        id: row[1] as number,
        title: row[11] as string,
        author: row[12] as string | null,
        isbn: row[13] as string,
      } as Book,
      borrower: {
        id: row[2] as number,
        name: row[14] as string,
        phone: row[15] as string | null,
      } as Borrower,
    })) || [];

    const countResult = db.exec(finalCountQuery, values);
    const total = countResult[0]?.values[0]?.[0] as number || 0;

    return { loans, total };
  },

  // 创建借阅记录
  async create(loan: Omit<Loan, 'id' | 'return_date' | 'reminder_sent' | 'created_at' | 'updated_at'>): Promise<Loan> {
    const db = await initDatabase();
    
    // 开始借阅流程
    db.run('BEGIN TRANSACTION');
    
    try {
      // 检查图书是否可借
      const bookCheck = db.exec('SELECT status FROM books WHERE id = ?', [loan.book_id]);
      if (!bookCheck[0]?.values.length) {
        throw new Error('图书不存在');
      }
      
      const bookStatus = bookCheck[0].values[0][0] as string;
      if (bookStatus !== 'available') {
        throw new Error('图书当前不可借阅');
      }
      
      // 创建借阅记录
      db.run(
        'INSERT INTO loans (book_id, borrower_id, borrow_date, due_date, deposit_amount, status) VALUES (?, ?, ?, ?, ?, ?)',
        [loan.book_id, loan.borrower_id, loan.borrow_date, loan.due_date, loan.deposit_amount, loan.status]
      );
      
      // 更新图书状态
      db.run("UPDATE books SET status = 'borrowed', updated_at = CURRENT_TIMESTAMP WHERE id = ?", [loan.book_id]);
      
      db.run('COMMIT');
      saveDatabase(db);
      
      const result = db.exec('SELECT last_insert_rowid() as id');
      const id = result[0]?.values[0]?.[0] as number;
      
      // 获取完整的借阅记录
      const loanResult = db.exec(`
        SELECT l.*, b.title as book_title, b.author as book_author, b.isbn as book_isbn,
               br.name as borrower_name, br.phone as borrower_phone
        FROM loans l
        LEFT JOIN books b ON l.book_id = b.id
        LEFT JOIN borrowers br ON l.borrower_id = br.id
        WHERE l.id = ?
      `, [id]);
      
      if (!loanResult[0]?.values.length) throw new Error('Failed to create loan');
      
      const row = loanResult[0].values[0];
      return {
        id: row[0] as number,
        book_id: row[1] as number,
        borrower_id: row[2] as number,
        borrow_date: row[3] as string,
        due_date: row[4] as string,
        return_date: row[5] as string | null,
        deposit_amount: row[6] as number,
        status: row[7] as Loan['status'],
        reminder_sent: row[8] as number,
        created_at: row[9] as string,
        updated_at: row[10] as string,
        book: {
          id: row[1] as number,
          title: row[11] as string,
          author: row[12] as string | null,
          isbn: row[13] as string,
        } as Book,
        borrower: {
          id: row[2] as number,
          name: row[14] as string,
          phone: row[15] as string | null,
        } as Borrower,
      };
    } catch (error) {
      db.run('ROLLBACK');
      throw error;
    }
  },

  // 归还图书
  async returnBook(loanId: number): Promise<Loan> {
    const db = await initDatabase();
    const today = new Date().toISOString().split('T')[0];
    
    db.run('BEGIN TRANSACTION');
    
    try {
      // 获取借阅记录
      const loanResult = db.exec('SELECT book_id FROM loans WHERE id = ?', [loanId]);
      if (!loanResult[0]?.values.length) {
        throw new Error('借阅记录不存在');
      }
      
      const bookId = loanResult[0].values[0][0] as number;
      
      // 更新借阅记录
      db.run(
        "UPDATE loans SET status = 'returned', return_date = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        [today, loanId]
      );
      
      // 更新图书状态
      db.run("UPDATE books SET status = 'available', updated_at = CURRENT_TIMESTAMP WHERE id = ?", [bookId]);
      
      db.run('COMMIT');
      saveDatabase(db);
      
      // 获取更新后的借阅记录
      const updatedLoanResult = db.exec(`
        SELECT l.*, b.title as book_title, b.author as book_author, b.isbn as book_isbn,
               br.name as borrower_name, br.phone as borrower_phone
        FROM loans l
        LEFT JOIN books b ON l.book_id = b.id
        LEFT JOIN borrowers br ON l.borrower_id = br.id
        WHERE l.id = ?
      `, [loanId]);
      
      if (!updatedLoanResult[0]?.values.length) throw new Error('Failed to return book');
      
      const row = updatedLoanResult[0].values[0];
      return {
        id: row[0] as number,
        book_id: row[1] as number,
        borrower_id: row[2] as number,
        borrow_date: row[3] as string,
        due_date: row[4] as string,
        return_date: row[5] as string | null,
        deposit_amount: row[6] as number,
        status: row[7] as Loan['status'],
        reminder_sent: row[8] as number,
        created_at: row[9] as string,
        updated_at: row[10] as string,
        book: {
          id: row[1] as number,
          title: row[11] as string,
          author: row[12] as string | null,
          isbn: row[13] as string,
        } as Book,
        borrower: {
          id: row[2] as number,
          name: row[14] as string,
          phone: row[15] as string | null,
        } as Borrower,
      };
    } catch (error) {
      db.run('ROLLBACK');
      throw error;
    }
  },

  // 获取逾期统计
  async getOverdueStats(): Promise<OverdueStats> {
    const db = await initDatabase();
    const today = new Date().toISOString().split('T')[0];
    
    // 按逾期天数分组统计
    const overdueByDaysResult = db.exec(`
      SELECT 
        CASE 
          WHEN julianday(?) - julianday(due_date) BETWEEN 1 AND 7 THEN '1-7'
          WHEN julianday(?) - julianday(due_date) BETWEEN 8 AND 14 THEN '8-14'
          WHEN julianday(?) - julianday(due_date) > 14 THEN '15+'
          ELSE 'other'
        END as period,
        COUNT(*) as count
      FROM loans 
      WHERE status = 'overdue' OR (status = 'active' AND due_date < ?)
      GROUP BY period
    `, [today, today, today, today]);
    
    const overdueByDays: OverdueStats['overdueByDays'] = {
      '1-7': 0,
      '8-14': 0,
      '15+': 0
    };
    
    overdueByDaysResult[0]?.values.forEach((row) => {
      const period = row[0] as string;
      const count = row[1] as number;
      if (period in overdueByDays) {
        overdueByDays[period as keyof typeof overdueByDays] = count;
      }
    });
    
    // 总逾期数量
    const totalOverdue = overdueByDays['1-7'] + overdueByDays['8-14'] + overdueByDays['15+'];
    
    // 逾期排行（逾期天数最多的图书）
    const topOverdueBooksResult = db.exec(`
      SELECT 
        b.id as book_id,
        b.title,
        b.author,
        julianday(?) - julianday(l.due_date) as overdue_days,
        br.name as borrower_name
      FROM loans l
      JOIN books b ON l.book_id = b.id
      JOIN borrowers br ON l.borrower_id = br.id
      WHERE l.status = 'overdue' OR (l.status = 'active' AND l.due_date < ?)
      ORDER BY overdue_days DESC
      LIMIT 10
    `, [today, today]);
    
    const topOverdueBooks = topOverdueBooksResult[0]?.values.map((row) => ({
      bookId: row[0] as number,
      title: row[1] as string,
      author: row[2] as string | null || '',
      overdueDays: row[3] as number,
      borrowerName: row[4] as string,
    })) || [];
    
    return {
      totalOverdue,
      overdueByDays,
      topOverdueBooks
    };
  }
};

// 志愿者服务
export const volunteerService = {
  async getAll(): Promise<Volunteer[]> {
    const db = await initDatabase();
    const result = db.exec('SELECT * FROM volunteers ORDER BY name');
    
    return result[0]?.values.map((row) => ({
      id: row[0] as number,
      name: row[1] as string,
      phone: row[2] as string | null,
      email: row[3] as string | null,
      skills: row[4] as string | null,
      status: row[5] as Volunteer['status'],
      created_at: row[6] as string,
    })) || [];
  }
};

// 值班服务
export const shiftService = {
  async getUpcoming(): Promise<Shift[]> {
    const db = await initDatabase();
    const today = new Date().toISOString().split('T')[0];
    
    const result = db.exec(`
      SELECT s.*, v.name as volunteer_name, v.phone as volunteer_phone
      FROM shifts s
      JOIN volunteers v ON s.volunteer_id = v.id
      WHERE s.shift_date >= ? AND s.status = 'scheduled'
      ORDER BY s.shift_date ASC, s.shift_time ASC
      LIMIT 14
    `, [today]);
    
    return result[0]?.values.map((row) => ({
      id: row[0] as number,
      volunteer_id: row[1] as number,
      shift_date: row[2] as string,
      shift_time: row[3] as string,
      notes: row[4] as string | null,
      status: row[5] as Shift['status'],
      created_at: row[6] as string,
      volunteer: {
        id: row[1] as number,
        name: row[7] as string,
        phone: row[8] as string | null,
      } as Volunteer,
    })) || [];
  }
};

// 活动服务
export const eventService = {
  async getUpcoming(): Promise<Event[]> {
    const db = await initDatabase();
    const today = new Date().toISOString().split('T')[0];
    
    const result = db.exec(`
      SELECT * FROM events 
      WHERE event_date >= ? AND status = 'upcoming'
      ORDER BY event_date ASC
      LIMIT 10
    `, [today]);
    
    return result[0]?.values.map((row) => ({
      id: row[0] as number,
      title: row[1] as string,
      description: row[2] as string | null,
      event_date: row[3] as string,
      event_time: row[4] as string | null,
      location: row[5] as string | null,
      max_participants: row[6] as number,
      current_participants: row[7] as number,
      status: row[8] as Event['status'],
      created_at: row[9] as string,
    })) || [];
  },

  async register(eventId: number, registration: Omit<EventRegistration, 'id' | 'event_id' | 'registration_date' | 'status'>): Promise<EventRegistration> {
    const db = await initDatabase();
    
    db.run('BEGIN TRANSACTION');
    
    try {
      // 检查活动是否还有名额
      const eventResult = db.exec(
        'SELECT max_participants, current_participants FROM events WHERE id = ? AND status = ?',
        [eventId, 'upcoming']
      );
      
      if (!eventResult[0]?.values.length) {
        throw new Error('活动不存在或已结束');
      }
      
      const [maxParticipants, currentParticipants] = eventResult[0].values[0] as [number, number];
      
      if (currentParticipants >= maxParticipants) {
        throw new Error('活动名额已满');
      }
      
      // 创建报名记录
      db.run(
        'INSERT INTO event_registrations (event_id, name, phone, email, status) VALUES (?, ?, ?, ?, ?)',
        [eventId, registration.name, registration.phone, registration.email, 'registered']
      );
      
      // 更新活动参与人数
      db.run(
        'UPDATE events SET current_participants = current_participants + 1 WHERE id = ?',
        [eventId]
      );
      
      db.run('COMMIT');
      saveDatabase(db);
      
      const result = db.exec('SELECT last_insert_rowid() as id');
      const id = result[0]?.values[0]?.[0] as number;
      
      const regResult = db.exec('SELECT * FROM event_registrations WHERE id = ?', [id]);
      if (!regResult[0]?.values.length) throw new Error('Failed to register for event');
      
      const row = regResult[0].values[0];
      return {
        id: row[0] as number,
        event_id: row[1] as number,
        name: row[2] as string,
        phone: row[3] as string | null,
        email: row[4] as string | null,
        registration_date: row[5] as string,
        status: row[6] as EventRegistration['status'],
      };
    } catch (error) {
      db.run('ROLLBACK');
      throw error;
    }
  }
};

// 热门书籍统计
export const statsService = {
  async getPopularBooks(): Promise<PopularBook[]> {
    const db = await initDatabase();
    
    const result = db.exec(`
      SELECT 
        b.id,
        b.title,
        b.author,
        b.isbn,
        b.tags,
        COUNT(l.id) as borrow_count
      FROM books b
      LEFT JOIN loans l ON b.id = l.book_id
      GROUP BY b.id, b.title, b.author, b.isbn, b.tags
      ORDER BY borrow_count DESC
      LIMIT 10
    `);
    
    return result[0]?.values.map((row) => ({
      id: row[0] as number,
      title: row[1] as string,
      author: row[2] as string | null || '',
      isbn: row[3] as string,
      tags: row[4] as string | null,
      borrowCount: row[5] as number,
    })) || [];
  }
};
