import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { AttendanceStatus, Role } from '@prisma/client';
import { startOfDay, endOfDay, startOfWeek, endOfWeek, format } from 'date-fns';
import * as XLSX from 'xlsx';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ message: '未授权' });
  }

  if (session.user.role !== Role.TEACHER) {
    return res.status(403).json({ message: '无权限' });
  }

  if (req.method === 'POST') {
    try {
      const { childId, date, status } = req.body;

      if (!childId || !date || !status) {
        return res.status(400).json({ message: '缺少必要参数' });
      }

      const attendanceDate = new Date(date);
      
      const attendance = await prisma.attendance.upsert({
        where: {
          date_childId: {
            date: attendanceDate,
            childId,
          },
        },
        update: {
          status: status as AttendanceStatus,
          recordedById: session.user.id,
        },
        create: {
          childId,
          date: attendanceDate,
          status: status as AttendanceStatus,
          recordedById: session.user.id,
        },
      });

      return res.status(200).json(attendance);
    } catch (error) {
      console.error('记录出勤失败:', error);
      return res.status(500).json({ message: '记录出勤失败' });
    }
  }

  if (req.method === 'GET') {
    try {
      const { classId, date, startDate, endDate, export: shouldExport } = req.query;

      if (classId && date) {
        const queryDate = new Date(date as string);
        const attendances = await prisma.attendance.findMany({
          where: {
            child: { classId: classId as string },
            date: {
              gte: startOfDay(queryDate),
              lt: endOfDay(queryDate),
            },
          },
          include: {
            child: {
              include: { parent: { select: { id: true, name: true } } },
            },
          },
        });
        return res.status(200).json(attendances);
      }

      if (classId && startDate && endDate) {
        const start = new Date(startDate as string);
        const end = new Date(endDate as string);
        
        const attendances = await prisma.attendance.findMany({
          where: {
            child: { classId: classId as string },
            date: {
              gte: startOfDay(start),
              lt: endOfDay(end),
            },
          },
          include: {
            child: {
              include: { parent: { select: { id: true, name: true } } },
            },
          },
          orderBy: [{ date: 'desc' }, { child: { name: 'asc' } }],
        });

        if (shouldExport === 'true') {
          const data = attendances.map((a) => ({
            日期: format(a.date, 'yyyy-MM-dd'),
            姓名: a.child.name,
            状态: a.status === 'PRESENT' ? '出勤' : 
                  a.status === 'ABSENT' ? '缺勤' : 
                  a.status === 'LEAVE' ? '请假' : '迟到',
            备注: a.remark || '',
          }));

          const worksheet = XLSX.utils.json_to_sheet(data);
          const workbook = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(workbook, worksheet, '出勤记录');
          
          const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
          
          res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
          res.setHeader('Content-Disposition', `attachment; filename=出勤记录_${format(start, 'yyyyMMdd')}-${format(end, 'yyyyMMdd')}.xlsx`);
          
          return res.send(buffer);
        }

        return res.status(200).json(attendances);
      }

      if (classId) {
        const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
        const weekEnd = endOfWeek(new Date(), { weekStartsOn: 1 });
        
        const stats = await prisma.attendance.groupBy({
          by: ['status'],
          where: {
            child: { classId: classId as string },
            date: {
              gte: startOfDay(weekStart),
              lt: endOfDay(weekEnd),
            },
          },
          _count: true,
        });

        const total = stats.reduce((sum, s) => sum + s._count, 0);
        const presentCount = stats.find(s => s.status === AttendanceStatus.PRESENT)?._count || 0;

        return res.status(200).json({
          total,
          present: presentCount,
          rate: total > 0 ? Math.round((presentCount / total) * 100) : 0,
          breakdown: stats,
        });
      }

      return res.status(400).json({ message: '无效的查询参数' });
    } catch (error) {
      console.error('获取出勤记录失败:', error);
      return res.status(500).json({ message: '获取出勤记录失败' });
    }
  }

  return res.status(405).json({ message: '方法不允许' });
}
