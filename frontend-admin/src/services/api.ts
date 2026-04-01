import axios from 'axios'
import { useAuthStore } from '../stores/auth'

const api = axios.create({
  baseURL: '/api/v1',
  timeout: 10000,
})

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      useAuthStore.getState().logout()
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api

// Auth API
export const authApi = {
  login: (username: string, password: string) =>
    api.post('/auth/login', { username, password }),
}

// Users API
export const usersApi = {
  list: (params?: { page?: number; page_size?: number; search?: string }) =>
    api.get('/users', { params }),
  get: (id: number) => api.get(`/users/${id}`),
  create: (data: any) => api.post('/users', data),
  update: (id: number, data: any) => api.put(`/users/${id}`, data),
  delete: (id: number) => api.delete(`/users/${id}`),
  toggle: (id: number) => api.patch(`/users/${id}/toggle`),
}

// Proxies API
export const proxiesApi = {
  list: (params?: { page?: number; page_size?: number; group_id?: number }) =>
    api.get('/proxies', { params }),
  get: (id: number) => api.get(`/proxies/${id}`),
  create: (data: any) => api.post('/proxies', data),
  update: (id: number, data: any) => api.put(`/proxies/${id}`, data),
  delete: (id: number) => api.delete(`/proxies/${id}`),
  testLatency: (ids: number[]) => api.post('/proxies/test', { ids }),
  importSubscription: (url: string) => api.post('/proxies/import', { url }),
}

// Proxy Groups API
export const proxyGroupsApi = {
  list: () => api.get('/proxy-groups'),
  create: (data: any) => api.post('/proxy-groups', data),
  update: (id: number, data: any) => api.put(`/proxy-groups/${id}`, data),
  delete: (id: number) => api.delete(`/proxy-groups/${id}`),
}

// Rules API
export const rulesApi = {
  list: () => api.get('/rules'),
  create: (data: any) => api.post('/rules', data),
  update: (id: number, data: any) => api.put(`/rules/${id}`, data),
  delete: (id: number) => api.delete(`/rules/${id}`),
  reorder: (ids: number[]) => api.put('/rules/reorder', { ids }),
  testMatch: (domain: string, ip: string) => api.post('/rules/test', { domain, ip }),
}

// User Proxies API
export const userProxiesApi = {
  list: () => api.get('/user-proxies'),
  set: (data: { user_id: number; proxy_id?: number; group_id?: number }) =>
    api.post('/user-proxies', data),
}

// System API
export const systemApi = {
  health: () => api.get('/health'),
  status: () => api.get('/system/status'),
  stats: () => api.get('/system/stats'),
  reload: () => api.post('/system/reload'),
  logs: () => api.get('/system/logs'),
  backup: () => api.post('/system/backup', {}, { responseType: 'blob' }),
  restore: (data: any) => api.post('/system/restore', data),
}
