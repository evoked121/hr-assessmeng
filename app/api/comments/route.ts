import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { wsServer } from '@/lib/websocket-server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const taskId = searchParams.get('taskId')

    const whereClause = taskId ? { taskId } : {}

    const comments = await prisma.comment.findMany({
      where: whereClause,
      include: {
        task: {
          include: {
            project: true
          }
        }
      },
      orderBy: {
        timestamp: 'asc'
      }
    })

    return NextResponse.json(comments)
  } catch (error) {
    console.error('Error fetching comments:', error)
    return NextResponse.json({ error: 'Failed to fetch comments' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { taskId, content, author } = body

    if (!taskId || !content || !author) {
      return NextResponse.json({ error: 'Task ID, content, and author are required' }, { status: 400 })
    }

    const comment = await prisma.comment.create({
      data: {
        taskId,
        content,
        author
      },
      include: {
        task: {
          include: {
            project: true
          }
        }
      }
    })

    wsServer.broadcastToProject(comment.task.projectId, {
      type: 'comment_update',
      data: comment,
      projectId: comment.task.projectId,
      taskId: comment.taskId,
      commentId: comment.id
    })

    return NextResponse.json(comment, { status: 201 })
  } catch (error) {
    console.error('Error creating comment:', error)
    return NextResponse.json({ error: 'Failed to create comment' }, { status: 500 })
  }
}
