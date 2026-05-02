import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { MealType, Role } from '@prisma/client';
import { startOfWeek } from 'date-fns';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ message: '未授权' });
  }

  if (req.method === 'GET') {
    try {
      const { weekStart, isCurrent, isPublished } = req.query;

      let where: any = {};

      if (weekStart) {
        where.weekStart = new Date(weekStart as string);
      }

      if (isCurrent) {
        where.isCurrent = isCurrent === 'true';
      }

      if (isPublished) {
        where.isPublished = isPublished === 'true';
      }

      if (session.user.role === Role.PARENT) {
        where.isPublished = true;
      }

      const mealWeeks = await prisma.mealWeek.findMany({
        where,
        include: {
          meals: {
            orderBy: [{ dayOfWeek: 'asc' }, { mealType: 'asc' }],
          },
        },
        orderBy: { weekStart: 'desc' },
      });

      return res.status(200).json(mealWeeks);
    } catch (error) {
      console.error('获取菜谱失败:', error);
      return res.status(500).json({ message: '获取菜谱失败' });
    }
  }

  if (req.method === 'POST') {
    if (session.user.role !== Role.TEACHER) {
      return res.status(403).json({ message: '只有教师可以创建菜谱' });
    }

    try {
      const { weekStart, meals } = req.body;

      if (!weekStart || !meals) {
        return res.status(400).json({ message: '缺少必要参数' });
      }

      const weekDate = new Date(weekStart);
      const normalizedWeekStart = startOfWeek(weekDate, { weekStartsOn: 1 });

      const existingWeek = await prisma.mealWeek.findUnique({
        where: { weekStart: normalizedWeekStart },
      });

      if (existingWeek) {
        return res.status(400).json({ message: '该周菜谱已存在' });
      }

      await prisma.mealWeek.updateMany({
        where: { isCurrent: true },
        data: { isCurrent: false },
      });

      const mealWeek = await prisma.mealWeek.create({
        data: {
          weekStart: normalizedWeekStart,
          isCurrent: true,
          isPublished: false,
          meals: {
            create: meals.map((meal: any) => ({
              dayOfWeek: meal.dayOfWeek,
              mealType: meal.mealType as MealType,
              name: meal.name,
              description: meal.description,
              ingredients: meal.ingredients || [],
              nutrients: meal.nutrients || [],
              allergens: meal.allergens || [],
              imageUrl: meal.imageUrl,
            })),
          },
        },
        include: { meals: true },
      });

      return res.status(201).json(mealWeek);
    } catch (error) {
      console.error('创建菜谱失败:', error);
      return res.status(500).json({ message: '创建菜谱失败' });
    }
  }

  return res.status(405).json({ message: '方法不允许' });
}
