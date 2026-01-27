import axios from 'axios'

const API_URL = '/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auth API
export const authAPI = {
  register: async (data: { name: string; email: string; password: string }) => {
    const response = await api.post('/auth/register', data)
    return response.data
  },
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password })
    return response.data
  },
}

// Events API
export const fetchEvents = async (filters: any = {}) => {
  const params = new URLSearchParams()
  if (filters.sort) params.append('sort', filters.sort)
  if (filters.status) params.append('status', filters.status)
  if (filters.category) params.append('category', filters.category)
  if (filters.search) params.append('search', filters.search)

  const response = await api.get(`/events?${params.toString()}`)
  return response.data
}

export const fetchEvent = async (id: string) => {
  const response = await api.get(`/events/${id}`)
  return response.data
}

export const createEvent = async (data: FormData) => {
  const response = await api.post('/events', data, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
  return response.data
}

export const updateEvent = async (id: string, data: FormData) => {
  const response = await api.put(`/events/${id}`, data, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
  return response.data
}

export const deleteEvent = async (id: string) => {
  const response = await api.delete(`/events/${id}`)
  return response.data
}

// Comments API
export const getComments = async (eventId: string) => {
  const response = await api.get(`/events/${eventId}/comments`)
  return response.data
}

export const createComment = async (eventId: string, content: string) => {
  const response = await api.post(`/events/${eventId}/comments`, { content })
  return response.data
}

export const deleteComment = async (commentId: string) => {
  const response = await api.delete(`/comments/${commentId}`)
  return response.data
}

// Interactions API
export const recordView = async (eventId: string) => {
  const response = await api.post(`/interactions/${eventId}/view`)
  return response.data
}

export const toggleLike = async (eventId: string) => {
  const response = await api.post(`/interactions/${eventId}/like`)
  return response.data
}

export const checkLikeStatus = async (eventId: string) => {
  const response = await api.get(`/interactions/${eventId}/status`)
  return response.data
}

export const shareEvent = async (eventId: string, platform?: string) => {
  const response = await api.post(`/interactions/${eventId}/share`, { platform })
  return response.data
}

export const checkIn = async (eventId: string) => {
  const response = await api.post(`/interactions/${eventId}/checkin`)
  return response.data
}

export const getInteractionStatus = async (eventId: string) => {
  const response = await api.get(`/interactions/${eventId}/status`)
  return response.data
}

// Tickets API
export const ticketAPI = {
  createOrder: async (data: { eventId: number; ticketType: string; quantity: number; totalPrice: number; paymentMethod: string }) => {
    const response = await api.post('/orders', data)
    return response.data
  },
  getMyTickets: async () => {
    const response = await api.get('/orders/my-tickets')
    return response.data
  },
}

// Analytics API
export const getEventAnalytics = async (eventId: string) => {
  const response = await api.get(`/analytics/event/${eventId}`)
  return response.data
}

export const getDashboard = async () => {
  const response = await api.get('/analytics/dashboard')
  return response.data
}

// Admin API
export const adminAPI = {
  getDashboard: async () => {
    const response = await api.get('/admin/dashboard')
    return response.data
  },
  getUsers: async (filters: { role?: string; search?: string; page?: number; limit?: number } = {}) => {
    const params = new URLSearchParams()
    if (filters.role) params.append('role', filters.role)
    if (filters.search) params.append('search', filters.search)
    if (filters.page) params.append('page', filters.page.toString())
    if (filters.limit) params.append('limit', filters.limit.toString())

    const response = await api.get(`/admin/users?${params.toString()}`)
    return response.data
  },
  createOrganizer: async (data: { name: string; email: string; password: string }) => {
    const response = await api.post('/admin/organizers', data)
    return response.data
  },
  createAdmin: async (data: { name: string; email: string; password: string }) => {
    const response = await api.post('/admin/admins', data)
    return response.data
  },
  updateUser: async (id: string, data: { name?: string; email?: string; role?: string; password?: string }) => {
    const response = await api.put(`/admin/users/${id}`, data)
    return response.data
  },
  deleteUser: async (id: string) => {
    const response = await api.delete(`/admin/users/${id}`)
    return response.data
  },
}

export default api

