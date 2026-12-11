import { ArrowDown, ArrowUp, ArrowUpDown, ExternalLink, MoreHorizontal } from 'lucide-react'
import { Link } from 'react-router-dom'
import StatusBadge from './StatusBadge'
import EmptyState from './EmptyState'
import { formatCalendarDate } from '../utils/dates'

function formatDate(value) {
  if (!value) return '—'
  return formatCalendarDate(value, { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function ApplicationTable({
  applications,
  loading,
  sort,
  onSort,
  onDelete,
  compact = false,
}) {
  if (!loading && applications.length === 0) {
    return (
      <EmptyState
        title="No applications yet"
        message="Add your first role to start tracking your job search."
        action={<Link className="button button--primary" to="/applications/new">Add application</Link>}
      />
    )
  }

  return (
    <div className="table-scroll">
      <table className="applications-table">
        <thead>
          <tr>
            <th>COMPANY / ROLE</th>
            <th>JOB TYPE</th>
            <th>STATUS</th>
            <th>
              <button type="button" className="table-sort" onClick={onSort}>
                APPLIED DATE
                {sort === 'asc' ? <ArrowUp size={13} /> : sort === 'desc' ? <ArrowDown size={13} /> : <ArrowUpDown size={13} />}
              </button>
            </th>
            {!compact && <th>LOCATION</th>}
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {loading && applications.length === 0 ? (
            <tr><td className="table-loading" colSpan={compact ? 5 : 6}>Loading applications...</td></tr>
          ) : applications.map((application) => (
            <tr key={application._id}>
              <td>
                <Link className="company-cell" to={`/applications/${application._id}`}>
                  <span className="company-logo">{application.companyName?.slice(0, 1).toUpperCase()}</span>
                  <span>
                    <strong>{application.companyName}</strong>
                    <small>{application.jobRole}</small>
                  </span>
                </Link>
              </td>
              <td><span className="table-muted">{application.jobType}</span></td>
              <td><StatusBadge status={application.status} /></td>
              <td><span className="table-muted">{formatDate(application.applicationDate)}</span></td>
              {!compact && <td><span className="table-muted">{application.location || '—'}</span></td>}
              <td>
                <div className="table-actions">
                  {application.jobUrl && (
                    <a className="icon-button" href={application.jobUrl} target="_blank" rel="noreferrer" aria-label="Open job posting">
                      <ExternalLink size={16} />
                    </a>
                  )}
                  {!compact && onDelete && (
                    <button className="icon-button" type="button" aria-label={`Delete ${application.companyName} application`} onClick={() => onDelete(application)}>
                      <MoreHorizontal size={18} />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
