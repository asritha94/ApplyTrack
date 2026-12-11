import { ArrowLeft, BriefcaseBusiness, Save } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import LoadingScreen from '../components/LoadingScreen'
import PageHeader from '../components/PageHeader'
import { useToast } from '../context/useToast'
import { applicationApi, getErrorMessage } from '../services/api'
import { getLocalDateInputValue, toDateInputValue } from '../utils/dates'

const initialForm = {
  companyName: '',
  jobRole: '',
  description: '',
  location: '',
  jobType: 'Full-time',
  workMode: 'Remote',
  applicationDate: getLocalDateInputValue(),
  status: 'Applied',
  jobUrl: '',
  salary: '',
  notes: '',
}

export default function ApplicationFormPage() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const { notify } = useToast()
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(editing)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!editing) return undefined
    let active = true
    applicationApi.get(id)
      .then(({ data }) => {
        if (!active) return
        const application = data.application
        setForm({
          companyName: application.companyName || '',
          jobRole: application.jobRole || '',
          description: application.description || '',
          location: application.location || '',
          jobType: application.jobType || initialForm.jobType,
          workMode: application.workMode || initialForm.workMode,
          applicationDate: toDateInputValue(application.applicationDate),
          status: application.status || initialForm.status,
          jobUrl: application.jobUrl || '',
          salary: application.salary || '',
          notes: application.notes || '',
        })
      })
      .catch((error) => {
        if (active) {
          notify(getErrorMessage(error), 'error')
          navigate('/applications')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [editing, id, navigate, notify])

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function submit(event) {
    event.preventDefault()
    setSaving(true)
    const payload = {
      ...form,
      salary: form.salary.trim(),
      jobUrl: form.jobUrl.trim(),
      applicationDate: form.applicationDate,
    }
    try {
      const { data } = editing
        ? await applicationApi.update(id, payload)
        : await applicationApi.create(payload)
      notify(editing ? 'Application updated.' : 'Application added.')
      navigate(`/applications/${data.application._id}`)
    } catch (error) {
      notify(getErrorMessage(error), 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingScreen label="Loading application..." />

  return (
    <div className="page-stack form-page">
      <Link to={editing ? `/applications/${id}` : '/applications'} className="back-link"><ArrowLeft size={16} /> {editing ? 'Back to application' : 'Back to applications'}</Link>
      <PageHeader
        eyebrow={editing ? 'UPDATE OPPORTUNITY' : 'NEW OPPORTUNITY'}
        title={editing ? 'Edit application' : 'Add an application'}
        description={editing ? 'Update the details and keep your tracker current.' : 'Capture the details now. You can update your progress anytime.'}
      />
      <form className="panel application-form" onSubmit={submit}>
        <div className="form-section">
          <div className="form-section__heading"><span className="form-section__icon"><BriefcaseBusiness size={17} /></span><div><h2>Role details</h2><p>Start with the company and position.</p></div></div>
          <div className="form-grid">
            <label className="field"><span>Company name <b>*</b></span><input required maxLength={120} value={form.companyName} onChange={(event) => update('companyName', event.target.value)} placeholder="e.g. Northwind Labs" /></label>
            <label className="field"><span>Job title <b>*</b></span><input required maxLength={120} value={form.jobRole} onChange={(event) => update('jobRole', event.target.value)} placeholder="e.g. Software Engineer Intern" /></label>
            <label className="field"><span>Location</span><input maxLength={200} value={form.location} onChange={(event) => update('location', event.target.value)} placeholder="e.g. Toronto, ON" /></label>
            <label className="field"><span>Job posting URL</span><input type="url" maxLength={2048} value={form.jobUrl} onChange={(event) => update('jobUrl', event.target.value)} placeholder="https://company.com/careers/..." /></label>
          </div>
          <label className="field field--spaced"><span>Job description</span><textarea rows={4} maxLength={5000} value={form.description} onChange={(event) => update('description', event.target.value)} placeholder="Add a few details about the role..." /></label>
        </div>
        <div className="form-section">
          <div className="form-section__heading"><span className="form-section__icon form-section__icon--blue"><Save size={17} /></span><div><h2>Application details</h2><p>Track how and when you applied.</p></div></div>
          <div className="form-grid form-grid--three">
            <label className="field"><span>Job type</span><select value={form.jobType} onChange={(event) => update('jobType', event.target.value)}><option>Full-time</option><option>Internship</option><option>Part-time</option></select></label>
            <label className="field"><span>Work mode</span><select value={form.workMode} onChange={(event) => update('workMode', event.target.value)}><option>Remote</option><option>Hybrid</option><option>On-site</option></select></label>
            <label className="field"><span>Status</span><select value={form.status} onChange={(event) => update('status', event.target.value)}><option>Applied</option><option>Under Review</option><option>Interview Scheduled</option><option>Selected</option><option>Rejected</option></select></label>
            <label className="field"><span>Application date</span><input type="date" required value={form.applicationDate} onChange={(event) => update('applicationDate', event.target.value)} /></label>
            <label className="field"><span>Salary range <small>Optional</small></span><input maxLength={120} value={form.salary} onChange={(event) => update('salary', event.target.value)} placeholder="e.g. $70k – $85k" /></label>
          </div>
        </div>
        <div className="form-section form-section--last">
          <div className="form-section__heading"><span className="form-section__icon form-section__icon--amber"><Save size={17} /></span><div><h2>Your notes</h2><p>Keep reminders, contacts, or follow-up details close.</p></div></div>
          <label className="field"><span>Notes</span><textarea rows={4} maxLength={5000} value={form.notes} onChange={(event) => update('notes', event.target.value)} placeholder="What should you remember about this opportunity?" /></label>
        </div>
        <div className="form-actions">
          <Link className="button button--secondary" to={editing ? `/applications/${id}` : '/applications'}>Cancel</Link>
          <button className="button button--primary" disabled={saving}>{saving ? 'Saving...' : editing ? 'Save changes' : 'Add application'} <ArrowLeft className="button-arrow" size={16} /></button>
        </div>
      </form>
    </div>
  )
}
