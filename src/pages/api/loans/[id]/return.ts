import type { APIRoute } from 'astro';
import { loanService } from '../../../../lib/services';
import type { ApiResponse, Loan } from '../../../../lib/types';

export const POST: APIRoute = async ({ params }) => {
  try {
    const { id } = params;
    
    if (!id) {
      const response: ApiResponse<null> = {
        success: false,
        error: '借阅记录ID不能为空'
      };

      return new Response(JSON.stringify(response), {
        status: 400,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    const loanId = parseInt(id);
    if (isNaN(loanId)) {
      const response: ApiResponse<null> = {
        success: false,
        error: '无效的借阅记录ID'
      };

      return new Response(JSON.stringify(response), {
        status: 400,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    const returnedLoan = await loanService.returnBook(loanId);

    const response: ApiResponse<Loan> = {
      success: true,
      data: returnedLoan,
      message: '图书归还成功'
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
