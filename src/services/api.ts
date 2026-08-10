import axios from 'axios'
import { mockAdapter } from './mockAdapter'

// URL base de la API REST (configurable mediante variable de entorno o fallback local)
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Para soporte de cookies HttpOnly
})

// Si está activo el simulador local, inyectamos el adaptador mock
if (import.meta.env.VITE_USE_MOCK === 'true') {
  apiClient.defaults.adapter = mockAdapter as any
}

// Interceptor para inyectar el Bearer Access Token en cada solicitud
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('stocksense_access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

// Interceptor de respuesta para manejar la expiración del token (401)
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    // Si la API responde 401 Unauthorized y no hemos reintentado aún
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true
      const refreshToken = localStorage.getItem('stocksense_refresh_token')

      if (refreshToken) {
        try {
          // Intentar renovar el token usando refresh-token
          const res = await axios.post(`${API_BASE_URL}/auth/refresh-token`, { refreshToken })
          const { accessToken, refreshToken: newRefreshToken } = res.data

          if (accessToken) {
            localStorage.setItem('stocksense_access_token', accessToken)
            if (newRefreshToken) {
              localStorage.setItem('stocksense_refresh_token', newRefreshToken)
            }
            originalRequest.headers.Authorization = `Bearer ${accessToken}`
            return apiClient(originalRequest)
          }
        } catch (refreshErr) {
          // Si el refresh falla, limpiar sesión
          localStorage.removeItem('stocksense_access_token')
          localStorage.removeItem('stocksense_refresh_token')
          localStorage.removeItem('stocksense_user')
          window.dispatchEvent(new Event('stocksense_logout'))
        }
      }
    }

    return Promise.reject(error)
  },
)

export default apiClient
