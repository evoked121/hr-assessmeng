'use client'

import { useState } from 'react'
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, useDraggable, useDroppable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { Project, Task } from '@/types'
import { Plus, Calendar, User, MessageCircle, Edit, Trash2, AlertCircle, LayoutGrid, BarChart3 } from 'lucide-react'
import { TaskModal } from './TaskModal'
import { GanttView } from './GanttView'

interface EnhancedTaskBoardProps {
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

export function EnhancedTaskBoard({
  project,
  onCreateTask,
  onUpdateTask,
  onDeleteTask,
  onCreateComment
}: EnhancedTaskBoardProps) {
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null)
  const [isCreating, setIsCreating] = useState<string | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [viewMode, setViewMode] = useState<'kanban' | 'gantt'>('kanban')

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

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    
    if (!over) {
      setActiveId(null)
      return
    }

    const taskId = active.id as string
    const newStatus = over.id as string
    const task = project.tasks?.find(t => t.id === taskId)
    
    if (task && task.status !== newStatus) {
      await onUpdateTask(task.id, { status: newStatus })
    }
    
    setActiveId(null)
  }

  const activeTask = activeId ? project.tasks?.find(t => t.id === activeId) : null

  return (
    <div className="flex-1 p-6 bg-gray-50">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{project.name}</h1>
            {project.description && (
              <p className="text-gray-600">{project.description}</p>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('kanban')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                viewMode === 'kanban' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              <LayoutGrid size={16} />
              Kanban
            </button>
            <button
              onClick={() => setViewMode('gantt')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                viewMode === 'gantt' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
              }`}
            >
              <BarChart3 size={16} />
              Gantt
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'gantt' ? (
        <GanttView project={project} onUpdateTask={onUpdateTask} />
      ) : (
        <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-4 gap-6 h-full">
            {statusColumns.map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                tasks={getTasksByStatus(column.id)}
                isCreating={isCreating === column.id}
                onCreateTask={(taskData) => handleCreateTask(column.id, taskData)}
                onCancelCreate={() => setIsCreating(null)}
                onStartCreate={() => setIsCreating(column.id)}
                onEditTask={setSelectedTaskId}
                onDeleteTask={onDeleteTask}
              />
            ))}
          </div>
          
          <DragOverlay>
            {activeTask ? (
              <TaskCard
                task={activeTask}
                onEdit={() => {}}
                onDelete={() => {}}
                isDragging
              />
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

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

interface KanbanColumnProps {
  column: { id: string; title: string; color: string }
  tasks: Task[]
  isCreating: boolean
  onCreateTask: (taskData: Partial<Task>) => void
  onCancelCreate: () => void
  onStartCreate: () => void
  onEditTask: (taskId: string) => void
  onDeleteTask: (taskId: string) => Promise<void>
}

function KanbanColumn({
  column,
  tasks,
  isCreating,
  onCreateTask,
  onCancelCreate,
  onStartCreate,
  onEditTask,
  onDeleteTask
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  })

  return (
    <div className="flex flex-col">
      <div className={`${column.color} rounded-lg p-3 mb-4`}>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-800">{column.title}</h3>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">{tasks.length}</span>
            <button
              onClick={onStartCreate}
              className="p-1 text-gray-600 hover:text-gray-800 rounded"
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
      </div>

      <div 
        ref={setNodeRef}
        className={`flex-1 space-y-3 overflow-y-auto min-h-32 p-2 rounded-lg transition-colors ${
          isOver ? 'bg-blue-50 border-2 border-blue-300 border-dashed' : ''
        }`}
      >
        {isCreating && (
          <TaskCreateForm
            onSubmit={onCreateTask}
            onCancel={onCancelCreate}
          />
        )}

        {tasks.map((task) => (
          <DraggableTaskCard
            key={task.id}
            task={task}
            onEdit={() => onEditTask(task.id)}
            onDelete={() => onDeleteTask(task.id)}
          />
        ))}
      </div>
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

interface TaskCardProps {
  task: Task
  onEdit: () => void
  onDelete: () => void
  isDragging?: boolean
}

function DraggableTaskCard({ task, onEdit, onDelete }: Omit<TaskCardProps, 'isDragging'>) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
  })

  const style = {
    transform: CSS.Translate.toString(transform),
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`bg-white rounded-lg border border-gray-200 p-3 shadow-sm hover:shadow-md transition-shadow group ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      <TaskCardContent task={task} onEdit={onEdit} onDelete={onDelete} dragHandleProps={{ ...listeners, ...attributes }} />
    </div>
  )
}

function TaskCard({ task, onEdit, onDelete, isDragging = false }: TaskCardProps) {
  return (
    <div
      className={`bg-white rounded-lg border border-gray-200 p-3 shadow-sm hover:shadow-md transition-shadow group ${
        isDragging ? 'opacity-50' : ''
      }`}
    >
      <TaskCardContent task={task} onEdit={onEdit} onDelete={onDelete} />
    </div>
  )
}

function TaskCardContent({ task, onEdit, onDelete, dragHandleProps }: Omit<TaskCardProps, 'isDragging'> & { dragHandleProps?: any }) {
  const assignedUsers = task.assignedTo ? JSON.parse(task.assignedTo) : []
  const tags = task.tags ? JSON.parse(task.tags) : []

  return (
    <>
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center flex-1 pr-2">
          {dragHandleProps && (
            <div
              {...dragHandleProps}
              className="cursor-move p-1 text-gray-400 hover:text-gray-600 mr-2"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 9h6v6h-6z"/>
                <path d="M21 9h-6v6h6z"/>
                <path d="M9 21h6v-6h-6z"/>
                <path d="M21 21h-6v-6h6z"/>
                <path d="M3 9h6v6H3z"/>
                <path d="M3 21h6v-6H3z"/>
                <path d="M9 3h6v6H9z"/>
                <path d="M21 3h-6v6h6z"/>
                <path d="M3 3h6v6H3z"/>
              </svg>
            </div>
          )}
          <h4 className="font-medium text-gray-900">{task.title}</h4>
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              onEdit();
            }}
            onMouseDown={(e) => e.stopPropagation()}
            className="p-1 text-gray-400 hover:text-blue-600 rounded z-10 relative"
          >
            <Edit size={12} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              if (confirm('Are you sure you want to delete this task?')) {
                onDelete()
              }
            }}
            onMouseDown={(e) => e.stopPropagation()}
            className="p-1 text-gray-400 hover:text-red-600 rounded z-10 relative"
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

      {(task.startDate || task.endDate) && (
        <div className="text-xs text-gray-500 mb-2">
          {task.startDate && (
            <div>Start: {new Date(task.startDate).toLocaleDateString()}</div>
          )}
          {task.endDate && (
            <div>End: {new Date(task.endDate).toLocaleDateString()}</div>
          )}
        </div>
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
          {new Date(task.createdAt).toLocaleDateString()}
        </div>
      </div>
    </>
  )
}
