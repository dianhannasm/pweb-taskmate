
import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const fetchTasks = async () => {
    try {
      setError('')
      const response = await fetch('/api/tasks')

      if (!response.ok) {
        throw new Error('Gagal mengambil daftar tugas.')
      }

      const data = await response.json()
      setTasks(data)
    } catch (err) {
      setError(err.message || 'Tidak dapat terhubung ke server.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [])

  const resetForm = () => {
    setTitle('')
    setDueDate('')
    setEditingId(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!title.trim() || !dueDate) {
      setError('Judul dan tanggal tenggat wajib diisi.')
      return
    }

    setSaving(true)
    setError('')
    setMessage('')

    try {
      const url = editingId
        ? `/api/tasks/${editingId}`
        : '/api/tasks'

      const response = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          dueDate,
        }),
      })

      if (!response.ok) {
        throw new Error('Gagal menyimpan tugas.')
      }

      const wasEditing = editingId !== null
      resetForm()
      await fetchTasks()
      setMessage(wasEditing ? 'Task berhasil diperbarui.' : 'Task berhasil ditambahkan.')
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan.')
    } finally {
      setSaving(false)
    }
  }

  const handleEdit = (task) => {
    setEditingId(task.id)
    setTitle(task.title)
    setDueDate(String(task.dueDate).slice(0, 10))
    setError('')
    setMessage('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus tugas ini?')) return

    try {
      setError('')
      setMessage('')

      const response = await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Gagal menghapus tugas.')
      }

      if (editingId === id) resetForm()

      await fetchTasks()
      setMessage('Task berhasil dihapus.')
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan.')
    }
  }

  const handleToggle = async (task) => {
    try {
      setError('')
      setMessage('')

      const response = await fetch(`/api/tasks/${task.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: task.title,
          dueDate: String(task.dueDate).slice(0, 10),
          completed: !task.completed,
        }),
      })

      if (!response.ok) {
        throw new Error('Gagal memperbarui status tugas.')
      }

      await fetchTasks()
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan.')
    }
  }

  const completedCount = tasks.filter((task) => task.completed).length
  const remainingCount = tasks.length - completedCount

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.completed
    if (filter === 'completed') return task.completed
    return true
  })

  const formatDate = (date) => {
    return new Date(`${String(date).slice(0, 10)}T00:00:00`).toLocaleDateString(
      'id-ID',
      {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      },
    )
  }

  return (
    <div className="app">
      <header>
        <h1>TaskMate</h1>
        <p>Organize your day, one task at a time.</p>
      </header>

      <main>
        <section className="task-form">
          <h2>{editingId ? 'Edit Task' : 'My Tasks'}</h2>

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              required
            />

            <button type="submit" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update Task' : 'Add Task'}
            </button>

            {editingId && (
              <button
                type="button"
                className="secondary-btn"
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </form>

          {message && <p className="message success">{message}</p>}
          {error && <p className="message error">{error}</p>}
        </section>

        <section className="task-list">
          <div className="list-header">
            <h2>Task List</h2>

            <div className="task-counts">
              <span>{tasks.length} total tasks</span>
              <span>{remainingCount} tasks remaining</span>
            </div>
          </div>

          <div className="filters">
            <button
              className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              Semua
            </button>

            <button
              className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
              onClick={() => setFilter('active')}
            >
              Aktif
            </button>

            <button
              className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
              onClick={() => setFilter('completed')}
            >
              Selesai
            </button>
          </div>

          <div id="task-container">
            {loading ? (
              <p className="empty-tasks">Loading tasks...</p>
            ) : filteredTasks.length === 0 ? (
              <p className="empty-tasks">Tidak ada task.</p>
            ) : (
              filteredTasks.map((task) => (
                <article
                  key={task.id}
                  className={`task-item ${task.completed ? 'completed' : ''}`}
                >
                  <input
                    type="checkbox"
                    className="task-checkbox"
                    checked={task.completed}
                    onChange={() => handleToggle(task)}
                    aria-label={`Tandai ${task.title} sebagai selesai`}
                  />

                  <div className="task-info">
                    <span className="task-title">{task.title}</span>

                    <div className="task-meta">
                      <span className="task-due">
                        Due: {formatDate(task.dueDate)}
                      </span>

                      <span className={task.completed ? 'status-done' : 'status-active'}>
                        {task.completed ? 'Completed' : 'Active'}
                      </span>
                    </div>
                  </div>

                  <div className="task-actions">
                    <button
                      className="edit-btn"
                      onClick={() => handleEdit(task)}
                    >
                      Edit
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => handleDelete(task.id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
