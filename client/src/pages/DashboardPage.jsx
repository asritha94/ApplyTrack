import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  CircleCheck,
  Clock3,
  FileText,
  Plus,
  SearchCheck,
  Send,
  XCircle,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Link } from 'react-router-dom'
import ApplicationTable from '../components/ApplicationTable'
import EmptyState from '../components/EmptyState'
import LoadingScreen from '../components/LoadingScreen'
import PageHeader from '../components/PageHeader'
import { useToast } from '../context/useToast'
import { fetchAllApplications, getErrorMessage, interviewApi } from '../services/api'
import { formatCalendarDate } from '../utils/dates'

const statuses = ['Applied', 'Under Review', 'Interview Scheduled', 'Selected', 'Rejected']
const colors = ['#7c69e8', '#e9a23b', '#3996d6', '#35a37b', '#df6c76']
const statusIcons = [Send, Clock3, CalendarDays, CircleCheck, XCircle]

function monthLabel(date) {
  return formatCalendarDate(date, { month: 'short' })
}

function makeMonthlyActivity(applications) {
  const now = new Date()
  return Array.from({ length: 6 }, (_, index) => {
    const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + index, 1))
    const monthEnd = new Date(Date.UTC(monthStart.getUTCFullYear(), monthStart.getUTCMonth() + 1, 1))
    const count = applications.filter((application) => {
      const appliedAt = new Date(application.applicationDate)
      return appliedAt >= monthStart && appliedAt < monthEnd
    }).length
    return { month: monthLabel(monthStart), applications: count }
  })
}

