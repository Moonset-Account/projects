import { PrismaClient, UserRole, AttendanceStatus, PackageStatus } from '@prisma/client'
import { PrismaLibSQL } from '@prisma/adapter-libsql'
import { createClient } from '@libsql/client'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const dbPath = resolve(__dirname, './dev.db')

const libsql = createClient({
  url: `file:${dbPath}`
})

const adapter = new PrismaLibSQL(libsql)
const prisma = new PrismaClient({ adapter })

async function main() {
  console.log('开始清理现有数据...')
  
  await prisma.notification.deleteMany()
  await prisma.makeupClass.deleteMany()
  await prisma.leaveRecord.deleteMany()
  await prisma.attendance.deleteMany()
  await prisma.studentPackage.deleteMany()
  await prisma.packageType.deleteMany()
  await prisma.student.deleteMany()
  await prisma.class.deleteMany()
  await prisma.parent.deleteMany()
  await prisma.teacher.deleteMany()
  await prisma.user.deleteMany()

  console.log('开始创建示例数据...')

  const admin = await prisma.user.create({
    data: {
      name: '管理员',
      phone: '13800138000',
      role: UserRole.ADMIN
    }
  })

  const teacherUser1 = await prisma.user.create({
    data: {
      name: '李老师',
      phone: '13900139001',
      role: UserRole.TEACHER
    }
  })

  const teacherUser2 = await prisma.user.create({
    data: {
      name: '王老师',
      phone: '13900139002',
      role: UserRole.TEACHER
    }
  })

  const teacher1 = await prisma.teacher.create({
    data: {
      userId: teacherUser1.id
    }
  })

  const teacher2 = await prisma.teacher.create({
    data: {
      userId: teacherUser2.id
    }
  })

  const class1 = await prisma.class.create({
    data: {
      name: '少儿芭蕾启蒙班',
      dayOfWeek: 6,
      startTime: '09:00',
      endTime: '10:30',
      teacherId: teacher1.id
    }
  })

  const class2 = await prisma.class.create({
    data: {
      name: '中国舞基础班',
      dayOfWeek: 0,
      startTime: '14:00',
      endTime: '15:30',
      teacherId: teacher1.id
    }
  })

  const class3 = await prisma.class.create({
    data: {
      name: '拉丁舞兴趣班',
      dayOfWeek: 5,
      startTime: '18:00',
      endTime: '19:30',
      teacherId: teacher2.id
    }
  })

  const packageType1 = await prisma.packageType.create({
    data: {
      name: '季度卡(24课时)',
      totalClasses: 24,
      price: 2400,
      durationDays: 90,
      description: '适合每周2次课的学员，有效期3个月'
    }
  })

  const packageType2 = await prisma.packageType.create({
    data: {
      name: '半年卡(48课时)',
      totalClasses: 48,
      price: 4500,
      durationDays: 180,
      description: '优惠套餐，每周2次课，有效期6个月'
    }
  })

  const packageType3 = await prisma.packageType.create({
    data: {
      name: '年卡(96课时)',
      totalClasses: 96,
      price: 8500,
      durationDays: 365,
      description: '年度特惠，每周2次课，有效期12个月'
    }
  })

  const packageType4 = await prisma.packageType.create({
    data: {
      name: '体验课(4课时)',
      totalClasses: 4,
      price: 200,
      durationDays: 30,
      description: '新学员体验课程，有效期1个月'
    }
  })

  const parentsData = [
    { name: '张妈妈', phone: '13800000001', students: [
      { name: '张小萌', age: 6, gender: '女', classId: class1.id }
    ]},
    { name: '李爸爸', phone: '13800000002', students: [
      { name: '李浩然', age: 7, gender: '男', classId: class2.id }
    ]},
    { name: '王妈妈', phone: '13800000003', students: [
      { name: '王思琪', age: 5, gender: '女', classId: class1.id }
    ]},
    { name: '刘妈妈', phone: '13800000004', students: [
      { name: '刘佳怡', age: 8, gender: '女', classId: class3.id }
    ]},
    { name: '陈爸爸', phone: '13800000005', students: [
      { name: '陈子轩', age: 6, gender: '男', classId: class1.id }
    ]},
    { name: '杨妈妈', phone: '13800000006', students: [
      { name: '杨雨萱', age: 7, gender: '女', classId: class2.id },
      { name: '杨雨桐', age: 5, gender: '女', classId: class1.id }
    ]},
    { name: '赵妈妈', phone: '13800000007', students: [
      { name: '赵雅琳', age: 9, gender: '女', classId: class3.id }
    ]},
    { name: '周爸爸', phone: '13800000008', students: [
      { name: '周俊杰', age: 6, gender: '男', classId: class1.id }
    ]}
  ]

  const today = new Date()
  
  for (const parentData of parentsData) {
    const user = await prisma.user.create({
      data: {
        name: parentData.name,
        phone: parentData.phone,
        role: UserRole.PARENT
      }
    })

    const parent = await prisma.parent.create({
      data: {
        userId: user.id
      }
    })

    for (const studentData of parentData.students) {
      const student = await prisma.student.create({
        data: {
          name: studentData.name,
          age: studentData.age,
          gender: studentData.gender,
          parentId: parent.id,
          classId: studentData.classId
        }
      })

      const packageType = Math.random() > 0.5 ? packageType2 : packageType1
      const purchaseDate = new Date(today)
      purchaseDate.setDate(purchaseDate.getDate() - Math.floor(Math.random() * 30))
      
      const expireDate = new Date(purchaseDate)
      expireDate.setDate(expireDate.getDate() + packageType.durationDays)

      const usedClasses = Math.floor(Math.random() * packageType.totalClasses * 0.5)

      await prisma.studentPackage.create({
        data: {
          studentId: student.id,
          packageTypeId: packageType.id,
          purchaseDate: purchaseDate,
          expireDate: expireDate,
          totalClasses: packageType.totalClasses,
          usedClasses: usedClasses,
          status: PackageStatus.ACTIVE
        }
      })

      for (let i = 1; i <= 8; i++) {
        const attendanceDate = new Date(today)
        attendanceDate.setDate(attendanceDate.getDate() - (i * 7))
        
        const statuses = [AttendanceStatus.PRESENT, AttendanceStatus.PRESENT, AttendanceStatus.PRESENT, AttendanceStatus.ABSENT, AttendanceStatus.LEAVE]
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)]

        await prisma.attendance.create({
          data: {
            classId: studentData.classId,
            studentId: student.id,
            date: attendanceDate,
            status: randomStatus,
            notified: true
          }
        })
      }
    }
  }

  const students = await prisma.student.findMany({
    where: {
      classId: class1.id
    }
  })

  if (students.length > 0) {
    const student = students[0]
    await prisma.leaveRecord.create({
      data: {
        studentId: student.id,
        date: new Date(today.setDate(today.getDate() - 3)),
        reason: '感冒发烧，需要休息',
        isApproved: true
      }
    })
  }

  console.log('示例数据创建完成！')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
