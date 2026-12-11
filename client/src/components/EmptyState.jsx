import { BriefcaseBusiness } from 'lucide-react'

export default function EmptyState({ title, message, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">
        <BriefcaseBusiness size={24} />
      </div>
      <h3>{title}</h3>
      <p>{message}</p>
      {action}
    </div>
  )
}
