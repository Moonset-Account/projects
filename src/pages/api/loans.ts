import type { APIRoute } from 'astro';
import { loanService, bookService, borrowerService } from '../../lib/services';
import type { ApiResponse, Loan } from '../../lib/types';

export const GET: APIRoute = async ({ request }) => {
  try {
    const url = new URL(request.url);
    const query = url.searchParams.get('query') || undefined;
    const status = url.searchParams.get('status') || undefined;
    const startDate = url.searchParams.get('startDate') || undefined;
    const endDate = url.searchParams.get('endDate') || undefined;
    const page = parseInt(url.searchParams.get('page') || '1');
    const pageSize = parseInt(url.searchParams.get('pageSize') || '10');

    const result = await loanService.getAll({
      query,
      status,
      startDate,
      endDate,
      page,
      pageSize
    });

    const response: ApiResponse<{ loans: Loan[]; total: number; page: number; pageSize: number }> = {
      success: true,
      data: {
        loans: result.loans,
        total: result.total,
        page,
        pageSize
      }
    };

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: error instanceof Error ? error.message : '未知错误'
    };

    return new Response(JSON.stringify(response), {
      status: 500,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    
    if (!body.bookId || !body.borrowerName) {
      const response: ApiResponse<null> = {
        success: false,
        error: '图书ID 和借阅人姓名不能为空'
      };

      return new Response(JSON.stringify(response), {
        status: 400,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    // 检查图书是否存在且可借
    const book = await bookService.getById(body.bookId);
    if (!book) {
      const response: ApiResponse<null> = {
        success: false,
        error: '图书不存在'
      };

      return new Response(JSON.stringify(response), {
        status: 404,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    if (book.status !== 'available') {
      const response: ApiResponse<null> = {
        success: false,
        error: '图书当前不可借阅'
      };

      return new Response(JSON.stringify(response), {
        status: 400,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    // 获取或创建借阅人
    const borrower = await borrowerService.getOrCreate({
      name: body.borrowerName,
      phone: body.borrowerPhone || null,
      email: body.borrowerEmail || null,
      address: body.borrowerAddress || null
    });

    // 计算借阅日期和到期日期
    const today = new Date();
    const borrowDate = today.toISOString().split('T')[0];
    
    // 默认借阅30天
    const dueDays = parseInt(body.dueDays || '30');
    const dueDate = new Date(today.getTime() + dueDays * 24 * 60 * 60 * 1000)
      .toISOString().split('T')[0];

    // 创建借阅记录
    const newLoan = await loanService.create({
      book_id: body.bookId,
      borrower_id: borrower.id,
      borrow_date: borrowDate,
      due_date: dueDate,
      deposit_amount: parseFloat(body.depositAmount || '0'),
      status: 'active'
    });

    const response: ApiResponse<Loan> = {
      success: true,
      data: newLoan,
      message: '借阅登记成功'
    };

    return new Response(JSON.stringify(response), {
      status: 201,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  } catch (error) {
    const response: ApiResponse<null> = {
      success: false,
      error: error instanceof Error ? error.message : '未知错误'
    };

    return new Response(JSON.stringify(response), {
      status: 500,
      headers: {
        'Content-Type': 'application/json'
      }
    });
  }
};
