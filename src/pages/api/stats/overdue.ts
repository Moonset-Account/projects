import type { APIRoute } from 'astro';
import { loanService } from '../../../lib/services';
import type { ApiResponse, OverdueStats } from '../../../lib/types';

export const GET: APIRoute = async () => {
  try {
    const stats = await loanService.getOverdueStats();

    const response: ApiResponse<OverdueStats> = {
      success: true,
      data: stats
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
