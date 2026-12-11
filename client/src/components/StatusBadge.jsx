const statusClass = {
  Applied: 'applied',
  'Under Review': 'review',
  'Interview Scheduled': 'interview',
  Selected: 'selected',
  Rejected: 'rejected',
}

export default function StatusBadge({ status }) {
  return (
    <span className={`status-badge status-badge--${statusClass[status] || 'default'}`}>
      <span className="status-badge__dot" />
      {status}
    </span>
  )
}
