import type { APIRoute } from 'astro';
import { eventService } from '../../../../lib/services';
import type { ApiResponse, EventRegistration } from '../../../../lib/types';

export const POST: APIRoute = async ({ params, request }) => {
  try {
    const { id } = params;
    const body = await request.json();
    
    if (!id) {
      const response: ApiResponse<null> = {
        success: false,
        error: '活动ID不能为空'
      };

      return new Response(JSON.stringify(response), {
        status: 400,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    if (!body.name) {
      const response: ApiResponse<null> = {
        success: false,
        error: '姓名不能为空'
      };

      return new Response(JSON.stringify(response), {
        status: 400,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    const eventId = parseInt(id);
    if (isNaN(eventId)) {
      const response: ApiResponse<null> = {
        success: false,
        error: '无效的活动ID'
      };

      return new Response(JSON.stringify(response), {
        status: 400,
        headers: {
          'Content-Type': 'application/json'
        }
      });
    }

    const registration = await eventService.register(eventId, {
      name: body.name,
      phone: body.phone || null,
      email: body.email || null
    });

    const response: ApiResponse<EventRegistration> = {
      success: true,
      data: registration,
      message: '报名成功'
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
