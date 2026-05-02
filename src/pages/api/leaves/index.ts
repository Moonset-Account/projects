import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { LeaveStatus, Role } from '@prisma/client';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ message: '未授权' });
  }

  if (req.method === 'GET') {
    try {
      const { status, childId, classId } = req.query;

      let where: any = {};

      if (session.user.role === Role.PARENT) {
        where.parentId = session.user.id;
      } else if (classId) {
        where.child = { classId: classId as string };
      }

      if (status && status !== 'all') {
        where.status = status as LeaveStatus;
      }

      if (childId) {
        where.childId = childId as string;
      }

      const leaves = await prisma.leaveApplication.findMany({
        where,
        include: {
          child: { include: { parent: { select: { id: true, name: true } } } },
          parent: { select: { id: true, name: true } },
          approver: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      return res.status(200).json(leaves);
    } catch (error) {
      console.error('获取请假申请失败:', error);
      return res.status(500).json({ message: '获取请假申请失败' });
    }
  }

  if (req.method === 'POST') {
    if (session.user.role !== Role.PARENT) {
      return res.status(403).json({ message: '只有家长可以提交请假申请' });
    }

    try {
      const { childId, startDate, endDate, reason, type } = req.body;

      if (!childId || !startDate || !endDate || !reason || !type) {
        return res.status(400).json({ message: '缺少必要参数' });
      }

      const child = await prisma.child.findFirst({
        where: { id: childId, parentId: session.user.id },
      });

      if (!child) {
        return res.status(404).json({ message: '未找到对应的孩子' });
      }

      const leave = await prisma.leaveApplication.create({
        data: {
          childId,
          parentId: session.user.id,
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          reason,
          type,
        },
      });

      return res.status(201).json(leave);
    } catch (error) {
      console.error('提交请假申请失败:', error);
      return res.status(500).json({ message: '提交请假申请失败' });
    }
  }

  return res.status(405).json({ message: '方法不允许' });
}
