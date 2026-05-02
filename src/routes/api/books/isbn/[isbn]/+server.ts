import type { RequestEvent } from '@sveltejs/kit';
import { json } from '@sveltejs/kit';
import prisma from '$lib/prisma';

const mockISBNData: Record<string, any> = {
	'9787020176483': {
		isbn: '9787020176483',
		title: '百年孤独',
		author: '加西亚·马尔克斯',
		publisher: '人民文学出版社',
		publishDate: '2021-01-01',
		category: '外国文学',
		description: '《百年孤独》是魔幻现实主义文学的代表作，描写了布恩迪亚家族七代人的传奇故事。'
	},
	'9787544280936': {
		isbn: '9787544280936',
		title: '活着',
		author: '余华',
		publisher: '南海出版公司',
		publishDate: '2012-08-10',
		category: '中国文学',
		description: '《活着》讲述了农村人福贵悲惨的人生遭遇。'
	},
	'9787111213826': {
		isbn: '9787111213826',
		title: '设计模式：可复用面向对象软件的基础',
		author: 'Erich Gamma',
		publisher: '机械工业出版社',
		publishDate: '2007-11-01',
		category: '计算机',
		description: '设计模式经典著作，四位顶尖面向对象技术专家的经验结晶。'
	},
	'9787506365437': {
		isbn: '9787506365437',
		title: '三体',
		author: '刘慈欣',
		publisher: '作家出版社',
		publishDate: '2008-01-01',
		category: '科幻小说',
		description: '中国科幻的里程碑之作，讲述了地球文明与三体文明的交流与对抗。'
	},
	'9787544270878': {
		isbn: '9787544270878',
		title: '解忧杂货店',
		author: '东野圭吾',
		publisher: '南海出版公司',
		publishDate: '2014-05-01',
		category: '日本文学',
		description: '一个神奇的杂货店，连接过去与未来，解答人生的种种困惑。'
	}
};

export async function GET({ params }: RequestEvent) {
	try {
		const { isbn } = params;

		const existingBook = await prisma.book.findUnique({
			where: { isbn }
		});

		if (existingBook) {
			return json({
				success: true,
				data: {
					...existingBook,
					exists: true
				}
			});
		}

		const mockData = mockISBNData[isbn];
		if (mockData) {
			return json({
				success: true,
				data: {
					...mockData,
					exists: false,
					coverImage: `https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=book%20cover%20of%20${encodeURIComponent(mockData.title)}%20professional%20book%20cover%20design&image_size=square`
				}
			});
		}

		return json(
			{
				success: false,
				error: '未找到该 ISBN 的书籍信息，请手动录入'
			},
			{ status: 404 }
		);
	} catch (error) {
		console.error('ISBN 检索错误:', error);
		return json({ success: false, error: 'ISBN 检索失败' }, { status: 500 });
	}
}
