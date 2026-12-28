import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Folder,
  Flag,
  Pencil,
  X,
  MessageSquare,
  Send,
  Trash2,
  History,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import Card from '../components/ui/Card'
import { useToast } from '../context/ToastContext'
import { useAuth } from '../hooks/useAuth'
import {
  getTaskById,
  updateTask,
  getTaskComments,
  createTaskComment,
  deleteTaskComment,
  getTaskActivity,
} from '../services/taskService'
import type { Task } from '../types/task'
import type { TaskComment, TaskActivity } from '../types/taskComment'

function TaskDetails() {
  const { id } = useParams<{ id: string }>()
  const { showToast } = useToast()
  const { user } = useAuth()

  const [task, setTask] = useState<Task | null>(null)
  const [comments, setComments] = useState<TaskComment[]>([])
  const [activities, setActivities] = useState<TaskActivity[]>([])
  const [commentContent, setCommentContent] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingComments, setIsLoadingComments] = useState(true)
  const [isLoadingActivity, setIsLoadingActivity] = useState(true)
  const [isSubmittingComment, setIsSubmittingComment] = useState(false)
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const [formData, setFormData] = useState({
    title: '',
    category: '',
    status: 'Pending' as Task['status'],
    priority: 'Medium' as Task['priority'],
    dueDate: '',
  })

  useEffect(() => {
    let isActive = true

    const loadTask = async () => {
      if (!id) {
        setError('Invalid task ID.')
        setIsLoading(false)
        setIsLoadingComments(false)
        setIsLoadingActivity(false)
        return
      }

      try {
        const result = await getTaskById(id)

        if (!isActive) return

        setTask(result)
        setError('')

        const [commentsResult, activityResult] = await Promise.allSettled([
          getTaskComments(id),
          getTaskActivity(id),
        ])

        if (!isActive) return

        if (commentsResult.status === 'fulfilled') {
          setComments(commentsResult.value)
        } else {
          showToast('Unable to load task comments.', 'error')
        }

        if (activityResult.status === 'fulfilled') {
          setActivities(activityResult.value)
        } else {
          showToast('Unable to load activity history.', 'error')
        }
      } catch {
        if (isActive) {
          setError('Unable to load this task. It may not exist or you may not have access.')
        }
      } finally {
        if (isActive) {
          setIsLoading(false)
          setIsLoadingComments(false)
          setIsLoadingActivity(false)
        }
      }
    }

    loadTask()

    return () => {
      isActive = false
    }
  }, [id, showToast])

  const refreshActivity = async () => {
    if (!id) return

    try {
      const result = await getTaskActivity(id)
      setActivities(result)
    } catch {
      showToast('Unable to refresh activity history.', 'error')
    }
  }

  const handleEditClick = () => {
    if (!task) return

    setFormData({
      title: task.title,
      category: task.category,
      status: task.status,
      priority: task.priority,
      dueDate:
        task.dueDate && task.dueDate !== 'No due date'
          ? task.dueDate.slice(0, 10)
          : '',
    })

    setIsEditing(true)
  }

  const handleUpdateTask = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!id || !formData.title.trim() || isSaving) return

    setIsSaving(true)

    try {
      const updatedTask = await updateTask(id, {
        ...formData,
        title: formData.title.trim(),
      })

      setTask(updatedTask)
      setIsEditing(false)
      showToast('Task updated successfully.')
      await refreshActivity()
    } catch {
      showToast('Unable to update task. Please try again.', 'error')
    } finally {
      setIsSaving(false)
    }
  }

  const handleAddComment = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const content = commentContent.trim()

    if (!id || !content || content.length > 1000 || isSubmittingComment) return

    setIsSubmittingComment(true)

    try {
      const newComment = await createTaskComment(id, content)
      setComments((previous) => [...previous, newComment])
      setCommentContent('')
      showToast('Comment added successfully.')
      await refreshActivity()
    } catch {
      showToast('Unable to add comment. Please try again.', 'error')
    } finally {
      setIsSubmittingComment(false)
    }
  }

  const handleDeleteComment = async (commentId: string) => {
    if (!id || deletingCommentId) return

    setDeletingCommentId(commentId)

    try {
      await deleteTaskComment(id, commentId)
      setComments((previous) =>
        previous.filter((comment) => comment.id !== commentId),
      )
      showToast('Comment deleted successfully.')
      await refreshActivity()
    } catch {
      showToast('Unable to delete comment. Please try again.', 'error')
    } finally {
      setDeletingCommentId(null)
    }
  }

  const formatDate = (value?: string) => {
    if (!value || value === 'No due date') return 'Not available'

    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return 'Not available'

    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const formatDateTime = (value: string) => {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return 'Unknown date'

    return date.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    })
  }

  const statusColor = task?.status === 'Completed'
    ? 'text-emerald-400 bg-emerald-500/10'
    : task?.status === 'In Progress'
      ? 'text-blue-400 bg-blue-500/10'
      : 'text-amber-400 bg-amber-500/10'

  const priorityColor = task?.priority === 'High'
    ? 'text-red-400'
    : task?.priority === 'Medium'
      ? 'text-amber-400'
      : 'text-slate-400'

  if (isLoading) {
    return <p className="py-12 text-center text-sm text-blue-400">Loading task details...</p>
  }

  if (error || !task) {
    return (
      <Card>
        <div className="space-y-4 text-center">
          <p className="text-sm text-red-400">{error || 'Task not found.'}</p>
          <Link
            to="/tasks"
            className="inline-flex items-center rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 transition hover:border-blue-500 hover:text-blue-400"
          >
            <ArrowLeft size={16} className="mr-2" />
            Back to Tasks
          </Link>
        </div>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      <Link to="/tasks" className="inline-flex items-center text-sm text-slate-400 transition hover:text-white">
        <ArrowLeft size={16} className="mr-2" />
        Back to Tasks
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-blue-400">Task Details</p>
          <h2 className="mt-1 text-2xl font-bold text-white">{task.title}</h2>
          <p className="mt-2 text-sm text-slate-400">Review the information and progress of this task.</p>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={handleEditClick}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500"
          >
            <Pencil size={16} />
            Edit Task
          </button>
        )}
      </div>

      {isEditing && (
        <Card title="Edit Task" description="Update the task information below.">
          <form onSubmit={handleUpdateTask} className="space-y-5">
            <div>
              <label htmlFor="edit-title" className="mb-2 block text-sm text-slate-300">
                Task Title
              </label>
              <input
                id="edit-title"
                type="text"
                required
                value={formData.title}
                onChange={(event) => setFormData({ ...formData, title: event.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label htmlFor="edit-category" className="mb-2 block text-sm text-slate-300">
                Category
              </label>
              <input
                id="edit-category"
                type="text"
                required
                value={formData.category}
                onChange={(event) => setFormData({ ...formData, category: event.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="edit-status" className="mb-2 block text-sm text-slate-300">
                  Status
                </label>
                <select
                  id="edit-status"
                  value={formData.status}
                  onChange={(event) => setFormData({ ...formData, status: event.target.value as Task['status'] })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                >
                  <option value="Pending">Pending</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div>
                <label htmlFor="edit-priority" className="mb-2 block text-sm text-slate-300">
                  Priority
                </label>
                <select
                  id="edit-priority"
                  value={formData.priority}
                  onChange={(event) => setFormData({ ...formData, priority: event.target.value as Task['priority'] })}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="edit-due-date" className="mb-2 block text-sm text-slate-300">
                Due Date
              </label>
              <input
                id="edit-due-date"
                type="date"
                value={formData.dueDate}
                onChange={(event) => setFormData({ ...formData, dueDate: event.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={isSaving || !formData.title.trim()}
                className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>

              <button
                type="button"
                disabled={isSaving}
                onClick={() => setIsEditing(false)}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-2.5 text-sm text-slate-300 transition hover:border-slate-500 disabled:opacity-50"
              >
                <X size={16} />
                Cancel
              </button>
            </div>
          </form>
        </Card>
      )}

      <Card title="Overview" description="Task information and current progress.">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <p className="mb-2 flex items-center gap-2 text-sm text-slate-400">
              <Folder size={16} /> Category
            </p>
            <p className="font-medium text-white">{task.category}</p>
          </div>

          <div>
            <p className="mb-2 text-sm text-slate-400">Status</p>
            <span className={`inline-flex rounded-full px-3 py-1 text-sm font-medium ${statusColor}`}>
              {task.status}
            </span>
          </div>

          <div>
            <p className="mb-2 flex items-center gap-2 text-sm text-slate-400">
              <Flag size={16} /> Priority
            </p>
            <p className={`font-medium ${priorityColor}`}>{task.priority}</p>
          </div>

          <div>
            <p className="mb-2 flex items-center gap-2 text-sm text-slate-400">
              <CalendarDays size={16} /> Due Date
            </p>
            <p className="font-medium text-white">{formatDate(task.dueDate)}</p>
          </div>
        </div>
      </Card>

      <Card title="Comments" description="Discuss this task and share updates.">
        <form onSubmit={handleAddComment} className="space-y-3">
          <label htmlFor="task-comment" className="block text-sm text-slate-300">
            Add a comment
          </label>
          <textarea
            id="task-comment"
            rows={3}
            maxLength={1000}
            value={commentContent}
            onChange={(event) => setCommentContent(event.target.value)}
            placeholder="Write your comment..."
            className="w-full resize-y rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              {commentContent.length}/1000 characters
            </span>
            <button
              type="submit"
              disabled={isSubmittingComment || !commentContent.trim() || commentContent.length > 1000}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send size={15} />
              {isSubmittingComment ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>

        <div className="mt-6 space-y-4 border-t border-slate-800 pt-5">
          {isLoadingComments ? (
            <p className="text-sm text-slate-400">Loading comments...</p>
          ) : comments.length === 0 ? (
            <div className="py-4 text-center">
              <MessageSquare className="mx-auto mb-2 text-slate-500" size={24} />
              <p className="text-sm text-slate-400">No comments yet. Start the conversation.</p>
            </div>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="flex items-start justify-between gap-4 rounded-lg bg-slate-800/40 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-white">{comment.user.name}</span>
                    <span className="text-xs text-slate-500">{formatDateTime(comment.createdAt)}</span>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-300">{comment.content}</p>
                </div>
                {comment.user.id === user?.id && (
                  <button
                    type="button"
                    aria-label={`Delete comment by ${comment.user.name}`}
                    title="Delete comment"
                    disabled={deletingCommentId === comment.id}
                    onClick={() => handleDeleteComment(comment.id)}
                    className="rounded-lg p-2 text-slate-500 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </Card>

      <Card title="Activity History" description="A chronological record of task changes and comments.">
        {isLoadingActivity ? (
          <p className="text-sm text-slate-400">Loading activity history...</p>
        ) : activities.length === 0 ? (
          <div className="py-4 text-center">
            <History className="mx-auto mb-2 text-slate-500" size={24} />
            <p className="text-sm text-slate-400">No activity recorded yet.</p>
          </div>
        ) : (
          <div className="relative space-y-5 border-l border-slate-700 pl-5">
            {activities.map((activity) => (
              <div key={activity.id} className="relative">
                <span className="absolute -left-[25px] top-1 h-2.5 w-2.5 rounded-full border-2 border-blue-400 bg-slate-900" />
                <p className="text-sm font-medium text-white">{activity.description}</p>
                <p className="mt-1 text-xs text-slate-400">
                  {activity.user.name} · {formatDateTime(activity.createdAt)}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card title="Activity Information" description="Task creation and last update dates.">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <p className="mb-2 flex items-center gap-2 text-sm text-slate-400">
              <Clock size={16} /> Created
            </p>
            <p className="text-sm text-white">{formatDate(task.createdAt)}</p>
          </div>

          <div>
            <p className="mb-2 flex items-center gap-2 text-sm text-slate-400">
              <Clock size={16} /> Last Updated
            </p>
            <p className="text-sm text-white">{formatDate(task.updatedAt)}</p>
          </div>
        </div>
      </Card>
    </div>
  )
}

export default TaskDetails
