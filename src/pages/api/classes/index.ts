import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { Role } from '@prisma/client';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ message: '未授权' });
  }

  if (req.method === 'GET') {
    try {
      let classes;
      
      if (session.user.role === Role.TEACHER) {
        classes = await prisma.class.findMany({
          include: {
            teacher: { select: { id: true, name: true, avatar: true } },
            _count: { select: { children: true } },
          },
          orderBy: { name: 'asc' },
        });
      } else {
        const parentChildren = await prisma.child.findMany({
          where: { parentId: session.user.id },
          select: { classId: true },
        });
        const classIds = parentChildren.map(c => c.classId);
        
        classes = await prisma.class.findMany({
          where: { id: { in: classIds } },
          include: {
            teacher: { select: { id: true, name: true, avatar: true } },
            _count: { select: { children: true } },
          },
          orderBy: { name: 'asc' },
        });
      }

      return res.status(200).json(classes);
    } catch (error) {
      console.error('获取班级列表失败:', error);
      return res.status(500).json({ message: '获取班级列表失败' });
    }
  }

  return res.status(405).json({ message: '方法不允许' });
}
