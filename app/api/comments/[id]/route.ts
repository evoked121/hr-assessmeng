import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { wsServer } from '@/lib/websocket-server'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { content } = body

    if (!content) {
      return NextResponse.json({ error: 'Content is required' }, { status: 400 })
    }

    const comment = await prisma.comment.update({
      where: { id },
      data: { content },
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

    return NextResponse.json(comment)
  } catch (error) {
    console.error('Error updating comment:', error)
    return NextResponse.json({ error: 'Failed to update comment' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const comment = await prisma.comment.findUnique({
      where: { id },
      include: {
        task: {
          include: {
            project: true
          }
        }
      }
    })

    if (!comment) {
      return NextResponse.json({ error: 'Comment not found' }, { status: 404 })
    }

    await prisma.comment.delete({
      where: { id }
    })

    wsServer.broadcastToProject(comment.task.projectId, {
      type: 'comment_delete',
      data: { id },
      projectId: comment.task.projectId,
      taskId: comment.taskId,
      commentId: id
    })

    return NextResponse.json({ message: 'Comment deleted successfully' })
  } catch (error) {
    console.error('Error deleting comment:', error)
    return NextResponse.json({ error: 'Failed to delete comment' }, { status: 500 })
  }
}
