import { useState, useEffect, useCallback } from 'react'
import { Project, Task, Comment, WebSocketMessage } from '@/types'
import { useWebSocket } from './useWebSocket'

export function useTaskManagement() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const wsUrl = typeof window !== 'undefined' 
    ? `ws://${window.location.host}/ws`
    : ''
  
  const { isConnected, lastMessage, subscribeToProject, unsubscribeFromProject } = useWebSocket(wsUrl)

  const handleWebSocketMessage = useCallback((message: WebSocketMessage) => {
    switch (message.type) {
      case 'project_update':
        setProjects(prev => {
          const existingIndex = prev.findIndex(p => p.id === message.data.id)
          if (existingIndex >= 0) {
            const updated = [...prev]
            updated[existingIndex] = message.data
            return updated
          } else {
            return [...prev, message.data]
          }
        })
        break

      case 'project_delete':
        setProjects(prev => prev.filter(p => p.id !== message.data.id))
        break

      case 'task_update':
        setProjects(prev => prev.map(project => {
          if (project.id === message.projectId) {
            const updatedTasks = project.tasks || []
            const existingIndex = updatedTasks.findIndex(t => t.id === message.data.id)
            
            if (existingIndex >= 0) {
              updatedTasks[existingIndex] = message.data
            } else {
              updatedTasks.push(message.data)
            }
            
            return { ...project, tasks: updatedTasks }
          }
          return project
        }))
        break

      case 'task_delete':
        setProjects(prev => prev.map(project => {
          if (project.id === message.projectId) {
            return {
              ...project,
              tasks: (project.tasks || []).filter(t => t.id !== message.data.id)
            }
          }
          return project
        }))
        break

      case 'comment_update':
        setProjects(prev => prev.map(project => {
          if (project.id === message.projectId) {
            const updatedTasks = (project.tasks || []).map(task => {
              if (task.id === message.taskId) {
                const updatedComments = task.comments || []
                const existingIndex = updatedComments.findIndex(c => c.id === message.data.id)
                
                if (existingIndex >= 0) {
                  updatedComments[existingIndex] = message.data
                } else {
                  updatedComments.push(message.data)
                }
                
                return { ...task, comments: updatedComments }
              }
              return task
            })
            
            return { ...project, tasks: updatedTasks }
          }
          return project
        }))
        break

      case 'comment_delete':
        setProjects(prev => prev.map(project => {
          if (project.id === message.projectId) {
            const updatedTasks = (project.tasks || []).map(task => {
              if (task.id === message.taskId) {
                return {
                  ...task,
                  comments: (task.comments || []).filter(c => c.id !== message.data.id)
                }
              }
              return task
            })
            
            return { ...project, tasks: updatedTasks }
          }
          return project
        }))
        break
    }
  }, [])

  useEffect(() => {
    if (lastMessage) {
      handleWebSocketMessage(lastMessage)
    }
  }, [lastMessage, handleWebSocketMessage])

  const fetchProjects = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch('/api/projects')
      if (!response.ok) throw new Error('Failed to fetch projects')
      const data = await response.json()
      setProjects(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setLoading(false)
    }
  }

  const createProject = async (projectData: Partial<Project>) => {
    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projectData)
      })
      if (!response.ok) throw new Error('Failed to create project')
      const newProject = await response.json()
      
      return newProject
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      throw err
    }
  }

  const updateProject = async (id: string, projectData: Partial<Project>) => {
    try {
      const response = await fetch(`/api/projects/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projectData)
      })
      if (!response.ok) throw new Error('Failed to update project')
      const updatedProject = await response.json()
      
      return updatedProject
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      throw err
    }
  }

  const deleteProject = async (id: string) => {
    try {
      const response = await fetch(`/api/projects/${id}`, {
        method: 'DELETE'
      })
      if (!response.ok) throw new Error('Failed to delete project')
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      throw err
    }
  }

  const createTask = async (taskData: Partial<Task>) => {
    try {
      const response = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData)
      })
      if (!response.ok) throw new Error('Failed to create task')
      const newTask = await response.json()
      
      return newTask
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      throw err
    }
  }

  const updateTask = async (id: string, taskData: Partial<Task>) => {
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(taskData)
      })
      if (!response.ok) throw new Error('Failed to update task')
      const updatedTask = await response.json()
      
      return updatedTask
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      throw err
    }
  }

  const deleteTask = async (id: string) => {
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE'
      })
      if (!response.ok) throw new Error('Failed to delete task')
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      throw err
    }
  }

  const createComment = async (commentData: Partial<Comment>) => {
    try {
      const response = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(commentData)
      })
      if (!response.ok) throw new Error('Failed to create comment')
      const newComment = await response.json()
      
      return newComment
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      throw err
    }
  }

  const updateComment = async (id: string, commentData: Partial<Comment>) => {
    try {
      const response = await fetch(`/api/comments/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(commentData)
      })
      if (!response.ok) throw new Error('Failed to update comment')
      const updatedComment = await response.json()
      
      return updatedComment
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      throw err
    }
  }

  const deleteComment = async (id: string) => {
    try {
      const response = await fetch(`/api/comments/${id}`, {
        method: 'DELETE'
      })
      if (!response.ok) throw new Error('Failed to delete comment')
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
      throw err
    }
  }

  return {
    projects,
    loading,
    error,
    isConnected,
    fetchProjects,
    createProject,
    updateProject,
    deleteProject,
    createTask,
    updateTask,
    deleteTask,
    createComment,
    updateComment,
    deleteComment,
    subscribeToProject,
    unsubscribeFromProject
  }
}
