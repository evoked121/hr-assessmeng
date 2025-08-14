import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { wsServer } from '@/lib/websocket-server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get('projectId')

    const whereClause = projectId ? { projectId } : {}

    const tasks = await prisma.task.findMany({
      where: whereClause,
      include: {
        project: true,
        comments: true
      },
      orderBy: {
        updatedAt: 'desc'
      }
    })

    return NextResponse.json(tasks)
  } catch (error) {
    console.error('Error fetching tasks:', error)
    return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      projectId, 
      title, 
      status = 'todo', 
      assignedTo = '[]', 
      priority = 'medium',
      description,
      tags = '[]',
      customFields = '{}',
      dependencies = '[]',
      startDate,
      endDate
    } = body

    if (!projectId || !title) {
      return NextResponse.json({ error: 'Project ID and title are required' }, { status: 400 })
    }

    const task = await prisma.task.create({
      data: {
        projectId,
        title,
        status,
        assignedTo: Array.isArray(assignedTo) ? JSON.stringify(assignedTo) : assignedTo,
        priority,
        description,
        tags: Array.isArray(tags) ? JSON.stringify(tags) : tags,
        customFields: typeof customFields === 'object' ? JSON.stringify(customFields) : customFields,
        dependencies: Array.isArray(dependencies) ? JSON.stringify(dependencies) : dependencies,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null
      },
      include: {
        project: true,
        comments: true
      }
    })

    wsServer.broadcastToProject(projectId, {
      type: 'task_update',
      data: task,
      projectId,
      taskId: task.id
    })

    return NextResponse.json(task, { status: 201 })
  } catch (error) {
    console.error('Error creating task:', error)
    return NextResponse.json({ error: 'Failed to create task' }, { status: 500 })
  }
}
