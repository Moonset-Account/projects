import type { APIRoute } from 'astro';
import { 
  initDB, 
  getDeliveryPackages, 
  getDeliveryPackageById, 
  updatePackageStatus,
  getPhotosByPackageId,
  getVersionsByPackageId,
  getFeedbackByPackageId,
  updatePhotoSelection,
  updatePhotoRetouchStatus,
  addFeedback
} from '@/lib/db';

initDB();

export const GET: APIRoute = async ({ request }) => {
  try {
    const url = new URL(request.url);
    const packageId = url.searchParams.get('id');
    
    if (packageId) {
      const pkg = getDeliveryPackageById(parseInt(packageId));
      if (!pkg) {
        return new Response(JSON.stringify({ error: 'Package not found' }), {
          status: 404,
          headers: { 'Content-Type': 'application/json' }
        });
      }
      
      const photos = getPhotosByPackageId(parseInt(packageId));
      const versions = getVersionsByPackageId(parseInt(packageId));
      const feedback = getFeedbackByPackageId(parseInt(packageId));
      
      return new Response(JSON.stringify({ 
        package: pkg, 
        photos, 
        versions, 
        feedback 
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    const packages = getDeliveryPackages();
    return new Response(JSON.stringify(packages), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to fetch packages' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const PUT: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { id, status, photoId, selected, retouchStatus, rating, comment, fromClient } = body;
    
    if (photoId !== undefined && selected !== undefined) {
      updatePhotoSelection(photoId, selected);
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    if (photoId !== undefined && retouchStatus !== undefined) {
      updatePhotoRetouchStatus(photoId, retouchStatus);
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    if (id && status) {
      updatePackageStatus(id, status);
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    return new Response(JSON.stringify({ error: 'Invalid request body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to update package' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { packageId, rating, comment, fromClient = true } = body;
    
    if (!packageId || rating === undefined) {
      return new Response(JSON.stringify({ error: 'Package ID and rating are required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    addFeedback(packageId, rating, comment || '', fromClient);
    
    return new Response(JSON.stringify({ success: true }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to add feedback' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
};
