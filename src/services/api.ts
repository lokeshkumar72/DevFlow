import axios, {
  type InternalAxiosRequestConfig,
} from 'axios'
import tokenStore from './tokenStore'

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 10000,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
})

let refreshPromise: Promise<string> | null = null

api.interceptors.request.use((config) => {
  const accessToken = tokenStore.getAccessToken()

  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`
  }

  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined

    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes('/auth/login') ||
      originalRequest.url?.includes('/auth/refresh')
    ) {
      return Promise.reject(error)
    }

    originalRequest._retry = true

    try {
      if (!refreshPromise) {
        refreshPromise = axios
          .post(
            `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/refresh`,
            {},
            {
              withCredentials: true,
              timeout: 10000,
            },
          )
          .then((response) => {
            const newAccessToken = response.data.data.accessToken

            tokenStore.setAccessToken(newAccessToken)

            window.dispatchEvent(
              new CustomEvent('auth:token-refreshed', {
                detail: newAccessToken,
              }),
            )

            return newAccessToken
          })
          .finally(() => {
            refreshPromise = null
          })
      }

      const newAccessToken = await refreshPromise

      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`

      return api(originalRequest)
    } catch (refreshError) {
      tokenStore.clearAccessToken()
      window.dispatchEvent(new Event('auth:session-expired'))

      return Promise.reject(refreshError)
    }
  },
)

export default api

