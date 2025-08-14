export interface Project {
  id: string
  name: string
  description?: string
  metadata?: string
  createdAt: Date
  updatedAt: Date
  tasks?: Task[]
}

export interface Task {
  id: string
  projectId: string
  title: string
  status: string
  assignedTo?: string
  priority: string
  description?: string
  tags?: string
  customFields?: string
  dependencies?: string
  startDate?: Date
  endDate?: Date
  createdAt: Date
  updatedAt: Date
  project?: Project
  comments?: Comment[]
}

export interface Comment {
  id: string
  taskId: string
  content: string
  author: string
  timestamp: Date
  task?: Task
}

export interface WebSocketMessage {
  type: 'project_update' | 'task_update' | 'comment_update' | 'project_delete' | 'task_delete' | 'comment_delete'
  data: any
  projectId?: string
  taskId?: string
  commentId?: string
}

export interface TaskStatus {
  todo: string
  inProgress: string
  done: string
  blocked: string
}

export interface TaskPriority {
  low: string
  medium: string
  high: string
  urgent: string
}
