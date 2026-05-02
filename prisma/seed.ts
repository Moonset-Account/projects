import { PrismaClient, BookCondition, BorrowStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
	console.log('开始播种示例数据...');

	// 清理现有数据
	await prisma.borrowRecord.deleteMany();
	await prisma.book.deleteMany();
	await prisma.reader.deleteMany();

	console.log('创建示例书籍...');

	// 示例书籍数据
	const books = await prisma.book.createManyAndReturn({
		data: [
			{
				isbn: '9787020176483',
				title: '百年孤独',
				author: '加西亚·马尔克斯',
				publisher: '人民文学出版社',
				publishDate: new Date('2021-01-01'),
				coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=book%20cover%20of%20One%20Hundred%20Years%20of%20Solitude%20by%20Gabriel%20Garcia%20Marquez%20magical%20realism%20style&image_size=square',
				description: '《百年孤独》是魔幻现实主义文学的代表作，描写了布恩迪亚家族七代人的传奇故事。',
				category: '外国文学',
				condition: BookCondition.VERY_GOOD,
				conditionNote: '扉页有轻微折痕',
				shelfLocation: 'A-03-02',
				purchasePrice: 28.5,
				sellingPrice: 58.0,
				stock: 3,
				isAvailable: true
			},
			{
				isbn: '9787544280936',
				title: '活着',
				author: '余华',
				publisher: '南海出版公司',
				publishDate: new Date('2012-08-10'),
				coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=book%20cover%20of%20To%20Live%20by%20Yu%20Hua%20Chinese%20literature%20minimalist%20design&image_size=square',
				description: '《活着》讲述了农村人福贵悲惨的人生遭遇。',
				category: '中国文学',
				condition: BookCondition.GOOD,
				conditionNote: '书脊有轻微磨损',
				shelfLocation: 'B-01-05',
				purchasePrice: 15.0,
				sellingPrice: 39.0,
				stock: 5,
				isAvailable: true
			},
			{
				isbn: '9787111213826',
				title: '设计模式：可复用面向对象软件的基础',
				author: 'Erich Gamma',
				publisher: '机械工业出版社',
				publishDate: new Date('2007-11-01'),
				coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=book%20cover%20of%20Design%20Patterns%20Gang%20of%20Four%20technical%20book%20professional%20style&image_size=square',
				description: '设计模式经典著作，四位顶尖面向对象技术专家的经验结晶。',
				category: '计算机',
				condition: BookCondition.LIKE_NEW,
				conditionNote: '几乎全新，无批注',
				shelfLocation: 'C-02-03',
				purchasePrice: 45.0,
				sellingPrice: 89.0,
				stock: 2,
				isAvailable: true
			},
			{
				isbn: '9787506365437',
				title: '三体',
				author: '刘慈欣',
				publisher: '作家出版社',
				publishDate: new Date('2008-01-01'),
				coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=book%20cover%20of%20The%20Three-Body%20Problem%20by%20Liu%20Cixin%20science%20fiction%20space%20theme&image_size=square',
				description: '中国科幻的里程碑之作，讲述了地球文明与三体文明的交流与对抗。',
				category: '科幻小说',
				condition: BookCondition.GOOD,
				conditionNote: '有少量批注',
				shelfLocation: 'B-03-10',
				purchasePrice: 20.0,
				sellingPrice: 48.0,
				stock: 8,
				isAvailable: true
			},
			{
				isbn: '9787544270878',
				title: '解忧杂货店',
				author: '东野圭吾',
				publisher: '南海出版公司',
				publishDate: new Date('2014-05-01'),
				coverImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=book%20cover%20of%20Miracles%20of%20the%20Namiya%20General%20Store%20by%20Keigo%20Higashino%20warm%20heartwarming%20style&image_size=square',
				description: '一个神奇的杂货店，连接过去与未来，解答人生的种种困惑。',
				category: '日本文学',
				condition: BookCondition.VERY_GOOD,
				conditionNote: '品相良好',
				shelfLocation: 'B-02-08',
				purchasePrice: 18.0,
				sellingPrice: 45.0,
				stock: 4,
				isAvailable: true
			}
		]
	});

	console.log('创建示例读者...');

	// 示例读者数据
	const readers = await prisma.reader.createManyAndReturn({
		data: [
			{
				name: '张三',
				phone: '13800138001',
				email: 'zhangsan@example.com',
				points: 150,
				isActive: true
			},
			{
				name: '李四',
				phone: '13800138002',
				email: 'lisi@example.com',
				points: 80,
				isActive: true
			},
			{
				name: '王五',
				phone: '13800138003',
				email: null,
				points: 320,
				isActive: true
			},
			{
				name: '赵六',
				phone: '13800138004',
				email: 'zhaoliu@example.com',
				points: 0,
				isActive: false
			}
		]
	});

	console.log('创建示例借阅记录...');

	const today = new Date();
	const oneMonthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);
	const twoWeeksAgo = new Date(today.getTime() - 14 * 24 * 60 * 60 * 1000);
	const oneWeekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
	const nextWeek = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
	const yesterday = new Date(today.getTime() - 1 * 24 * 60 * 60 * 1000);
	const overdueDate = new Date(today.getTime() - 3 * 24 * 60 * 60 * 1000);

	// 示例借阅记录
	await prisma.borrowRecord.createMany({
		data: [
			{
				bookId: books[0].id,
				readerId: readers[0].id,
				borrowDate: twoWeeksAgo,
				dueDate: nextWeek,
				status: BorrowStatus.BORROWED
			},
			{
				bookId: books[1].id,
				readerId: readers[1].id,
				borrowDate: oneMonthAgo,
				dueDate: overdueDate,
				status: BorrowStatus.OVERDUE,
				lateFee: 15.0
			},
			{
				bookId: books[2].id,
				readerId: readers[2].id,
				borrowDate: oneMonthAgo,
				dueDate: twoWeeksAgo,
				returnDate: oneWeekAgo,
				status: BorrowStatus.RETURNED
			},
			{
				bookId: books[3].id,
				readerId: readers[0].id,
				borrowDate: oneWeekAgo,
				dueDate: nextWeek,
				status: BorrowStatus.BORROWED
			},
			{
				bookId: books[4].id,
				readerId: readers[1].id,
				borrowDate: twoWeeksAgo,
				dueDate: yesterday,
				returnDate: yesterday,
				status: BorrowStatus.RETURNED
			}
		]
	});

	console.log('示例数据创建完成！');
}

main()
	.catch((e) => {
		console.error(e);
		process.exit(1);
	})
	.finally(async () => {
		await prisma.$disconnect();
	});
