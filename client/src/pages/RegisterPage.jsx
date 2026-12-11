import { ArrowRight, BriefcaseBusiness } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import { useToast } from '../context/useToast'
import { authApi, getErrorMessage } from '../services/api'

const currentYear = new Date().getFullYear()

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { acceptSession } = useAuth()
  const { notify } = useToast()
  const navigate = useNavigate()

  async function submit(event) {
    event.preventDefault()
    setLoading(true)
    try {
      const { data } = await authApi.register(form)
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
          <div className="auth-content__eyebrow">START YOUR NEXT CHAPTER</div>
          <h1>Your search, made simpler.</h1>
          <p>Create an account and keep every opportunity moving forward.</p>
          <form className="form-stack" onSubmit={submit}>
            <label className="field">
              <span>Full name</span>
              <input type="text" autoComplete="name" required maxLength={100} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Taylor Morgan" />
            </label>
            <label className="field">
              <span>Email address</span>
              <input type="email" autoComplete="email" required maxLength={254} value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" />
            </label>
            <label className="field">
              <span>Password <small>At least 8 characters</small></span>
              <input type="password" autoComplete="new-password" required minLength={8} maxLength={72} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Create a secure password" />
            </label>
            <button className="button button--primary button--full" disabled={loading}>
              {loading ? 'Creating account...' : 'Create account'} <ArrowRight size={17} />
            </button>
          </form>
          <div className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></div>
        </div>
        <div className="auth-footer">© {currentYear} ApplyTrack. Built for your next chapter.</div>
      </section>
      <aside className="auth-showcase">
        <div className="showcase-orb showcase-orb--one" />
        <div className="showcase-orb showcase-orb--two" />
        <div className="showcase-content">
          <span className="showcase-pill"><span /> YOUR CAREER, IN FOCUS</span>
          <h2>Make room for<br />what’s next.</h2>
          <p>Less time juggling spreadsheets. More time preparing for the opportunities that matter.</p>
        </div>
        <div className="showcase-decoration">A</div>
      </aside>
    </main>
  )
}
