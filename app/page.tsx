import Image from "next/image";

'use client'

import { useEffect, useState } from 'react'
import { Project } from '@/types'
import { ProjectList } from '@/components/ProjectList'
import { EnhancedTaskBoard } from '@/components/EnhancedTaskBoard'
import { useTaskManagement } from '@/hooks/useTaskManagement'
import { Wifi, WifiOff, Loader2 } from 'lucide-react'

export default function Home() {
  const {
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
    subscribeToProject,
    unsubscribeFromProject
  } = useTaskManagement()

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null)

  const selectedProject = selectedProjectId 
    ? projects.find(p => p.id === selectedProjectId) || null 
    : null

  useEffect(() => {
    fetchProjects()
  }, [])

  useEffect(() => {
    if (selectedProject) {
      subscribeToProject(selectedProject.id)
      return () => {
        unsubscribeFromProject(selectedProject.id)
      }
    }
  }, [selectedProject, subscribeToProject, unsubscribeFromProject])

  const handleSelectProject = (project: Project) => {
    if (selectedProject) {
      unsubscribeFromProject(selectedProject.id)
    }
    setSelectedProjectId(project.id)
  }

  if (loading && projects.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex items-center gap-3 text-gray-600">
          <Loader2 className="animate-spin" size={24} />
          <span>Loading...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Collaborative Task Management System</h1>
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
              isConnected 
                ? 'bg-green-100 text-green-800' 
                : 'bg-red-100 text-red-800'
            }`}>
              {isConnected ? (
                <>
                  <Wifi size={16} />
                  <span>Connected</span>
                </>
              ) : (
                <>
                  <WifiOff size={16} />
                  <span>Connecting...</span>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 mx-6 mt-4 rounded-lg">
          <p>Error: {error}</p>
        </div>
      )}

      <div className="flex-1 flex overflow-hidden">
        <ProjectList
          projects={projects}
          selectedProject={selectedProject || undefined}
          onCreateProject={createProject}
          onUpdateProject={updateProject}
          onDeleteProject={deleteProject}
          onSelectProject={handleSelectProject}
        />

        <div className="flex-1 flex items-center justify-center">
          {selectedProject ? (
            <EnhancedTaskBoard
              project={selectedProject}
              onCreateTask={createTask}
              onUpdateTask={updateTask}
              onDeleteTask={deleteTask}
              onCreateComment={createComment}
            />
          ) : (
            <div className="text-center text-gray-500">
              <div className="mb-4">
                <svg
                  className="mx-auto h-24 w-24 text-gray-300"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1}
                    d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Select a project</h3>
              <p className="text-gray-600 max-w-sm">
                Select a project from the left to view and manage tasks, or create a new project to get started.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
