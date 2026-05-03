import type { APIRoute } from 'astro';
import { statsService } from '../../../lib/services';
import type { ApiResponse, PopularBook } from '../../../lib/types';

export const GET: APIRoute = async () => {
  try {
    const books = await statsService.getPopularBooks();

    const response: ApiResponse<PopularBook[]> = {
      success: true,
      data: books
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
