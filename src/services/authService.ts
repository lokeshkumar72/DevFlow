import api from './api'

export interface AuthUser {
  id: string
  name: string
  email: string
  createdAt?: string
}

export interface AuthSession {
  id: string
  userAgent: string
  ipAddress: string
  createdAt: string
  lastUsedAt: string
  expiresAt: string
  current: boolean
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

interface SessionsResponse {
  sessions: AuthSession[]
}

interface SessionActionResponse {
  revokedSessions?: number
}

const authService = {
  async signup(name: string, email: string, password: string) {
    const response = await api.post<AuthResponse<AuthUser>>(
      '/auth/signup',
      { name, email, password },
    )

    return response.data.data
  },

  async login(email: string, password: string, rememberMe: boolean) {
    const response = await api.post<AuthResponse<LoginResponse>>(
      '/auth/login',
      { email, password, rememberMe },
    )

    return response.data.data
  },

  async forgotPassword(email: string) {
    const response = await api.post<AuthResponse<null>>(
      '/auth/forgot-password',
      { email },
    )

    return response.data
  },

  async resetPassword(token: string, password: string) {
    const response = await api.post<AuthResponse<null>>(
      '/auth/reset-password',
      { token, password },
    )

    return response.data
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

  async updateProfile(name: string) {
    const response = await api.put<AuthResponse<ProfileResponse>>(
      '/users/profile',
      { name },
    )

    return response.data.data.user
  },

  async getSessions() {
    const response = await api.get<AuthResponse<SessionsResponse>>(
      '/auth/sessions',
    )

    return response.data.data.sessions
  },

  async revokeSession(sessionId: string) {
    await api.delete(`/auth/sessions/${sessionId}`)
  },

  async logoutOtherSessions() {
    const response = await api.post<
      AuthResponse<SessionActionResponse>
    >('/auth/logout-others')

    return response.data.data
  },

  async changePassword(currentPassword: string, newPassword: string) {
    const response = await api.post<
      AuthResponse<SessionActionResponse>
    >('/auth/change-password', {
      currentPassword,
      newPassword,
    })

    return response.data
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



