import type { APIRoute } from 'astro';
import { bookService } from '../../../lib/services';
import type { ApiResponse, Book } from '../../../lib/types';

export const GET: APIRoute = async ({ params }) => {
  try {
    const { isbn } = params;
    
    if (!isbn) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'ISBN 不能为空'
      };

      return new Response(JSON.stringify(response), {
        status: 400,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    const book = await bookService.getByIsbn(isbn);
    
    if (!book) {
      const response: ApiResponse<null> = {
        success: false,
        error: '未找到该图书'
      };

      return new Response(JSON.stringify(response), {
        status: 404,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    const response: ApiResponse<Book> = {
      success: true,
      data: book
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
