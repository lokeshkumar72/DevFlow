import api from './api'

export interface AuthUser {
  id: string
  name: string
  email: string
  createdAt?: string
}

interface AuthResponse<T> {
  success: boolean
  message?: string
  data: T
}

interface LoginResponse {
  accessToken: string
  user: AuthUser
}

interface RefreshResponse {
  accessToken: string
}

interface ProfileResponse {
  user: AuthUser
}

const authService = {
  async signup(name: string, email: string, password: string) {
    const response = await api.post<AuthResponse<AuthUser>>(
      '/auth/signup',
      { name, email, password },
    )

    return response.data.data
  },

  async login(email: string, password: string) {
    const response = await api.post<AuthResponse<LoginResponse>>(
      '/auth/login',
      { email, password },
    )

    return response.data.data
  },

  async refresh() {
    const response = await api.post<AuthResponse<RefreshResponse>>(
      '/auth/refresh',
    )

    return response.data.data
  },

  async getMe(accessToken: string) {
    const response = await api.get<AuthResponse<ProfileResponse>>(
      '/auth/me',
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    )

    return response.data.data.user
  },

  async logout(accessToken: string) {
    await api.post(
      '/auth/logout',
      {},
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      },
    )
  },
}

export default authService
