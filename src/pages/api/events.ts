import type { APIRoute } from 'astro';
import { initDB, getWeddingEvents, getWeddingEventById, updateEventCompletion, getShotListByEventId } from '@/lib/db';

initDB();

export const GET: APIRoute = async ({ params, request }) => {
  try {
    const url = new URL(request.url);
    const eventId = url.searchParams.get('id');
    
    if (eventId) {
      const event = getWeddingEventById(parseInt(eventId));
      if (!event) {
        return new Response(JSON.stringify({ error: 'Event not found' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      
      const shots = getShotListByEventId(parseInt(eventId));
      return new Response(JSON.stringify({ event, shots }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    const events = getWeddingEvents();
    return new Response(JSON.stringify(events), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to fetch events' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const PUT: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { id, completed } = body;
    
    if (!id || completed === undefined) {
      return new Response(JSON.stringify({ error: 'Invalid request body' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    updateEventCompletion(id, completed);
    
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to update event' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
