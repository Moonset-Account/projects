import type { APIRoute } from 'astro';
import { initDB, getShotListByEventId, updateShotCompletion, updateShotNotes, batchUpdateShots, getTeamMembers } from '@/lib/db';

initDB();

export const GET: APIRoute = async ({ request }) => {
  try {
    const url = new URL(request.url);
    const eventId = url.searchParams.get('eventId');
    
    if (!eventId) {
      return new Response(JSON.stringify({ error: 'Event ID is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    const shots = getShotListByEventId(parseInt(eventId));
    const teamMembers = getTeamMembers();
    
    return new Response(JSON.stringify({ shots, teamMembers }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to fetch shots' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const PUT: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { id, completed, notes, assignee, batchIds } = body;
    
    if (batchIds && batchIds.length > 0) {
      const updates: { completed?: boolean; assignee?: string } = {};
      if (completed !== undefined) updates.completed = completed;
      if (assignee !== undefined) updates.assignee = assignee;
      
      batchUpdateShots(batchIds, updates);
      
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    if (!id) {
      return new Response(JSON.stringify({ error: 'ID is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    if (completed !== undefined) {
      updateShotCompletion(id, completed);
    }
    
    if (notes !== undefined) {
      updateShotNotes(id, notes);
    }
    
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to update shot' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
