import { CalendarDays, Clock3, ExternalLink, Pencil, Plus, Trash2, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import EmptyState from '../components/EmptyState'
import LoadingScreen from '../components/LoadingScreen'
import PageHeader from '../components/PageHeader'
import { useToast } from '../context/useToast'
import { fetchAllApplications, getErrorMessage, interviewApi } from '../services/api'
import { formatCalendarDate, toDateInputValue } from '../utils/dates'

const blankInterview = {
  jobApplicationId: '',
  interviewRound: '',
  interviewDate: '',
  interviewTime: '09:00',
  meetingLink: '',
  preparationNotes: '',
}

function formattedDate(value) {
  return formatCalendarDate(value, { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' })
}

function InterviewDialog({ interview, applications, onClose, onSaved }) {
  const [form, setForm] = useState(interview ? {
    jobApplicationId: interview.jobApplicationId?._id || interview.jobApplicationId,
    interviewRound: interview.interviewRound,
    interviewDate: toDateInputValue(interview.interviewDate),
    interviewTime: interview.interviewTime,
    meetingLink: interview.meetingLink || '',
    preparationNotes: interview.preparationNotes || '',
  } : {
    ...blankInterview,
    jobApplicationId: applications[0]?._id || '',
  })
  const [saving, setSaving] = useState(false)
  const { notify } = useToast()

  async function submit(event) {
    event.preventDefault()
    setSaving(true)
    try {
      const payload = {
        ...form,
        interviewDate: form.interviewDate,
      }
      if (interview) await interviewApi.update(interview._id, payload)
      else await interviewApi.create(payload)
      notify(interview ? 'Interview updated.' : 'Interview added.')
      onSaved()
    } catch (error) {
      notify(getErrorMessage(error), 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="dialog" role="dialog" aria-modal="true" aria-labelledby="interview-dialog-title">
        <div className="dialog__heading">
          <div><span className="page-header__eyebrow">{interview ? 'UPDATE YOUR SCHEDULE' : 'PLAN AHEAD'}</span><h2 id="interview-dialog-title">{interview ? 'Edit interview' : 'Schedule an interview'}</h2></div>
          <button type="button" className="icon-button" aria-label="Close dialog" onClick={onClose}><X size={19} /></button>
        </div>
        {applications.length === 0 ? (
          <EmptyState title="Add an application first" message="Interviews need to be linked to one of your tracked applications." />
        ) : (
          <form className="form-stack" onSubmit={submit}>
            <label className="field"><span>Application <b>*</b></span><select required value={form.jobApplicationId} onChange={(event) => setForm({ ...form, jobApplicationId: event.target.value })}>{applications.map((application) => <option key={application._id} value={application._id}>{application.companyName} — {application.jobRole}</option>)}</select></label>
            <label className="field"><span>Interview round <b>*</b></span><input required maxLength={120} value={form.interviewRound} onChange={(event) => setForm({ ...form, interviewRound: event.target.value })} placeholder="e.g. Recruiter screen" /></label>
            <div className="form-grid">
              <label className="field"><span>Date <b>*</b></span><input type="date" required value={form.interviewDate} onChange={(event) => setForm({ ...form, interviewDate: event.target.value })} /></label>
              <label className="field"><span>Time <b>*</b></span><input type="time" required value={form.interviewTime} onChange={(event) => setForm({ ...form, interviewTime: event.target.value })} /></label>
            </div>
            <label className="field"><span>Meeting link</span><input type="url" maxLength={2048} value={form.meetingLink} onChange={(event) => setForm({ ...form, meetingLink: event.target.value })} placeholder="https://meet.example.com/..." /></label>
            <label className="field"><span>Preparation notes</span><textarea rows={3} maxLength={5000} value={form.preparationNotes} onChange={(event) => setForm({ ...form, preparationNotes: event.target.value })} placeholder="Topics to review, questions to ask..." /></label>
            <div className="form-actions"><button type="button" className="button button--secondary" onClick={onClose}>Cancel</button><button className="button button--primary" disabled={saving}>{saving ? 'Saving...' : interview ? 'Save changes' : 'Add interview'}</button></div>
          </form>
        )}
      </section>
    </div>
  )
}

export default function InterviewsPage() {
  const [interviews, setInterviews] = useState([])
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [dialog, setDialog] = useState(null)
  const { notify } = useToast()

  const load = useCallback(async () => {
    try {
      const [interviewResponse, allApplications] = await Promise.all([
        interviewApi.list(),
        fetchAllApplications(),
      ])
      setInterviews(interviewResponse.data.interviews)
      setApplications(allApplications)
    } catch (error) {
      notify(getErrorMessage(error), 'error')
    } finally {
      setLoading(false)
    }
  }, [notify])

  useEffect(() => {
    const timer = window.setTimeout(() => { void load() }, 0)
    return () => window.clearTimeout(timer)
  }, [load])

  async function remove(interview) {
    if (!window.confirm(`Delete the ${interview.interviewRound} interview?`)) return
    try {
      await interviewApi.remove(interview._id)
      notify('Interview deleted.')
      load()
    } catch (error) {
      notify(getErrorMessage(error), 'error')
    }
  }

  if (loading) return <LoadingScreen label="Loading your interview schedule..." />

  const sorted = [...interviews].sort((a, b) => new Date(a.interviewDate) - new Date(b.interviewDate))

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="YOUR NEXT CONVERSATION"
        title="Interview schedule"
        description="Prepare with confidence. Keep every conversation in view."
        actions={<button className="button button--primary" type="button" onClick={() => setDialog({ type: 'create' })}><Plus size={17} /> Schedule interview</button>}
      />
      <section className="interview-summary">
        <div className="interview-summary__icon"><CalendarDays size={20} /></div>
        <div><strong>{interviews.length} {interviews.length === 1 ? 'interview' : 'interviews'} scheduled</strong><span>All your interview details and preparation notes, together.</span></div>
      </section>
      {sorted.length === 0 ? (
        <section className="panel interview-empty">
          <EmptyState title="Your schedule is clear" message="When you land an interview, add it here to keep the details and prep notes handy." action={<button className="button button--primary" type="button" onClick={() => setDialog({ type: 'create' })}><Plus size={16} /> Schedule interview</button>} />
        </section>
      ) : (
        <section className="interview-list">
          {sorted.map((interview) => (
            <article className="panel interview-card" key={interview._id}>
              <div className="interview-date">
                <span>{formatCalendarDate(interview.interviewDate, { month: 'short' })}</span>
                <strong>{new Date(interview.interviewDate).getUTCDate()}</strong>
                <small>{new Date(interview.interviewDate).getUTCFullYear()}</small>
              </div>
              <div className="interview-card__body">
                <div className="interview-card__top">
                  <div><h2>{interview.interviewRound}</h2><p>{interview.jobApplicationId?.companyName || 'Application'} <span>·</span> {interview.jobApplicationId?.jobRole || ''}</p></div>
                  <div className="interview-card__actions">
                    <button className="icon-button" type="button" aria-label="Edit interview" onClick={() => setDialog({ type: 'edit', interview })}><Pencil size={16} /></button>
                    <button className="icon-button" type="button" aria-label="Delete interview" onClick={() => remove(interview)}><Trash2 size={16} /></button>
                  </div>
                </div>
                <div className="interview-card__meta"><span><Clock3 size={15} />{interview.interviewTime}</span><span><CalendarDays size={15} />{formattedDate(interview.interviewDate)}</span>{interview.meetingLink && <a href={interview.meetingLink} target="_blank" rel="noreferrer"><ExternalLink size={14} />Join meeting</a>}</div>
                {interview.preparationNotes && <div className="prep-note"><strong>Preparation notes</strong><p>{interview.preparationNotes}</p></div>}
              </div>
            </article>
          ))}
        </section>
      )}
      {dialog && <InterviewDialog interview={dialog.interview} applications={applications} onClose={() => setDialog(null)} onSaved={() => { setDialog(null); load() }} />}
    </div>
  )
}
