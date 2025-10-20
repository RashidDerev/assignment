import React, { useEffect, useMemo, useState } from 'react'
import { apiList, apiCreate, apiUpdate, apiDelete } from './api'

const STATUSES = [
  { value: 'pending', label: 'Pending' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
]

function StatusBadge({ status }) {
  const map = {
    pending: 'border-amber-400 text-amber-700',
    in_progress: 'border-sky-400 text-sky-700',
    done: 'border-emerald-400 text-emerald-700',
  }
  return <span className={['badge', map[status]].join(' ')}>{status}</span>
}

function TaskForm({ onCreate, isBusy }) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('pending')

  const submit = async (e) => {
    e.preventDefault()
    if (!title.trim()) return
    await onCreate({ title: title.trim(), description: description.trim() || null, status })
    setTitle('')
    setDescription('')
    setStatus('pending')
  }

  return (
    <form onSubmit={submit} className="card space-y-3">
      <h2 className="text-lg font-semibold">Новая задача</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm text-slate-600">Title</span>
          <input className="w-full mt-1 rounded-xl border border-slate-300 px-3 py-2"
                 value={title} onChange={e => setTitle(e.target.value)} placeholder="Например: починить баг" />
        </label>
        <label className="block">
          <span className="text-sm text-slate-600">Status</span>
          <select className="w-full mt-1 rounded-xl border border-slate-300 px-3 py-2"
                  value={status} onChange={e => setStatus(e.target.value)}>
            {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </label>
        <label className="block sm:col-span-2">
          <span className="text-sm text-slate-600">Description</span>
          <textarea rows="3" className="w-full mt-1 rounded-xl border border-slate-300 px-3 py-2"
                    value={description} onChange={e => setDescription(e.target.value)}
                    placeholder="Краткое описание..."></textarea>
        </label>
      </div>
      <div className="flex gap-2">
        <button type="submit" className="btn btn-primary" disabled={isBusy}>Добавить</button>
        <button type="reset" className="btn btn-outline" onClick={() => {setTitle(''); setDescription(''); setStatus('pending')}}>Сбросить</button>
      </div>
    </form>
  )
}

function TaskItem({ task, onToggle, onDelete, onQuickStatus }) {
  const nextStatus = useMemo(() => {
    if (task.status === 'pending') return 'in_progress'
    if (task.status === 'in_progress') return 'done'
    return 'pending'
  }, [task.status])

  return (
    <div className="card flex items-start justify-between gap-3">
      <div>
        <div className="flex items-center gap-2">
          <h3 className="font-semibold">{task.title}</h3>
          <StatusBadge status={task.status} />
        </div>
        {task.description && <p className="text-sm text-slate-600 mt-1">{task.description}</p>}
        <p className="text-xs text-slate-400 mt-1">Создано: {new Date(task.created_at).toLocaleString()}</p>
      </div>
      <div className="flex gap-2">
        <button className="btn btn-outline" onClick={() => onQuickStatus(task.id, nextStatus)}>
          В {nextStatus.replace('_', ' ')}
        </button>
        <button className="btn btn-outline" onClick={() => onToggle(task.id)}>
          Редактировать статус
        </button>
        <button className="btn" style={{border:'1px solid #ef4444', color:'#ef4444'}} onClick={() => onDelete(task.id)}>
          Удалить
        </button>
      </div>
    </div>
  )
}

export default function App() {
  const [items, setItems] = useState([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = async (status='') => {
    setLoading(true)
    setError('')
    try {
      const data = await apiList(status || undefined)
      setItems(data)
    } catch (e) {
      setError(e.message || 'Ошибка загрузки')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load(filter) }, [filter])

  const onCreate = async (payload) => {
    setBusy(true); setError('')
    try {
      await apiCreate(payload)
      await load(filter)
    } catch (e) {
      setError(e.message || 'Ошибка добавления')
    } finally {
      setBusy(false)
    }
  }

  const onDelete = async (id) => {
    setBusy(true); setError('')
    try {
      await apiDelete(id)
      await load(filter)
    } catch (e) {
      setError(e.message || 'Ошибка удаления')
    } finally {
      setBusy(false)
    }
  }

  const onQuickStatus = async (id, status) => {
    setBusy(true); setError('')
    try {
      await apiUpdate(id, { status })
      await load(filter)
    } catch (e) {
      setError(e.message || 'Ошибка обновления статуса')
    } finally {
      setBusy(false)
    }
  }

  const onToggle = async (id) => {
    const current = items.find(x => x.id === id)
    if (!current) return
    const next = current.status === 'pending' ? 'in_progress' : current.status === 'in_progress' ? 'done' : 'pending'
    await onQuickStatus(id, next)
  }

  return (
    <div className="mx-auto max-w-4xl p-4 space-y-4">
      <header className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold">Tasks</h1>
        <div className="flex gap-2">
          <select className="rounded-xl border border-slate-300 px-3 py-2"
                  value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="">Все</option>
            {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          <button className="btn btn-outline" onClick={() => load(filter)}>Обновить</button>
        </div>
      </header>

      {error && <div className="card border border-red-300 text-red-700">{error}</div>}

      <TaskForm onCreate={onCreate} isBusy={busy} />

      <section className="space-y-3">
        {loading ? (
          <div className="card animate-pulse">Загрузка...</div>
        ) : items.length === 0 ? (
          <div className="card text-slate-600">Пока задач нет</div>
        ) : (
          items.map(task => (
            <TaskItem key={task.id} task={task} onToggle={onToggle} onDelete={onDelete} onQuickStatus={onQuickStatus}/>
          ))
        )}
      </section>

      <footer className="text-center text-xs text-slate-500 py-6">
        SPA React + Vite + Tailwind · API FastAPI/SQLite
      </footer>
    </div>
  )
}
