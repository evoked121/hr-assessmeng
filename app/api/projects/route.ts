import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { wsServer } from '@/lib/websocket-server'

export async function GET() {
  try {
    const projects = await prisma.project.findMany({
      include: {
        tasks: {
          include: {
            comments: true
          }
        }
      },
      orderBy: {
        updatedAt: 'desc'
      }
    })
    
    return NextResponse.json(projects)
  } catch (error) {
    console.error('Error fetching projects:', error)
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, description, metadata } = body

    if (!name) {
      return NextResponse.json({ error: 'Project name is required' }, { status: 400 })
    }

    const project = await prisma.project.create({
      data: {
        name,
        description,
        metadata: metadata ? JSON.stringify(metadata) : '{}'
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

    return NextResponse.json(project, { status: 201 })
  } catch (error) {
    console.error('Error creating project:', error)
    return NextResponse.json({ error: 'Failed to create project' }, { status: 500 })
  }
}
