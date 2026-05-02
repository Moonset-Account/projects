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

  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ message: '无效的申请ID' });
  }

  const leave = await prisma.leaveApplication.findUnique({
    where: { id },
    include: { child: true },
  });

  if (!leave) {
    return res.status(404).json({ message: '请假申请不存在' });
  }

  if (session.user.role === Role.PARENT && leave.parentId !== session.user.id) {
    return res.status(403).json({ message: '无权限访问此申请' });
  }

  if (req.method === 'PUT') {
    if (session.user.role !== Role.TEACHER) {
      return res.status(403).json({ message: '只有教师可以审批请假申请' });
    }

    try {
      const { status, approveRemark } = req.body;

      if (!status || ![LeaveStatus.APPROVED, LeaveStatus.REJECTED].includes(status)) {
        return res.status(400).json({ message: '无效的审批状态' });
      }

      const updatedLeave = await prisma.leaveApplication.update({
        where: { id },
        data: {
          status,
          approverId: session.user.id,
          approveRemark,
        },
        include: {
          child: true,
          parent: { select: { id: true, name: true } },
          approver: { select: { id: true, name: true } },
        },
      });

      if (status === LeaveStatus.APPROVED) {
        const startDate = new Date(leave.startDate);
        const endDate = new Date(leave.endDate);
        const dates: Date[] = [];
        
        for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
          dates.push(new Date(d));
        }

        for (const date of dates) {
          await prisma.attendance.upsert({
            where: {
              date_childId: { date, childId: leave.childId },
            },
            update: {
              status: LeaveStatus.LEAVE,
            },
            create: {
              childId: leave.childId,
              date,
              status: LeaveStatus.LEAVE,
              recordedById: session.user.id,
            },
          });
        }
      }

      return res.status(200).json(updatedLeave);
    } catch (error) {
      console.error('审批请假申请失败:', error);
      return res.status(500).json({ message: '审批请假申请失败' });
    }
  }

  if (req.method === 'GET') {
    return res.status(200).json(leave);
  }

  return res.status(405).json({ message: '方法不允许' });
}