export default function DashboardPage() {
  const [applications, setApplications] = useState([])
  const [interviews, setInterviews] = useState([])
  const [loading, setLoading] = useState(true)
  const { notify } = useToast()

  useEffect(() => {
    let active = true
    Promise.all([fetchAllApplications(), interviewApi.upcoming()])
      .then(([allApplications, interviewResponse]) => {
        if (!active) return
        setApplications(allApplications)
        setInterviews(interviewResponse.data.interviews.slice(0, 4))
      })
      .catch((error) => {
        if (active) notify(getErrorMessage(error), 'error')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [notify])

  const counts = useMemo(
    () => Object.fromEntries(statuses.map((status) => [
      status,
      applications.filter((application) => application.status === status).length,
    ])),
    [applications],
  )
  const chartData = useMemo(
    () => statuses.map((name) => ({ name, value: counts[name] || 0 })).filter((item) => item.value > 0),
    [counts],
  )
  const activity = useMemo(() => makeMonthlyActivity(applications), [applications])
  const recent = applications.slice(0, 5)
  const statCards = [
    { title: 'Total applications', value: applications.length, icon: BriefcaseBusiness, color: 'violet', note: 'Across your job search' },
    { title: 'Applied', value: counts.Applied || 0, icon: Send, color: 'blue', note: 'Waiting for a response' },
    { title: 'Under review', value: counts['Under Review'] || 0, icon: SearchCheck, color: 'amber', note: 'Being considered' },
    { title: 'Interviews', value: counts['Interview Scheduled'] || 0, icon: CalendarDays, color: 'cyan', note: 'Interview stage' },
    { title: 'Selected', value: counts.Selected || 0, icon: CircleCheck, color: 'green', note: 'Offers received' },
    { title: 'Rejected', value: counts.Rejected || 0, icon: XCircle, color: 'red', note: 'Closed applications' },
  ]

  if (loading) return <LoadingScreen label="Gathering your application stats..." />

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="YOUR JOB SEARCH AT A GLANCE"
        title="Good things take tracking."
        description="Here’s how your opportunities are moving along."
        actions={<Link className="button button--primary" to="/applications/new"><Plus size={17} /> Add application</Link>}
      />

      <section className="stats-grid" aria-label="Application statistics">
        {statCards.map(({ title, value, icon: Icon, color, note }, index) => (
          <article className="stat-card" key={title}>
            <div className="stat-card__top">
              <span className={`stat-icon stat-icon--${color}`}><Icon size={18} /></span>
              <span className="stat-card__index">0{index + 1}</span>
            </div>
            <div className="stat-card__value">{value}</div>
            <div className="stat-card__title">{title}</div>
            <div className="stat-card__note">{note}</div>
          </article>
        ))}
      </section>

      <section className="chart-grid">
        <article className="panel activity-panel">
          <div className="panel-heading">
            <div><h2>Application activity</h2><p>Your applications over the last 6 months</p></div>
            <span className="panel-heading__tag"><span /> Live data</span>
          </div>
          {applications.length === 0 ? (
            <div className="chart-empty">Add an application to see your activity here.</div>
          ) : (
            <div className="activity-chart">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={activity} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="activityFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7764df" stopOpacity={0.2} />
                      <stop offset="90%" stopColor="#7764df" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#eef0f5" vertical={false} />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#8b91a2', fontSize: 12 }} dy={10} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#8b91a2', fontSize: 12 }} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #eef0f5', boxShadow: '0 8px 24px #17213d12' }} />
                  <Area type="monotone" dataKey="applications" stroke="#7968e4" strokeWidth={2.5} fill="url(#activityFill)" activeDot={{ r: 5 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>

        <article className="panel status-panel">
          <div className="panel-heading">
            <div><h2>Application status</h2><p>Where your applications stand</p></div>
            <FileText size={18} className="panel-heading__icon" />
          </div>
          {chartData.length === 0 ? (
            <div className="chart-empty">Status breakdown will appear as you add applications.</div>
          ) : (
            <div className="status-chart-wrap">
              <div className="status-donut">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={chartData} dataKey="value" nameKey="name" innerRadius="72%" outerRadius="96%" paddingAngle={4} stroke="none">
                      {chartData.map((item) => <Cell key={item.name} fill={colors[statuses.indexOf(item.name)]} />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="donut-center"><strong>{applications.length}</strong><span>total</span></div>
              </div>
              <div className="status-legend">
                {statuses.map((status, index) => {
                  const Icon = statusIcons[index]
                  return (
                    <div className="status-legend__row" key={status}>
                      <span className="status-legend__label"><Icon size={14} color={colors[index]} />{status}</span>
                      <strong>{counts[status] || 0}</strong>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </article>
      </section>

      <section className="dashboard-bottom">
        <article className="panel recent-panel">
          <div className="panel-heading panel-heading--row">
            <div><h2>Recent applications</h2><p>Your latest opportunities</p></div>
            <Link className="text-link" to="/applications">View all <ArrowRight size={15} /></Link>
          </div>
          <ApplicationTable applications={recent} loading={false} compact />
        </article>

        <article className="panel upcoming-panel">
          <div className="panel-heading panel-heading--row">
            <div><h2>Coming up</h2><p>Your upcoming interviews</p></div>
            <Link className="icon-link" to="/interviews" aria-label="View interviews"><ArrowRight size={17} /></Link>
          </div>
          {interviews.length === 0 ? (
            <EmptyState title="Nothing on the calendar" message="Scheduled interviews will show up here." />
          ) : (
            <div className="upcoming-list">
              {interviews.map((interview) => (
                <div className="upcoming-item" key={interview._id}>
                  <div className="upcoming-date"><strong>{new Date(interview.interviewDate).getDate()}</strong><span>{monthLabel(new Date(interview.interviewDate))}</span></div>
                  <div className="upcoming-item__main">
                    <strong>{interview.interviewRound}</strong>
                    <span>{interview.jobApplicationId?.companyName || 'Application'} · {interview.interviewTime}</span>
                  </div>
                  <ArrowUpRight size={16} className="upcoming-item__arrow" />
                </div>
              ))}
            </div>
          )}
          {interviews.length > 0 && <Link className="upcoming-footer" to="/interviews">View interview schedule <ArrowRight size={15} /></Link>}
        </article>
      </section>
    </div>
  )
}
