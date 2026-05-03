import type { APIRoute } from 'astro';
import { eventService } from '../../lib/services';
import type { ApiResponse, Event, EventRegistration } from '../../lib/types';

export const GET: APIRoute = async () => {
  try {
    const events = await eventService.getUpcoming();

    const response: ApiResponse<Event[]> = {
      success: true,
      data: events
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
