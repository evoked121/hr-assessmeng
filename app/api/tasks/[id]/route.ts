import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { wsServer } from '@/lib/websocket-server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        project: true,
        comments: {
          orderBy: {
            timestamp: 'asc'
          }
        }
      }
    })

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 })
    }

    return NextResponse.json(task)
  } catch (error) {
    console.error('Error fetching task:', error)
    return NextResponse.json({ error: 'Failed to fetch task' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { 
      title, 
      status, 
      assignedTo, 
      priority,
      description,
      tags,
      customFields,
      dependencies,
      startDate,
      endDate
    } = body

    const updateData: any = {}
    if (title !== undefined) updateData.title = title
    if (status !== undefined) updateData.status = status
    if (assignedTo !== undefined) updateData.assignedTo = Array.isArray(assignedTo) ? JSON.stringify(assignedTo) : assignedTo
    if (priority !== undefined) updateData.priority = priority
    if (description !== undefined) updateData.description = description
    if (tags !== undefined) updateData.tags = Array.isArray(tags) ? JSON.stringify(tags) : tags
    if (customFields !== undefined) updateData.customFields = typeof customFields === 'object' ? JSON.stringify(customFields) : customFields
    if (dependencies !== undefined) updateData.dependencies = Array.isArray(dependencies) ? JSON.stringify(dependencies) : dependencies
    if (startDate !== undefined) updateData.startDate = startDate ? new Date(startDate) : null
    if (endDate !== undefined) updateData.endDate = endDate ? new Date(endDate) : null

    const task = await prisma.task.update({
      where: { id },
      data: updateData,
      include: {
        project: true,
        comments: true
      }
    })

    wsServer.broadcastToProject(task.projectId, {
      type: 'task_update',
      data: task,
      projectId: task.projectId,
      taskId: task.id
    })

    return NextResponse.json(task)
  } catch (error) {
    console.error('Error updating task:', error)
    return NextResponse.json({ error: 'Failed to update task' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const task = await prisma.task.findUnique({
      where: { id },
      select: { projectId: true }
    })

    if (!task) {
      return NextResponse.json({ error: 'Task not found' }, { status: 404 })
    }

    await prisma.task.delete({
      where: { id }
    })

    wsServer.broadcastToProject(task.projectId, {
      type: 'task_delete',
      data: { id },
      projectId: task.projectId,
      taskId: id
    })

    return NextResponse.json({ message: 'Task deleted successfully' })
  } catch (error) {
    console.error('Error deleting task:', error)
    return NextResponse.json({ error: 'Failed to delete task' }, { status: 500 })
  }
}
