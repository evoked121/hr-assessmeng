const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function main() {
  // 清理现有数据
  await prisma.comment.deleteMany()
  await prisma.task.deleteMany()
  await prisma.project.deleteMany()

  // 创建示例项目
  const project1 = await prisma.project.create({
    data: {
      name: '网站重构项目',
      description: '对公司官网进行全面重构，提升用户体验和性能',
      metadata: JSON.stringify({
        priority: 'high',
        deadline: '2024-03-01',
        budget: 50000
      })
    }
  })

  const project2 = await prisma.project.create({
    data: {
      name: '移动应用开发',
      description: '开发跨平台移动应用，支持 iOS 和 Android',
      metadata: JSON.stringify({
        priority: 'medium',
        deadline: '2024-04-15',
        budget: 80000
      })
    }
  })

  // 为项目1创建任务
  const task1 = await prisma.task.create({
    data: {
      projectId: project1.id,
      title: '需求分析和用户调研',
      description: '收集用户反馈，分析现有网站问题，制定改进方案',
      status: 'done',
      priority: 'high',
      assignedTo: JSON.stringify(['张三', '李四']),
      tags: JSON.stringify(['调研', '分析', '用户体验']),
      customFields: JSON.stringify({
        estimatedHours: 40,
        actualHours: 35
      })
    }
  })

  const task2 = await prisma.task.create({
    data: {
      projectId: project1.id,
      title: '设计系统搭建',
      description: '建立统一的设计语言和组件库',
      status: 'inProgress',
      priority: 'high',
      assignedTo: JSON.stringify(['王五', '赵六']),
      tags: JSON.stringify(['设计', 'UI/UX', '组件库']),
      customFields: JSON.stringify({
        estimatedHours: 60,
        actualHours: 25
      })
    }
  })

  const task3 = await prisma.task.create({
    data: {
      projectId: project1.id,
      title: '前端开发',
      description: '基于新设计系统开发前端页面',
      status: 'todo',
      priority: 'medium',
      assignedTo: JSON.stringify(['钱七']),
      tags: JSON.stringify(['前端', 'React', '开发']),
      dependencies: JSON.stringify([task2.id]),
      customFields: JSON.stringify({
        estimatedHours: 120
      })
    }
  })

  const task4 = await prisma.task.create({
    data: {
      projectId: project1.id,
      title: '性能优化',
      description: '优化网站加载速度和SEO',
      status: 'blocked',
      priority: 'medium',
      assignedTo: JSON.stringify(['孙八']),
      tags: JSON.stringify(['性能', 'SEO', '优化']),
      dependencies: JSON.stringify([task3.id]),
      customFields: JSON.stringify({
        estimatedHours: 30
      })
    }
  })

  // 为项目2创建任务
  const task5 = await prisma.task.create({
    data: {
      projectId: project2.id,
      title: '技术选型',
      description: '选择合适的跨平台开发框架',
      status: 'done',
      priority: 'high',
      assignedTo: JSON.stringify(['周九']),
      tags: JSON.stringify(['技术选型', '框架', '调研'])
    }
  })

  const task6 = await prisma.task.create({
    data: {
      projectId: project2.id,
      title: 'UI设计',
      description: '设计移动应用的用户界面',
      status: 'inProgress',
      priority: 'high',
      assignedTo: JSON.stringify(['吴十', '郑十一']),
      tags: JSON.stringify(['UI设计', '移动端', '原型'])
    }
  })

  // 创建评论
  await prisma.comment.create({
    data: {
      taskId: task1.id,
      content: '用户调研已完成，发现主要问题是页面加载速度慢和导航不够清晰。',
      author: '张三'
    }
  })

  await prisma.comment.create({
    data: {
      taskId: task1.id,
      content: '已整理用户反馈报告，建议优先解决性能问题。',
      author: '李四'
    }
  })

  await prisma.comment.create({
    data: {
      taskId: task2.id,
      content: '设计系统的色彩方案已确定，正在制作组件库。',
      author: '王五'
    }
  })

  await prisma.comment.create({
    data: {
      taskId: task6.id,
      content: '移动端设计稿第一版已完成，请大家review。',
      author: '吴十'
    }
  })

  console.log('✅ 种子数据创建成功!')
  console.log(`📁 创建了 ${2} 个项目`)
  console.log(`📋 创建了 ${6} 个任务`)
  console.log(`💬 创建了 ${4} 条评论`)
}

main()
  .catch((e) => {
    console.error('❌ 种子数据创建失败:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
