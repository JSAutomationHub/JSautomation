import { useEffect, useState, type FormEvent } from 'react'
import { supabase } from './supabase'

type Row = Record<string, any>
const tabs = ['inquiries', 'services', 'projects'] as const
type Tab = (typeof tabs)[number]

export default function Admin() {
  const [email, setEmail] = useState<string | null>(null)
  const [tab, setTab] = useState<Tab>('inquiries')
  const [rows, setRows] = useState<Row[]>([])
  const [edit, setEdit] = useState<Row | null>(null)
  const [query, setQuery] = useState('')
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setEmail(s?.user.email ?? null))
    return () => data.subscription.unsubscribe()
  }, [])
  async function load() {
    const { data, error } = await supabase.from(tab).select('*').order(tab === 'inquiries' ? 'created_at' : 'sort_order', { ascending: tab !== 'inquiries' })
    setRows(data ?? []); if (error) setMsg(error.message)
  }
  useEffect(() => { setRows([]); setEdit(null); setMsg(''); if (email) load() }, [tab, email])

  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const { error } = await supabase.auth.signInWithPassword({ email: String(f.get('email')), password: String(f.get('password')) })
    setMsg(error ? error.message : '')
  }
  // RLS silently skips rows for non-admins, so check that something actually changed.
  async function run(q: PromiseLike<{ data: unknown[] | null; error: { message: string } | null }>) {
    const { data, error } = await q
    setMsg(error ? error.message : data?.length ? 'Saved.' : 'Nothing changed. Is this account an admin?')
    if (!error && data?.length) { setEdit(null); load() }
  }
  function save(e: FormEvent) {
    e.preventDefault()
    const { id, ...row } = edit!
    run(id ? supabase.from(tab).update(row).eq('id', id).select() : supabase.from(tab).insert(row).select())
  }

  if (!email) return (
    <form onSubmit={login} className="mx-auto grid max-w-sm gap-4 px-6 py-20">
      <h1 className="text-3xl">Admin login</h1>
      <label>Email<input name="email" type="email" required className="field" /></label>
      <label>Password<input name="password" type="password" required className="field" /></label>
      <button className="btn b1">Log in</button><p role="status">{msg}</p>
    </form>
  )
  const shown = rows.filter(r => JSON.stringify(r).toLowerCase().includes(query.toLowerCase()))
  return (
    <main className="mx-auto max-w-4xl space-y-4 px-6 py-8">
      <div className="flex flex-wrap justify-between gap-3"><h1 className="text-3xl">Dashboard</h1><button onClick={() => supabase.auth.signOut()} className="underline">Log out {email}</button></div>
      <nav className="flex flex-wrap gap-2">{tabs.map(t => <button key={t} onClick={() => setTab(t)} className={'rounded-full border px-4 py-2 capitalize ' + (t === tab ? 'bg-white text-black' : '')}>{t}</button>)}</nav>
      <input aria-label="Search" placeholder="Search" value={query} onChange={e => setQuery(e.target.value)} className="field" />
      {tab !== 'inquiries' && <button className="btn b2" onClick={() => setEdit({ title: '', description: '', sort_order: rows.length + 1, published: false })}>Add new</button>}
      <p role="status">{msg}</p>
      {edit && (
        <form onSubmit={save} className="card grid gap-3">
          <label>Title<input required value={edit.title} onChange={e => setEdit({ ...edit, title: e.target.value })} className="field" /></label>
          <label>Description<textarea required value={edit.description} onChange={e => setEdit({ ...edit, description: e.target.value })} className="field" /></label>
          <label>Display order<input type="number" value={edit.sort_order} onChange={e => setEdit({ ...edit, sort_order: Number(e.target.value) })} className="field" /></label>
          <label><input type="checkbox" checked={edit.published} onChange={e => setEdit({ ...edit, published: e.target.checked })} /> Published</label>
          <div className="flex gap-4"><button className="btn b1">Save</button><button type="button" onClick={() => setEdit(null)}>Cancel</button></div>
        </form>
      )}
      {shown.map(r => (
        <article key={r.id} className="card">
          <h2 className="text-xl">{r.title ?? `${r.name} (${r.type})`}</h2>
          <p className="whitespace-pre-wrap">{r.description ?? r.message}</p>
          <p className="text-sm opacity-70">{tab === 'inquiries' ? `${r.contact} · ${new Date(r.created_at).toLocaleString()}` : r.published ? 'Published' : 'Draft'}</p>
          <div className="mt-2 flex gap-4 underline">
            {tab !== 'inquiries' && <button onClick={() => setEdit(r)}>Edit</button>}
            <button onClick={() => confirm('Delete this item?') && run(supabase.from(tab).delete().eq('id', r.id).select())}>Delete</button>
          </div>
        </article>
      ))}
    </main>
  )
}
