import type { APIRoute } from 'astro';
import { bookService } from '../../lib/services';
import type { ApiResponse, Book } from '../../lib/types';

export const GET: APIRoute = async ({ request }) => {
  try {
    const url = new URL(request.url);
    const query = url.searchParams.get('query') || undefined;
    const status = url.searchParams.get('status') || undefined;
    const tags = url.searchParams.get('tags') || undefined;
    const page = parseInt(url.searchParams.get('page') || '1');
    const pageSize = parseInt(url.searchParams.get('pageSize') || '10');
    const sortBy = url.searchParams.get('sortBy') || 'created_at';
    const sortOrder = (url.searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc';

    const result = await bookService.getAll({
      query,
      status,
      tags,
      page,
      pageSize,
      sortBy,
      sortOrder
    });

    const response: ApiResponse<{ books: Book[]; total: number; page: number; pageSize: number }> = {
      success: true,
      data: {
        books: result.books,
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
    
    if (!body.isbn || !body.title) {
      const response: ApiResponse<null> = {
        success: false,
        error: 'ISBN 和书名不能为空'
      };

      return new Response(JSON.stringify(response), {
        status: 400,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    // 检查 ISBN 是否已存在
    const existingBook = await bookService.getByIsbn(body.isbn);
    if (existingBook) {
      const response: ApiResponse<null> = {
        success: false,
        error: '该 ISBN 已存在'
      };

      return new Response(JSON.stringify(response), {
        status: 400,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    const newBook = await bookService.create({
      isbn: body.isbn,
      title: body.title,
      author: body.author || null,
      publisher: body.publisher || null,
      publish_date: body.publish_date || null,
      tags: body.tags || null,
      description: body.description || null,
      cover_url: body.cover_url || null,
      status: 'available'
    });

    const response: ApiResponse<Book> = {
      success: true,
      data: newBook,
      message: '图书添加成功'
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
