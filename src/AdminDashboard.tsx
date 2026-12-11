import { useEffect, useState, type FormEvent } from 'react'
import { ArrowLeft, ArrowUpRight, Inbox, LogOut, RefreshCw, ShieldCheck } from 'lucide-react'
import './AdminDashboard.css'

const THEME_STORAGE_KEY = 'debisa-portfolio-theme'
const ACCENT_STORAGE_KEY = 'debisa-portfolio-accent'

type ContactMessage = {
  id: string
  name: string
  email: string
  message: string
  created_at: string
}

function AdminDashboard() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null)
  const [messages, setMessages] = useState<ContactMessage[]>([])
  const [loadingMessages, setLoadingMessages] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function loadMessages() {
    setLoadingMessages(true)
    setError('')
    try {
      const response = await fetch('/api/admin/messages', { cache: 'no-store' })
      if (!response.ok) throw new Error('Could not load messages.')
      const data = await response.json() as { messages: ContactMessage[] }
      setMessages(data.messages)
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Could not load messages.')
    } finally {
      setLoadingMessages(false)
    }
  }

  useEffect(() => {
    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY)
    const savedAccent = window.localStorage.getItem(ACCENT_STORAGE_KEY)
    if (savedTheme === 'daylight' || savedTheme === 'forest' || savedTheme === 'midnight') {
      document.documentElement.dataset.theme = savedTheme
    }
    if (savedAccent === 'coral' || savedAccent === 'emerald' || savedAccent === 'lime' || savedAccent === 'cyan') {
      document.documentElement.dataset.accent = savedAccent
    }
  }, [])

  useEffect(() => {
    let active = true
    fetch('/api/admin/session', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('Could not check the admin session.')
        return await response.json() as { authenticated: boolean }
      })
      .then((data) => {
        if (!active) return
        setAuthenticated(data.authenticated)
        if (data.authenticated) void loadMessages()
      })
      .catch(() => {
        if (active) {
          setAuthenticated(false)
          setError('Unable to connect to the portfolio API.')
        }
      })
    return () => { active = false }
  }, [])

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    const form = event.currentTarget
    const credentials = Object.fromEntries(new FormData(form).entries())
    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      })
      if (!response.ok) {
        const data = await response.json() as { error?: string }
        throw new Error(data.error ?? 'Sign in failed.')
      }
      setAuthenticated(true)
      form.reset()
      await loadMessages()
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Sign in failed.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' })
    setAuthenticated(false)
    setMessages([])
    setError('')
  }

  if (authenticated === null) {
    return <main className="admin-page"><p className="admin-loading">Checking secure session...</p></main>
  }

  if (!authenticated) {
    return <main className="admin-page">
      <a className="admin-back" href="/"><ArrowLeft size={16} /> Back to portfolio</a>
      <section className="admin-login">
        <div className="admin-lock"><ShieldCheck size={23} /></div>
        <p className="admin-kicker">PRIVATE WORKSPACE</p>
        <h1>Admin sign in</h1>
        <p className="admin-subtitle">Sign in to view messages sent through your portfolio.</p>
        <form onSubmit={handleLogin}>
          <label htmlFor="admin-username">Username</label>
          <input id="admin-username" name="username" type="text" autoComplete="username" required />
          <label htmlFor="admin-password">Password</label>
          <input id="admin-password" name="password" type="password" autoComplete="current-password" required />
          {error && <p className="admin-error" role="alert">{error}</p>}
          <button className="admin-primary" type="submit" disabled={submitting}>{submitting ? 'Signing in...' : 'Sign in'} <ArrowUpRight size={16} /></button>
        </form>
      </section>
    </main>
  }

  return <main className="admin-page admin-page--inbox">
    <header className="admin-header">
      <a className="admin-mark" href="/">
        <img className="admin-logo" src="/logo-debisa.jpg" alt="Debisa Daricha Daba logo" />
        <span>DD<i>.</i></span>
      </a>
      <div className="admin-header-actions"><a href="/">View portfolio <ArrowUpRight size={14} /></a><button type="button" onClick={handleLogout}><LogOut size={15} /> Sign out</button></div>
    </header>
    <section className="inbox-content">
      <div className="inbox-heading">
        <div><p className="admin-kicker">PRIVATE WORKSPACE</p><h1>Messages</h1><p>Contact form submissions sent to your portfolio.</p></div>
        <button className="refresh-button" type="button" onClick={() => void loadMessages()} disabled={loadingMessages} aria-label="Refresh messages" title="Refresh messages"><RefreshCw size={17} /></button>
      </div>
      {error && <p className="admin-error" role="alert">{error}</p>}
      {loadingMessages && messages.length === 0 ? <p className="inbox-status">Loading messages...</p> : messages.length === 0 ? <div className="inbox-empty"><Inbox size={25} /><h2>No messages yet</h2><p>Messages submitted through the portfolio contact form will appear here.</p></div> : <div className="message-list">
        {messages.map((message) => <article className="message-row" key={message.id}>
          <div className="message-avatar" aria-hidden="true">{message.name.trim().charAt(0).toUpperCase()}</div>
          <div className="message-content"><div className="message-topline"><h2>{message.name}</h2><time dateTime={message.created_at}>{new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(message.created_at))}</time></div>
            <a className="message-email" href={`mailto:${message.email}`}>{message.email}</a><p>{message.message}</p>
          </div>
          <a className="reply-link" href={`mailto:${message.email}?subject=Re%3A%20Portfolio%20message`} aria-label={`Reply to ${message.name}`}><ArrowUpRight size={17} /></a>
        </article>)}
      </div>}
      <p className="inbox-count">Showing {messages.length} {messages.length === 1 ? 'message' : 'messages'} (maximum 200)</p>
    </section>
  </main>
}

export default AdminDashboard