'use client'

import { useState, useEffect } from 'react'
import { Task, Comment } from '@/types'
import { X, Calendar, User, MessageCircle, Send, Edit, Save, XCircle } from 'lucide-react'

interface TaskModalProps {
  task: Task
  onClose: () => void
  onUpdate: (id: string, taskData: Partial<Task>) => Promise<void>
  onCreateComment: (commentData: any) => Promise<void>
}

export function TaskModal({ task, onClose, onUpdate, onCreateComment }: TaskModalProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState({
    title: task.title,
    description: task.description || '',
    status: task.status,
    priority: task.priority,
    assignedTo: task.assignedTo ? JSON.parse(task.assignedTo) : [],
    tags: task.tags ? JSON.parse(task.tags) : [],
    startDate: task.startDate ? new Date(task.startDate).toISOString().slice(0, 16) : '',
    endDate: task.endDate ? new Date(task.endDate).toISOString().slice(0, 16) : ''
  })
  const [newComment, setNewComment] = useState('')
  const [newTag, setNewTag] = useState('')
  const [newAssignee, setNewAssignee] = useState('')

  const handleSave = async () => {
    try {
      await onUpdate(task.id, {
        ...editData,
        assignedTo: JSON.stringify(editData.assignedTo),
        tags: JSON.stringify(editData.tags),
        startDate: editData.startDate ? new Date(editData.startDate) : undefined,
        endDate: editData.endDate ? new Date(editData.endDate) : undefined
      })
      setIsEditing(false)
    } catch (error) {
      console.error('Error updating task:', error)
    }
  }

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim()) return

    try {
      await onCreateComment({
        taskId: task.id,
        content: newComment,
        author: 'Current User'
      })
      setNewComment('')
    } catch (error) {
      console.error('Error creating comment:', error)
    }
  }

  const handleAddTag = () => {
    if (newTag.trim() && !editData.tags.includes(newTag.trim())) {
      setEditData({
        ...editData,
        tags: [...editData.tags, newTag.trim()]
      })
      setNewTag('')
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setEditData({
      ...editData,
      tags: editData.tags.filter(tag => tag !== tagToRemove)
    })
  }

  const handleAddAssignee = () => {
    if (newAssignee.trim() && !editData.assignedTo.includes(newAssignee.trim())) {
      setEditData({
        ...editData,
        assignedTo: [...editData.assignedTo, newAssignee.trim()]
      })
      setNewAssignee('')
    }
  }

  const handleRemoveAssignee = (assigneeToRemove: string) => {
    setEditData({
      ...editData,
      assignedTo: editData.assignedTo.filter(assignee => assignee !== assigneeToRemove)
    })
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            {isEditing ? (
              <input
                type="text"
                value={editData.title}
                onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                className="text-xl text-black font-semibold text-gray-900 bg-transparent border-b border-gray-300 focus:outline-none focus:border-blue-500"
              />
            ) : (
              <h2 className="text-xl font-semibold text-gray-900">{task.title}</h2>
            )}
          </div>
          <div className="flex items-center gap-2">
            {isEditing ? (
              <>
                <button
                  onClick={handleSave}
                  className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                >
                  <Save size={20} />
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                >
                  <XCircle size={20} />
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              >
                <Edit size={20} />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                {isEditing ? (
                  <textarea
                    value={editData.description}
                    onChange={(e) => setEditData({ ...editData, description: e.target.value })}
                    className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    rows={4}
                    placeholder="Add task description..."
                  />
                ) : (
                  <p className="text-gray-600 whitespace-pre-wrap">
                    {task.description || 'No description'}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  {isEditing ? (
                    <select
                      value={editData.status}
                      onChange={(e) => setEditData({ ...editData, status: e.target.value })}
                      className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option className='text-black' value="todo">Todo</option>
                      <option className='text-black' value="inProgress">In Progress</option>
                      <option className='text-black' value="done">Done</option>
                      <option className='text-black' value="blocked">Blocked</option>
                    </select>
                  ) : (
                    <span className="inline-flex px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                      {task.status === 'todo' && 'Todo'}
                      {task.status === 'inProgress' && 'In Progress'}
                      {task.status === 'done' && 'Done'}
                      {task.status === 'blocked' && 'Blocked'}
                    </span>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Priority</label>
                  {isEditing ? (
                    <select
                      value={editData.priority}
                      onChange={(e) => setEditData({ ...editData, priority: e.target.value })}
                      className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option className='text-black' value="low">Low</option>
                      <option className='text-black' value="medium">Medium</option>
                      <option className='text-black' value="high">High</option>
                      <option className='text-black' value="urgent">Urgent</option>
                    </select>
                  ) : (
                    <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                      task.priority === 'low' ? 'bg-gray-100 text-gray-800' :
                      task.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      task.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {task.priority === 'low' && 'Low'}
                      {task.priority === 'medium' && 'Medium'}
                      {task.priority === 'high' && 'High'}
                      {task.priority === 'urgent' && 'Urgent'}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
                  {isEditing ? (
                    <input
                      type="datetime-local"
                      value={editData.startDate}
                      onChange={(e) => setEditData({ ...editData, startDate: e.target.value })}
                      className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <p className="text-gray-600">
                      {task.startDate ? new Date(task.startDate).toLocaleString() : 'Not set'}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
                  {isEditing ? (
                    <input
                      type="datetime-local"
                      value={editData.endDate}
                      onChange={(e) => setEditData({ ...editData, endDate: e.target.value })}
                      className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  ) : (
                    <p className="text-gray-600">
                      {task.endDate ? new Date(task.endDate).toLocaleString() : 'Not set'}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Assigned To</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {editData.assignedTo.map((assignee: string, index: number) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                    >
                      <User size={12} />
                      {assignee}
                      {isEditing && (
                        <button
                          onClick={() => handleRemoveAssignee(assignee)}
                          className="ml-1 text-blue-600 hover:text-blue-800"
                        >
                          <X size={12} />
                        </button>
                      )}
                    </span>
                  ))}
                </div>
                {isEditing && (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newAssignee}
                      onChange={(e) => setNewAssignee(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddAssignee()}
                      placeholder="Add assignee..."
                      className="flex-1 px-3 py-2 text-black border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      onClick={handleAddAssignee}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Add
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Tags</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {editData.tags.map((tag: string, index: number) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm"
                    >
                      {tag}
                      {isEditing && (
                        <button
                          onClick={() => handleRemoveTag(tag)}
                          className="ml-1 text-green-600 hover:text-green-800"
                        >
                          <X size={12} />
                        </button>
                      )}
                    </span>
                  ))}
                </div>
                {isEditing && (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newTag}
                      onChange={(e) => setNewTag(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                      placeholder="Add tag..."
                      className="flex-1 text-black px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      onClick={handleAddTag}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                    >
                      Add
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-4 text-sm text-gray-500">
                <div className="flex items-center gap-1">
                  <Calendar size={16} />
                  Created at {new Date(task.createdAt).toLocaleString('en-US')}
                </div>
                <div className="flex items-center gap-1">
                  <Calendar size={16} />
                  Updated at {new Date(task.updatedAt).toLocaleString('en-US')}
                </div>
              </div>
            </div>
          </div>

          <div className="w-80 border-l border-gray-200 flex flex-col">
            <div className="p-4 border-b border-gray-200">
              <div className="flex items-center gap-2 mb-4">
                <MessageCircle size={20} className="text-gray-600" />
                <h3 className="font-medium text-gray-900">Comments</h3>
                <span className="text-sm text-gray-500">
                  ({task.comments?.length || 0})
                </span>
              </div>

              <form onSubmit={handleAddComment} className="space-y-3">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add comment..."
                  className="w-full text-black px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  rows={3}
                />
                <button
                  type="submit"
                  disabled={!newComment.trim()}
                  className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  <Send size={16} />
                  Send Comment
                </button>
              </form>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {task.comments && task.comments.length > 0 ? (
                task.comments.map((comment) => (
                  <div key={comment.id} className="bg-gray-50 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-900 text-sm">
                        {comment.author}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(comment.timestamp).toLocaleString('en-US')}
                      </span>
                    </div>
                    <p className="text-gray-700 text-sm whitespace-pre-wrap">
                      {comment.content}
                    </p>
                  </div>
                ))
              ) : (
                <div className="text-center text-gray-500 py-8">
                  <MessageCircle size={48} className="mx-auto mb-2 opacity-50" />
                  <p>No comments</p>
                  <p className="text-sm">Be the first to comment</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
