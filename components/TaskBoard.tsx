'use client'

import { useState } from 'react'
import { Project, Task } from '@/types'
import { Plus, Calendar, User, MessageCircle, Edit, Trash2, AlertCircle } from 'lucide-react'
import { TaskModal } from './TaskModal'

interface TaskBoardProps {
  project: Project
  onCreateTask: (taskData: Partial<Task>) => Promise<void>
  onUpdateTask: (id: string, taskData: Partial<Task>) => Promise<void>
  onDeleteTask: (id: string) => Promise<void>
  onCreateComment: (commentData: any) => Promise<void>
}

const statusColumns = [
  { id: 'todo', title: 'To Do', color: 'bg-gray-100' },
  { id: 'inProgress', title: 'In Progress', color: 'bg-blue-100' },
  { id: 'done', title: 'Done', color: 'bg-green-100' },
  { id: 'blocked', title: 'Blocked', color: 'bg-red-100' }
]

const priorityColors = {
  low: 'text-gray-500',
  medium: 'text-yellow-500',
  high: 'text-orange-500',
  urgent: 'text-red-500'
}

const priorityLabels = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  urgent: 'Urgent'
}

export function TaskBoard({
  project,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
  onCreateComment
}: TaskBoardProps) {
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState<string | null>(null)

  const selectedTask = selectedTaskId 
    ? project.tasks?.find(t => t.id === selectedTaskId) || null 
    : null

  const getTasksByStatus = (status: string) => {
    return project.tasks?.filter(task => task.status === status) || []
  }

  const handleCreateTask = async (status: string, taskData: Partial<Task>) => {
    await onCreateTask({
      ...taskData,
      projectId: project.id,
      status
    })
    setIsCreating(null)
  }

  const handleDragStart = (e: React.DragEvent, task: Task) => {
    e.dataTransfer.setData('text/plain', task.id)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const handleDrop = async (e: React.DragEvent, newStatus: string) => {
    e.preventDefault()
    const taskId = e.dataTransfer.getData('text/plain')
    const task = project.tasks?.find(t => t.id === taskId)
    
    if (task && task.status !== newStatus) {
      await onUpdateTask(task.id, { status: newStatus })
    }
  }

  return (
    <div className="flex-1 p-6 bg-gray-50">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{project.name}</h1>
        {project.description && (
          <p className="text-gray-600">{project.description}</p>
        )}
      </div>

      <div className="grid grid-cols-4 gap-6 h-full">
        {statusColumns.map((column) => (
          <div
            key={column.id}
            className="flex flex-col"
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, column.id)}
          >
            <div className={`${column.color} rounded-lg p-3 mb-4`}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-800">{column.title}</h3>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">
                    {getTasksByStatus(column.id).length}
                  </span>
                  <button
                    onClick={() => setIsCreating(column.id)}
                    className="p-1 text-gray-600 hover:text-gray-800 rounded"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto">
              {isCreating === column.id && (
                <TaskCreateForm
                  onSubmit={(data) => handleCreateTask(column.id, data)}
                  onCancel={() => setIsCreating(null)}
                />
              )}

              {getTasksByStatus(column.id).map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onEdit={() => setSelectedTaskId(task.id)}
                  onDelete={() => onDeleteTask(task.id)}
                  onDragStart={handleDragStart}
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      {selectedTask && (
        <TaskModal
          task={selectedTask}
          onClose={() => setSelectedTaskId(null)}
          onUpdate={onUpdateTask}
          onCreateComment={onCreateComment}
        />
      )}
    </div>
  )
}

function TaskCreateForm({
  onSubmit,
  onCancel
}: {
  onSubmit: (data: Partial<Task>) => void
  onCancel: () => void
}) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'medium',
    assignedTo: [] as string[],
    startDate: '',
    endDate: ''
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.title.trim()) {
      onSubmit({
        ...formData,
        assignedTo: JSON.stringify(formData.assignedTo),
        startDate: formData.startDate ? new Date(formData.startDate) : undefined,
        endDate: formData.endDate ? new Date(formData.endDate) : undefined
      })
    }
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-3 shadow-sm">
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          placeholder="Task Title"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className="w-full text-black px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          autoFocus
        />
        <textarea
          placeholder="Task Description (Optional)"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="w-full text-black px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
          rows={2}
        />
        <select
          value={formData.priority}
          onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
          className="w-full text-black px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option className='text-black' value="low">Low Priority</option>
          <option className='text-black' value="medium">Medium Priority</option>
          <option className='text-black' value="high">High Priority</option>
          <option className='text-black' value="urgent">Urgent</option>
        </select>
        <input
          type="datetime-local"
          placeholder="Start Date"
          value={formData.startDate}
          onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
          className="w-full text-black px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <input
          type="datetime-local"
          placeholder="End Date"
          value={formData.endDate}
          onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
          className="w-full text-black px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <div className="flex gap-2">
          <button
            type="submit"
            className="flex-1 bg-blue-600 text-white py-2 px-3 rounded hover:bg-blue-700 transition-colors"
          >
            Create
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 bg-gray-100 text-gray-700 py-2 px-3 rounded hover:bg-gray-200 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

function TaskCard({
  task,
  onEdit,
  onDelete,
  onDragStart
}: {
  task: Task
  onEdit: () => void
  onDelete: () => void
  onDragStart: (e: React.DragEvent, task: Task) => void
}) {
  const assignedUsers = task.assignedTo ? JSON.parse(task.assignedTo) : []
  const tags = task.tags ? JSON.parse(task.tags) : []

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, task)}
      className="bg-white rounded-lg border border-gray-200 p-3 shadow-sm hover:shadow-md transition-shadow cursor-move group"
    >
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-medium text-gray-900 flex-1 pr-2">{task.title}</h4>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={onEdit}
            className="p-1 text-gray-400 hover:text-blue-600 rounded"
          >
            <Edit size={12} />
          </button>
          <button
            onClick={() => {
              if (confirm('Are you sure you want to delete this task?')) {
                onDelete()
              }
            }}
            className="p-1 text-gray-400 hover:text-red-600 rounded"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {task.description && (
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {task.description}
        </p>
      )}

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {tags.map((tag: string, index: number) => (
            <span
              key={index}
              className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-gray-500">
        <div className="flex items-center gap-2">
          <div className={`flex items-center gap-1 ${priorityColors[task.priority as keyof typeof priorityColors]}`}>
            <AlertCircle size={12} />
            {priorityLabels[task.priority as keyof typeof priorityLabels]}
          </div>
          
          {assignedUsers.length > 0 && (
            <div className="flex items-center gap-1">
              <User size={12} />
              {assignedUsers.length}
            </div>
          )}

          {task.comments && task.comments.length > 0 && (
            <div className="flex items-center gap-1">
              <MessageCircle size={12} />
              {task.comments.length}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1">
          <Calendar size={12} />
          {new Date(task.createdAt).toLocaleDateString('zh-CN')}
        </div>
      </div>
    </div>
  )
}
