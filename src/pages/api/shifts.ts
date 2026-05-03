import type { APIRoute } from 'astro';
import { shiftService } from '../../lib/services';
import type { ApiResponse, Shift } from '../../lib/types';

export const GET: APIRoute = async () => {
  try {
    const shifts = await shiftService.getUpcoming();

    const response: ApiResponse<Shift[]> = {
      success: true,
      data: shifts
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
