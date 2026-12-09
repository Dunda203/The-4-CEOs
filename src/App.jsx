import React, { useEffect, useMemo, useState } from 'react';
import { Plus, Check, Pencil, Trash2, Search, Users, X } from 'lucide-react';

const KEY = 'the-4-ceos-todos-v2';
const PEOPLE = ['Shared', 'Saidi', 'Stacy', 'Sam', 'Salma'];
const CATEGORIES = ['General', 'Strategy', 'Operations', 'Finance'];
const STARTER = [
  { id: '1', text: 'Define our shared weekly goal', completed: false, dueDate: '', category: 'Strategy', assignee: 'Shared' },
  { id: '2', text: 'Review team budget and milestones', completed: true, dueDate: '', category: 'Finance', assignee: 'Saidi' },
  { id: '3', text: 'Assign next action items to the team', completed: false, dueDate: '2026-12-10', category: 'Operations', assignee: 'Stacy' },
];

function readTasks() {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === null ? STARTER : JSON.parse(saved);
  } catch {
    return STARTER;
  }
}

export default function App() {
  const [tasks, setTasks] = useState(readTasks);
  const [text, setText] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [category, setCategory] = useState('General');
  const [assignee, setAssignee] = useState('Shared');
  const [filter, setFilter] = useState('all');
  const [member, setMember] = useState('All');
  const [area, setArea] = useState('All');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(tasks)); } catch {}
  }, [tasks]);

  const completed = tasks.filter(t => t.completed).length;
  const active = tasks.length - completed;
  const progress = tasks.length ? Math.round(completed / tasks.length * 100) : 0;

  const visible = useMemo(() => tasks.filter(t => {
    const statusOk = filter === 'all' || (filter === 'active' ? !t.completed : t.completed);
    return statusOk && (member === 'All' || (t.assignee || 'Shared') === member)
      && (area === 'All' || (t.category || 'General') === area)
      && t.text.toLowerCase().includes(query.trim().toLowerCase());
  }), [tasks, filter, member, area, query]);

  function addTask(e) {
    e.preventDefault();
    const value = text.trim();
    if (!value) return;
    setTasks(prev => [{ id: String(Date.now()), text: value, completed: false, dueDate, category, assignee }, ...prev]);
    setText(''); setDueDate(''); setCategory('General'); setAssignee('Shared');
  }
  function updateTask(id, patch) {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...patch } : t));
  }
  function saveEdit(e, task) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const value = String(data.get('task') || '').trim();
    if (value) updateTask(task.id, { text: value, dueDate: String(data.get('date') || '') });
    setEditing(null);
  }

  return <main className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/40 to-slate-100 px-4 py-10 text-slate-800">
    <section className="mx-auto max-w-2xl rounded-2xl border border-slate-200/80 bg-white/95 p-6 shadow-xl">
      <header className="mb-6">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600"><Users size={16}/> 4-member team workspace</span>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">{progress}% done</span>
        </div>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">The 4 CEO's</h1>
        <p className="mt-1 text-sm text-slate-500">Saidi, Stacy, Sam & Salma — building toward one shared goal.</p>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-600 transition-all" style={{width: progress + '%'}}/></div>
        <p className="mt-2 text-xs text-slate-400">{completed} of {tasks.length} tasks completed · {active} remaining</p>
      </header>

      <form onSubmit={addTask} className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <input value={text} onChange={e => setText(e.target.value)} placeholder="Add a team task..." aria-label="New task" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"/>
          <button disabled={!text.trim()} className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-40"><Plus size={17}/> Add task</button>
        </div>
        <div className="flex flex-wrap gap-2">
          <select value={assignee} onChange={e => setAssignee(e.target.value)} aria-label="Assign to" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">{PEOPLE.map(p => <option key={p}>{p}</option>)}</select>
          <select value={category} onChange={e => setCategory(e.target.value)} aria-label="Category" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm">{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select>
          <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} aria-label="Due date" className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"/>
        </div>
      </form>

      <div className="relative mt-6">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search team tasks..." aria-label="Search tasks" className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-9 text-sm outline-none focus:border-indigo-500"/>
        {query && <button onClick={() => setQuery('')} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"><X size={16}/></button>}
      </div>

      <div className="mt-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2"><span className="text-xs font-medium text-slate-400">Member:</span>{['All', ...PEOPLE].map(p => <button key={p} onClick={() => setMember(p)} className={'rounded-full px-3 py-1 text-xs ' + (member === p ? 'bg-slate-800 text-white' : 'bg-slate-100 text-slate-600')}>{p}</button>)}</div>
        <div className="flex flex-wrap items-center gap-2"><span className="text-xs font-medium text-slate-400">Area:</span>{['All', ...CATEGORIES].map(c => <button key={c} onClick={() => setArea(c)} className={'rounded-full px-3 py-1 text-xs ' + (area === c ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600')}>{c}</button>)}</div>
      </div>

      <ul className="mt-5 space-y-3">
        {visible.length === 0 ? <li className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-400">No matching tasks. Add a task or adjust your filters.</li> : visible.map(task => <li key={task.id} className="rounded-xl border border-slate-200 p-4">
          {editing === task.id ? <form onSubmit={e => saveEdit(e, task)} className="flex flex-wrap gap-2"><input name="task" defaultValue={task.text} required className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm"/><input name="date" type="date" defaultValue={task.dueDate || ''} className="rounded-lg border px-2 py-2 text-sm"/><button className="rounded-lg bg-indigo-600 px-3 py-2 text-sm text-white">Save</button><button type="button" onClick={() => setEditing(null)} className="rounded-lg bg-slate-100 px-3 py-2 text-sm">Cancel</button></form> : <div className="flex items-start gap-3">
            <button onClick={() => updateTask(task.id, {completed: !task.completed})} aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'} className={'mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ' + (task.completed ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300 text-transparent hover:border-indigo-500') }><Check size={14}/></button>
            <div className="min-w-0 flex-1"><p className={'text-sm font-medium ' + (task.completed ? 'text-slate-400 line-through' : 'text-slate-800')}>{task.text}</p><div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500"><span className="rounded-full bg-slate-100 px-2 py-1">{task.assignee || 'Shared'}</span><span className="rounded-full bg-indigo-50 px-2 py-1 text-indigo-700">{task.category || 'General'}</span>{task.dueDate && <span className="rounded-full bg-amber-50 px-2 py-1 text-amber-700">Due {task.dueDate}</span>}</div></div>
            <button onClick={() => setEditing(task.id)} aria-label="Edit task" className="rounded-lg p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600"><Pencil size={15}/></button>
            <button onClick={() => setTasks(prev => prev.filter(t => t.id !== task.id))} aria-label="Delete task" className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={15}/></button>
          </div>}
        </li>)}
      </ul>
      <footer className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
        <span>{active} {active === 1 ? 'task' : 'tasks'} left</span>
        <div className="flex gap-1 rounded-lg bg-slate-100 p-1">{['all', 'active', 'completed'].map(f => <button key={f} onClick={() => setFilter(f)} className={'rounded-md px-3 py-1.5 capitalize ' + (filter === f ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-600')}>{f}</button>)}</div>
        <button onClick={() => setTasks(prev => prev.filter(t => !t.completed))} disabled={!completed} className="font-medium hover:text-rose-600 disabled:opacity-40">Clear completed</button>
      </footer>
      <p className="mt-4 text-center text-xs text-slate-400">Tasks are saved in this browser on this device.</p>
    </section>
  </main>;
}
