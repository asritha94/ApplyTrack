import { ChevronLeft, ChevronRight, Plus, Search, SlidersHorizontal } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ApplicationTable from '../components/ApplicationTable'
import PageHeader from '../components/PageHeader'
import { useToast } from '../context/useToast'
import { applicationApi, getErrorMessage } from '../services/api'

const statusOptions = ['Applied', 'Under Review', 'Interview Scheduled', 'Selected', 'Rejected']

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([])
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })
  const [filters, setFilters] = useState({ search: '', status: '', sort: 'desc' })
  const [loading, setLoading] = useState(true)
  const { notify } = useToast()

  const loadApplications = useCallback(async (page = 1) => {
    setLoading(true)
    try {
      const params = { page, limit: 10, sort: filters.sort }
      if (filters.search.trim()) params.search = filters.search.trim()
      if (filters.status) params.status = filters.status
      const { data } = await applicationApi.list(params)
      setApplications(data.applications)
      setPagination(data.pagination)
    } catch (error) {
      notify(getErrorMessage(error), 'error')
    } finally {
      setLoading(false)
    }
  }, [filters, notify])

  useEffect(() => {
    const timer = window.setTimeout(() => loadApplications(1), 250)
    return () => window.clearTimeout(timer)
  }, [loadApplications])

  async function deleteApplication(application) {
    if (!window.confirm(`Delete the ${application.jobRole} application at ${application.companyName}?`)) return
    try {
      await applicationApi.remove(application._id)
      notify('Application deleted.')
      const nextPage = applications.length === 1 && pagination.page > 1
        ? pagination.page - 1
        : pagination.page
      loadApplications(nextPage)
    } catch (error) {
      notify(getErrorMessage(error), 'error')
    }
  }

  const hasFilters = filters.search || filters.status

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="OPPORTUNITIES"
        title="My applications"
        description="Keep every opportunity organized and moving forward."
        actions={<Link className="button button--primary" to="/applications/new"><Plus size={17} /> Add application</Link>}
      />
      <section className="panel applications-panel">
        <div className="list-toolbar">
          <div className="list-toolbar__title">
            <div><h2>All applications</h2><p>{pagination.total} {pagination.total === 1 ? 'opportunity' : 'opportunities'} in your tracker</p></div>
          </div>
          <div className="list-controls">
            <label className="search-field">
              <Search size={17} />
              <input aria-label="Search company or role" placeholder="Search company or role..." value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} />
            </label>
            <label className="select-control">
              <SlidersHorizontal size={15} />
              <select aria-label="Filter by status" value={filters.status} onChange={(event) => setFilters({ ...filters, status: event.target.value })}>
                <option value="">All statuses</option>
                {statusOptions.map((status) => <option key={status}>{status}</option>)}
              </select>
            </label>
          </div>
        </div>
        {hasFilters && (
          <div className="active-filters">
            <span>Showing filtered results</span>
            <button type="button" onClick={() => setFilters({ ...filters, search: '', status: '' })}>Clear filters ×</button>
          </div>
        )}
        <ApplicationTable
          applications={applications}
          loading={loading}
          sort={filters.sort}
          onSort={() => setFilters({ ...filters, sort: filters.sort === 'desc' ? 'asc' : 'desc' })}
          onDelete={deleteApplication}
        />
        {pagination.pages > 1 && (
          <div className="pagination">
            <span>Page {pagination.page} of {pagination.pages}</span>
            <div>
              <button type="button" className="icon-button" disabled={pagination.page <= 1 || loading} onClick={() => loadApplications(pagination.page - 1)} aria-label="Previous page"><ChevronLeft size={18} /></button>
              <button type="button" className="icon-button" disabled={pagination.page >= pagination.pages || loading} onClick={() => loadApplications(pagination.page + 1)} aria-label="Next page"><ChevronRight size={18} /></button>
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
