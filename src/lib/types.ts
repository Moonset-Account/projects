// 图书类型
export interface Book {
  id: number;
  isbn: string;
  title: string;
  author: string | null;
  publisher: string | null;
  publish_date: string | null;
  tags: string | null;
  description: string | null;
  cover_url: string | null;
  status: 'available' | 'borrowed' | 'maintenance' | 'lost';
  created_at: string;
  updated_at: string;
}

// 借阅人类型
export interface Borrower {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  created_at: string;
}

// 借阅记录类型
export interface Loan {
  id: number;
  book_id: number;
  borrower_id: number;
  borrow_date: string;
  due_date: string;
  return_date: string | null;
  deposit_amount: number;
  status: 'active' | 'returned' | 'overdue' | 'lost';
  reminder_sent: number;
  created_at: string;
  updated_at: string;
  // 关联数据
  book?: Book;
  borrower?: Borrower;
}

// 志愿者类型
export interface Volunteer {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  skills: string | null;
  status: 'active' | 'inactive';
  created_at: string;
}

// 值班类型
export interface Shift {
  id: number;
  volunteer_id: number;
  shift_date: string;
  shift_time: string;
  notes: string | null;
  status: 'scheduled' | 'completed' | 'cancelled';
  created_at: string;
  // 关联数据
  volunteer?: Volunteer;
}

// 活动类型
export interface Event {
  id: number;
  title: string;
  description: string | null;
  event_date: string;
  event_time: string | null;
  location: string | null;
  max_participants: number;
  current_participants: number;
  status: 'upcoming' | 'ongoing' | 'completed' | 'cancelled';
  created_at: string;
}

// 活动报名类型
export interface EventRegistration {
  id: number;
  event_id: number;
  name: string;
  phone: string | null;
  email: string | null;
  registration_date: string;
  status: 'registered' | 'cancelled' | 'attended';
}

// API 响应类型
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

// 分页响应类型
export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

// 搜索筛选参数
export interface SearchParams {
  query?: string;
  status?: string;
  tags?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

// 逾期统计类型
export interface OverdueStats {
  totalOverdue: number;
  overdueByDays: {
    '1-7': number;
    '8-14': number;
    '15+': number;
  };
  topOverdueBooks: {
    bookId: number;
    title: string;
    author: string;
    overdueDays: number;
    borrowerName: string;
  }[];
}

// 热门书籍统计类型
export interface PopularBook {
  id: number;
  title: string;
  author: string;
  isbn: string;
  borrowCount: number;
  tags: string | null;
}
