const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000'

let onUnauthorized: (() => void) | null = null

export function setOnUnauthorized(cb: (() => void) | null) {
  onUnauthorized = cb
}

function getToken(): string | null {
  if (typeof window === 'undefined') return null
  return localStorage.getItem('token')
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken()

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  })

  if (res.status === 401 && onUnauthorized) {
    onUnauthorized()
    throw new ApiError('Sesión expirada', 401)
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: 'Error en la solicitud' }))
    throw new ApiError(error.message || error.error || 'Error en la solicitud', res.status)
  }

  return res.json()
}

export const api = {
  auth: {
    login: (data: { email: string; password: string }) =>
      request<{ access_token: string; user: any }>('/api/auth/login', { method: 'POST', body: JSON.stringify(data) }),
    register: (data: { name: string; email: string; password: string; organizationName: string }) =>
      request<{ access_token: string; user: any }>('/api/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    me: () => request<any>('/api/auth/me'),
  },

  organizations: {
    list: () => request<any[]>('/api/organizations'),
    get: (id: string) => request<any>(`/api/organizations/${id}`),
    create: (data: { name: string; plan?: string }) =>
      request<any>('/api/organizations', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) =>
      request<any>(`/api/organizations/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    getStats: (id: string) => request<any>(`/api/organizations/${id}/stats`),
    getMembers: (id: string) => request<any[]>(`/api/organizations/${id}/members`),
    addMember: (id: string, data: { userId: string; role: string }) =>
      request<any>(`/api/organizations/${id}/members`, { method: 'POST', body: JSON.stringify(data) }),
    updateMemberRole: (id: string, data: { userId: string; role: string }) =>
      request<any>(`/api/organizations/${id}/members`, { method: 'PATCH', body: JSON.stringify(data) }),
    removeMember: (id: string, memberId: string) =>
      request<void>(`/api/organizations/${id}/members/${memberId}`, { method: 'DELETE' }),
  },

  projects: {
    list: (organizationId: string) => request<any[]>(`/api/projects?organizationId=${organizationId}`),
    get: (id: string) => request<any>(`/api/projects/${id}`),
    create: (data: { organizationId: string; name: string; description?: string }) =>
      request<any>('/api/projects', { method: 'POST', body: JSON.stringify(data) }),
    update: (id: string, data: any) =>
      request<any>(`/api/projects/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
    updateStatus: (id: string, status: string) =>
      request<any>(`/api/projects/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    delete: (id: string) => request<void>(`/api/projects/${id}`, { method: 'DELETE' }),
    getStats: (organizationId: string) => request<any>(`/api/projects/stats?organizationId=${organizationId}`),
  },

  requirements: {
    list: (projectId: string) => request<any[]>(`/api/requirements/project/${projectId}`),
    get: (id: string) => request<any>(`/api/requirements/${id}`),
    create: (data: { projectId: string; content: string }) =>
      request<any>('/api/requirements', { method: 'POST', body: JSON.stringify(data) }),
    createBatch: (projectId: string, contents: string[]) =>
      request<any[]>('/api/requirements/batch', { method: 'POST', body: JSON.stringify({ projectId, contents }) }),
    updateAnalysis: (id: string, analysisResult: string) =>
      request<any>(`/api/requirements/${id}/analysis`, { method: 'PATCH', body: JSON.stringify({ analysisResult }) }),
    getSummary: (projectId: string) => request<any>(`/api/requirements/project/${projectId}/summary`),
    getLatestAnalysis: (projectId: string) => request<any>(`/api/requirements/project/${projectId}/latest-analysis`),
  },

  conversations: {
    get: (projectId: string) => request<any>(`/api/conversations/project/${projectId}`),
    create: (projectId: string) =>
      request<any>('/api/conversations', { method: 'POST', body: JSON.stringify({ projectId }) }),
    sendMessage: (conversationId: string, role: string, content: string) =>
      request<any>(`/api/conversations/${conversationId}/messages`, {
        method: 'POST',
        body: JSON.stringify({ role, content }),
      }),
  },

  architectures: {
    list: (projectId: string) => request<any[]>(`/api/architectures/project/${projectId}`),
    get: (id: string) => request<any>(`/api/architectures/${id}`),
    create: (data: any) => request<any>('/api/architectures', { method: 'POST', body: JSON.stringify(data) }),
    latest: (projectId: string) => request<any>(`/api/architectures/project/${projectId}/latest`),
    selected: (projectId: string) => request<any>(`/api/architectures/project/${projectId}/selected`),
    select: (id: string) => request<any>(`/api/architectures/${id}/select`, { method: 'POST' }),
    compare: (projectId: string, versionA: number, versionB: number) =>
      request<any>(`/api/architectures/compare?projectId=${projectId}&versionA=${versionA}&versionB=${versionB}`),
  },

  risks: {
    list: (projectId: string) => request<any[]>(`/api/risks/project/${projectId}`),
    create: (data: any) => request<any>('/api/risks', { method: 'POST', body: JSON.stringify(data) }),
  },

  costEstimates: {
    list: (projectId: string) => request<any[]>(`/api/cost-estimates/project/${projectId}`),
    get: (id: string) => request<any>(`/api/cost-estimates/${id}`),
    create: (data: any) => request<any>('/api/cost-estimates', { method: 'POST', body: JSON.stringify(data) }),
  },

  reports: {
    list: (projectId: string) => request<any[]>(`/api/reports/project/${projectId}`),
    get: (id: string) => request<any>(`/api/reports/${id}`),
    create: (data: { projectId: string; content: string }) =>
      request<any>('/api/reports', { method: 'POST', body: JSON.stringify(data) }),
  },

  ai: {
    sendMessage: (projectId: string, message: string) =>
      request<any>(`/api/ai/projects/${projectId}/conversation`, { method: 'POST', body: JSON.stringify({ message }) }),
    generateArchitecture: (projectId: string) =>
      request<any>(`/api/ai/projects/${projectId}/architecture`, { method: 'POST' }),
    generateArchitectureVariant: (projectId: string) =>
      request<any>(`/api/ai/projects/${projectId}/architecture/variant`, { method: 'POST' }),
    estimateCosts: (projectId: string) =>
      request<any>(`/api/ai/projects/${projectId}/costs`, { method: 'POST' }),
    assessRisks: (projectId: string) =>
      request<any>(`/api/ai/projects/${projectId}/risks`, { method: 'POST' }),
    generateReport: (projectId: string) =>
      request<any>(`/api/ai/projects/${projectId}/report`, { method: 'POST' }),
    getAnalysis: (projectId: string) =>
      request<any>(`/api/ai/projects/${projectId}/analysis`),
    health: () => request<{ available: boolean }>('/api/ai/health'),
  },
}
