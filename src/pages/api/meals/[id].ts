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

  const { id } = req.query;

  if (!id || typeof id !== 'string') {
    return res.status(400).json({ message: '无效的菜谱周ID' });
  }

  const mealWeek = await prisma.mealWeek.findUnique({
    where: { id },
    include: { meals: { orderBy: [{ dayOfWeek: 'asc' }, { mealType: 'asc' }] } },
  });

  if (!mealWeek) {
    return res.status(404).json({ message: '菜谱不存在' });
  }

  if (session.user.role === Role.PARENT && !mealWeek.isPublished) {
    return res.status(403).json({ message: '此菜谱尚未发布' });
  }

  if (req.method === 'PUT') {
    if (session.user.role !== Role.TEACHER) {
      return res.status(403).json({ message: '只有教师可以编辑菜谱' });
    }

    try {
      const { isPublished, isCurrent, meals } = req.body;

      const updateData: any = {};

      if (typeof isPublished === 'boolean') {
        updateData.isPublished = isPublished;
      }

      if (typeof isCurrent === 'boolean') {
        if (isCurrent) {
          await prisma.mealWeek.updateMany({
            where: { isCurrent: true },
            data: { isCurrent: false },
          });
        }
        updateData.isCurrent = isCurrent;
      }

      if (meals && Array.isArray(meals)) {
        await prisma.meal.deleteMany({ where: { weekId: id } });
        updateData.meals = {
          create: meals.map((meal: any) => ({
            dayOfWeek: meal.dayOfWeek,
            mealType: meal.mealType,
            name: meal.name,
            description: meal.description,
            ingredients: meal.ingredients || [],
            nutrients: meal.nutrients || [],
            allergens: meal.allergens || [],
            imageUrl: meal.imageUrl,
          })),
        };
      }

      const updatedWeek = await prisma.mealWeek.update({
        where: { id },
        data: updateData,
        include: { meals: { orderBy: [{ dayOfWeek: 'asc' }, { mealType: 'asc' }] } },
      });

      return res.status(200).json(updatedWeek);
    } catch (error) {
      console.error('更新菜谱失败:', error);
      return res.status(500).json({ message: '更新菜谱失败' });
    }
  }

  if (req.method === 'GET') {
    return res.status(200).json(mealWeek);
  }

  return res.status(405).json({ message: '方法不允许' });
}
