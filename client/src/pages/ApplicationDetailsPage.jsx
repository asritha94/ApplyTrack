import { ArrowLeft, CalendarDays, ExternalLink, MapPin, Pencil, Trash2 } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import LoadingScreen from '../components/LoadingScreen'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import { useToast } from '../context/useToast'
import { applicationApi, getErrorMessage } from '../services/api'
import { formatCalendarDate } from '../utils/dates'

function formatDate(value) {
  return value ? formatCalendarDate(value, { year: 'numeric', month: 'long', day: 'numeric' }) : '—'
}

export default function ApplicationDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { notify } = useToast()
  const [application, setApplication] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      const { data } = await applicationApi.get(id)
      setApplication(data.application)
    } catch (error) {
      notify(getErrorMessage(error), 'error')
      navigate('/applications')
    } finally {
      setLoading(false)
    }
  }, [id, navigate, notify])

  useEffect(() => {
    const timer = window.setTimeout(() => { void load() }, 0)
    return () => window.clearTimeout(timer)
  }, [load])

  async function deleteApplication() {
    if (!window.confirm(`Delete the application at ${application.companyName}?`)) return
    try {
      await applicationApi.remove(id)
      notify('Application deleted.')
      navigate('/applications')
    } catch (error) {
      notify(getErrorMessage(error), 'error')
    }
  }

  if (loading || !application) return <LoadingScreen label="Loading application..." />

  return (
    <div className="page-stack">
      <Link to="/applications" className="back-link"><ArrowLeft size={16} /> All applications</Link>
      <PageHeader
        eyebrow="APPLICATION DETAILS"
        title={application.jobRole}
        description={`${application.companyName}${application.location ? ` · ${application.location}` : ''}`}
        actions={
          <>
            <button className="button button--secondary" type="button" onClick={deleteApplication}><Trash2 size={16} /> Delete</button>
            <Link className="button button--primary" to={`/applications/${id}/edit`}><Pencil size={16} /> Edit application</Link>
          </>
        }
      />
      <div className="details-grid">
        <section className="panel details-main">
          <div className="details-company">
            <span className="company-logo company-logo--large">{application.companyName.slice(0, 1).toUpperCase()}</span>
            <div><h2>{application.companyName}</h2><span>{application.jobType} · {application.workMode}</span></div>
            <StatusBadge status={application.status} />
          </div>
          <div className="details-divider" />
          <div className="detail-meta">
            <div><CalendarDays size={16} /><span>Applied on</span><strong>{formatDate(application.applicationDate)}</strong></div>
            <div><MapPin size={16} /><span>Location</span><strong>{application.location || 'Not specified'}</strong></div>
          </div>
          <div className="details-section">
            <h3>About the role</h3>
            <p className="details-copy">{application.description || 'No job description has been added.'}</p>
          </div>
          <div className="details-section">
            <h3>Notes</h3>
            <p className="details-copy">{application.notes || 'No notes yet.'}</p>
          </div>
        </section>
        <aside className="details-side">
          <section className="panel details-side-card">
            <h3>Application info</h3>
            <div className="info-row"><span>Salary range</span><strong>{application.salary || 'Not listed'}</strong></div>
            <div className="info-row"><span>Work arrangement</span><strong>{application.workMode}</strong></div>
            <div className="info-row"><span>Last updated</span><strong>{formatDate(application.updatedAt)}</strong></div>
            {application.jobUrl && <a className="button button--secondary button--full info-link" href={application.jobUrl} target="_blank" rel="noreferrer">View job posting <ExternalLink size={16} /></a>}
          </section>
          <section className="details-tip"><strong>Keep the momentum</strong><p>Add an interview to your schedule when you hear back.</p><Link to="/interviews">Manage interviews <span>→</span></Link></section>
        </aside>
      </div>
    </div>
  )
}
