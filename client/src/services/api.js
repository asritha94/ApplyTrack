import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('applytrack_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isAuthSubmission = /\/auth\/(login|register)$/.test(error.config?.url || '')
    if (error.response?.status === 401 && !isAuthSubmission) {
      localStorage.removeItem('applytrack_token')
      window.dispatchEvent(new Event('applytrack:unauthorized'))
    }
    return Promise.reject(error)
  },
)

export function getErrorMessage(error) {
  if (error.response?.data?.error?.message) {
    return error.response.data.error.message
  }
  if (error.code === 'ECONNABORTED') {
    return 'The server took too long to respond. Please try again.'
  }
  if (!error.response) {
    return 'Could not reach the ApplyTrack server. Check that the backend is running.'
  }
  return 'Something went wrong. Please try again.'
}

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
}

export const applicationApi = {
  list: (params) => api.get('/applications', { params }),
  get: (id) => api.get(`/applications/${id}`),
  create: (data) => api.post('/applications', data),
  update: (id, data) => api.patch(`/applications/${id}`, data),
  updateStatus: (id, status) =>
    api.patch(`/applications/${id}/status`, { status }),
  remove: (id) => api.delete(`/applications/${id}`),
}

export const interviewApi = {
  list: () => api.get('/interviews'),
  upcoming: () => api.get('/interviews/upcoming'),
  get: (id) => api.get(`/interviews/${id}`),
  create: (data) => api.post('/interviews', data),
  update: (id, data) => api.patch(`/interviews/${id}`, data),
  remove: (id) => api.delete(`/interviews/${id}`),
}

export async function fetchAllApplications() {
  const limit = 100
  const firstPage = await applicationApi.list({ page: 1, limit })
  const applications = [...firstPage.data.applications]
  for (let page = 2; page <= firstPage.data.pagination.pages; page += 1) {
    const { data } = await applicationApi.list({ page, limit })
    applications.push(...data.applications)
  }
  return applications
}
