import { createCookieSessionStorage, redirect } from '@remix-run/node';
import { prisma } from './db.server';

type SessionData = {
  userId: string;
};

type SessionFlashData = {
  error: string;
  message: string;
};

const { getSession, commitSession, destroySession } =
  createCookieSessionStorage<SessionData, SessionFlashData>(
    {
      cookie: {
        name: '__session',
        httpOnly: true,
        path: '/',
        sameSite: 'lax',
        secrets: ['property-billing-secret-key'],
        secure: process.env.NODE_ENV === 'production',
      },
    }
  );

export { getSession, commitSession, destroySession };

export async function requireUserId(
  request: Request,
  redirectTo: string = new URL(request.url).pathname
) {
  const session = await getSession(request.headers.get('Cookie'));
  const userId = session.get('userId');

  if (!userId) {
    const searchParams = new URLSearchParams([
      ['redirectTo', redirectTo],
    ]);
    throw redirect(`/login?${searchParams}`);
  }

  return userId;
}

export async function getUser(request: Request) {
  const session = await getSession(request.headers.get('Cookie'));
  const userId = session.get('userId');

  if (!userId) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { resident: { include: { property: { include: { building: true } } } } },
  });

  return user;
}

export async function requireAdmin(request: Request) {
  const user = await getUser(request);
  
  if (!user || user.role !== 'ADMIN') {
    throw redirect('/');
  }
  
  return user;
}

export async function createUserSession(userId: string, redirectTo: string) {
  const session = await getSession();
  session.set('userId', userId);
  
  return redirect(redirectTo, {
    headers: {
      'Set-Cookie': await commitSession(session),
    },
  });
}

export async function logout(request: Request) {
  const session = await getSession(request.headers.get('Cookie'));
  
  return redirect('/login', {
    headers: {
      'Set-Cookie': await destroySession(session),
    },
  });
}
