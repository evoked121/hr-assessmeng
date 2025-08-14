import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { wsServer } from '@/lib/websocket-server'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        tasks: {
          include: {
            comments: true
          },
          orderBy: {
            createdAt: 'desc'
          }
        }
      }
    })

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    return NextResponse.json(project)
  } catch (error) {
    console.error('Error fetching project:', error)
    return NextResponse.json({ error: 'Failed to fetch project' }, { status: 500 })
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const { name, description, metadata } = body

    const project = await prisma.project.update({
      where: { id },
      data: {
        name,
        description,
        metadata: metadata ? JSON.stringify(metadata) : undefined
      },
      include: {
        tasks: {
          include: {
            comments: true
          }
        }
      }
    })

    wsServer.broadcastToAll({
      type: 'project_update',
      data: project,
      projectId: project.id
    })

    return NextResponse.json(project)
  } catch (error) {
    console.error('Error updating project:', error)
    return NextResponse.json({ error: 'Failed to update project' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await prisma.project.delete({
      where: { id }
    })

    wsServer.broadcastToAll({
      type: 'project_delete',
      data: { id },
      projectId: id
    })

    return NextResponse.json({ message: 'Project deleted successfully' })
  } catch (error) {
    console.error('Error deleting project:', error)
    return NextResponse.json({ error: 'Failed to delete project' }, { status: 500 })
  }
}
