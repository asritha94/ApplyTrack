import { ArrowRight, BriefcaseBusiness, CheckCircle2 } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { useToast } from '../context/useToast'
import { authApi, getErrorMessage } from '../services/api'

const currentYear = new Date().getFullYear()

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { acceptSession } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  async function submit(event) {
    event.preventDefault()
    setLoading(true)
    try {
      const { data } = await authApi.login(form)
      acceptSession(data)
      navigate('/', { replace: true })
    } catch (error) {
      notify(getErrorMessage(error), 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <Link className="brand auth-brand" to="/">
          <span className="brand__mark"><BriefcaseBusiness size={19} /></span>
          <span>apply<span className="brand__accent">track</span></span>
        </Link>
        <div className="auth-content">
          <div className="auth-content__eyebrow">WELCOME BACK</div>
          <h1>Good to see you again.</h1>
          <p>Sign in to pick up where you left off in your job search.</p>
          <form className="form-stack" onSubmit={submit}>
            <label className="field">
              <span>Email address</span>
              <input type="email" autoComplete="email" required maxLength={254} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" />
            </label>
            <label className="field">
              <span>Password</span>
              <input type="password" autoComplete="current-password" required maxLength={72} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Enter your password" />
            </label>
            <button className="button button--primary button--full" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'} <ArrowRight size={17} />
            </button>
          </form>
          <div className="auth-switch">New to ApplyTrack? <Link to="/register">Create an account</Link></div>
        </div>
        <div className="auth-footer">© {currentYear} ApplyTrack. Built for your next chapter.</div>
      </section>
      <aside className="auth-showcase">
        <div className="showcase-orb showcase-orb--one" />
        <div className="showcase-orb showcase-orb--two" />
        <div className="showcase-content">
          <span className="showcase-pill"><span /> YOUR CAREER, IN FOCUS</span>
          <h2>Every opportunity.<br />One clear path.</h2>
          <p>Bring your applications, interviews, and next steps together in one calm, organized space.</p>
          <div className="showcase-check"><CheckCircle2 size={18} /> A better way to manage your search</div>
        </div>
        <div className="showcase-decoration">A</div>
      </aside>
    </main>
  )
}
