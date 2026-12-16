
import { useEffect, useState } from 'react'
import { getTodos, createTodo, deleteTodo, updateTodo } from '../services/todoService'
import type { Todo } from '../types/todo'

function TodosApi() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [newTitle, setNewTitle] = useState('')
  const [creating, setCreating] = useState(false)
  const [updatingId, setUpdatingId] = useState<number | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  useEffect(() => {
    const fetchTodos = async () => {
      try {
        setLoading(true)
        setError('')

        const data = await getTodos()
        setTodos(data.slice(0, 10))
      } catch {
        setError('Failed to fetch todos. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchTodos()
  }, [])

  const handleCreateTodo = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()

    if (!newTitle.trim()) return

    try {
      setCreating(true)
      setError('')

      const createdTodo = await createTodo({
        userId: 1,
        title: newTitle.trim(),
        completed: false,
      })

      setTodos((prevTodos) => [
        { ...createdTodo, id: Date.now() },
        ...prevTodos,
      ])

      setNewTitle('')
    } catch (err) {
      console.error('POST Error:', err)
      setError(err instanceof Error ? err.message : 'Failed to create todo.')
    } finally {
      setCreating(false)
    }
  }

  const handleUpdateTodo = async (todo: Todo) => {
    const updatedTitle = window.prompt('Enter updated todo title:', todo.title)

    if (!updatedTitle?.trim()) return

    try {
      setUpdatingId(todo.id)
      setError('')

      const updatedTodo = await updateTodo(todo.id, {
        title: updatedTitle.trim(),
      })

      setTodos((prevTodos) =>
        prevTodos.map((item) =>
          item.id === todo.id
            ? { ...item, ...updatedTodo, id: todo.id }
            : item,
        ),
      )
    } catch (err) {
      console.error('PUT Error:', err)
      setError(err instanceof Error ? err.message : 'Failed to update todo.')
    } finally {
      setUpdatingId(null)
    }
  }

  const handleDeleteTodo = async (id: number) => {
    try {
      setDeletingId(id)
      setError('')

      await deleteTodo(id)

      setTodos((prevTodos) =>
        prevTodos.filter((todo) => todo.id !== id),
      )
    } catch (err) {
      console.error('DELETE Error:', err)
      setError(err instanceof Error ? err.message : 'Failed to delete todo.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">
          API Integration
        </h1>
        <p className="mt-1 text-slate-400">
          Manage todos using Axios and JSONPlaceholder API.
        </p>
      </div>

      <form
        onSubmit={handleCreateTodo}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <input
          type="text"
          value={newTitle}
          onChange={(event) => setNewTitle(event.target.value)}
          placeholder="Enter a new todo..."
          className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white outline-none focus:border-blue-500"
        />

        <button
          type="submit"
          disabled={creating || !newTitle.trim()}
          className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {creating ? 'Adding...' : 'Add Todo'}
        </button>
      </form>

      {loading && (
        <p className="text-slate-300">Loading todos...</p>
      )}

      {error && (
        <p className="text-red-400">{error}</p>
      )}

      {!loading && (
        <div className="space-y-3">
          {todos.map((todo) => (
            <div
              key={todo.id}
              className="flex items-center justify-between rounded-xl border border-slate-700 bg-slate-900 p-4"
            >
              <span className="text-slate-200">{todo.title}</span>

              <span
                className={
                  todo.completed
                    ? 'text-sm text-green-400'
                    : 'text-sm text-yellow-400'
                }
              >
                {todo.completed ? 'Completed' : 'Pending'}
              </span>

              <button

                type="button"

                onClick={() => handleUpdateTodo(todo)}
                disabled={updatingId === todo.id || deletingId === todo.id}

                className="ml-4 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-blue-700"

              >

                {updatingId === todo.id ? 'Updating...' : 'Edit'}

              </button>


              <button

                type="button"

                onClick={() => handleDeleteTodo(todo.id)}
                disabled={deletingId === todo.id || updatingId === todo.id}
                className="ml-4 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-red-700"
              >
                {deletingId === todo.id ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default TodosApi














