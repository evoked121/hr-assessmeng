'use client'

import { useMemo } from 'react'
import { Gantt, Task as GanttTask, ViewMode } from '@rsagiev/gantt-task-react-19'
import { Task, Project } from '@/types'

interface GanttViewProps {
  project: Project
  onUpdateTask: (id: string, taskData: Partial<Task>) => Promise<void>
}

export function GanttView({ project, onUpdateTask }: GanttViewProps) {
  const ganttTasks: GanttTask[] = useMemo(() => {
    if (!project.tasks) return []
    
    return project.tasks
      .filter(task => task.startDate && task.endDate)
      .map(task => ({
        id: task.id,
        name: task.title,
        start: new Date(task.startDate!),
        end: new Date(task.endDate!),
        progress: task.status === 'done' ? 100 : task.status === 'inProgress' ? 50 : 0,
        type: 'task',
        project: task.projectId,
        dependencies: task.dependencies ? JSON.parse(task.dependencies) : [],
        styles: {
          backgroundColor: 
            task.priority === 'urgent' ? '#ef4444' :
            task.priority === 'high' ? '#f97316' :
            task.priority === 'medium' ? '#eab308' : '#6b7280',
          backgroundSelectedColor: 
            task.priority === 'urgent' ? '#dc2626' :
            task.priority === 'high' ? '#ea580c' :
            task.priority === 'medium' ? '#ca8a04' : '#4b5563'
        }
      }))
  }, [project.tasks])

  const handleTaskChange = async (task: GanttTask) => {
    await onUpdateTask(task.id, {
      startDate: task.start,
      endDate: task.end
    })
  }

  const handleTaskDelete = async (task: GanttTask) => {
    if (confirm('Are you sure you want to delete this task?')) {
      // This would need to be passed as a prop if delete functionality is needed
      console.log('Delete task:', task.id)
    }
  }

  if (ganttTasks.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
        <div className="text-center">
          <p className="text-gray-500 mb-2">No tasks with dates found</p>
          <p className="text-sm text-gray-400">Add start and end dates to tasks to see them in Gantt view</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Gantt Chart</h3>
      <div className="overflow-x-auto w-[80vw]">
        <Gantt
          tasks={ganttTasks}
          viewMode={ViewMode.Day}
          onDateChange={handleTaskChange}
          onDelete={handleTaskDelete}
          columnWidth={60}
          listCellWidth="200px"
          rowHeight={50}
        />
      </div>
    </div>
  )
}
