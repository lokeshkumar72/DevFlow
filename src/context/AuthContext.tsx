import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AuthContext, type User } from './auth-context'
import authService from '../services/authService'
import tokenStore from '../services/tokenStore'

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null)
  const [accessToken, setAccessToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const hasRestoredSession = useRef(false)

  useEffect(() => {
    const handleSessionExpired = () => {
      tokenStore.clearAccessToken()
      setAccessToken(null)
      setUser(null)
    }

    const handleTokenRefreshed = (event: Event) => {
      const customEvent = event as CustomEvent<string>
      setAccessToken(customEvent.detail)
    }

    window.addEventListener('auth:session-expired', handleSessionExpired)
    window.addEventListener('auth:token-refreshed', handleTokenRefreshed)

    return () => {
      window.removeEventListener('auth:session-expired', handleSessionExpired)
      window.removeEventListener('auth:token-refreshed', handleTokenRefreshed)
    }
  }, [])

  useEffect(() => {
    if (hasRestoredSession.current) return

    hasRestoredSession.current = true

    const restoreSession = async () => {
      try {
        const { accessToken: newAccessToken } =
          await authService.refresh()

        tokenStore.setAccessToken(newAccessToken)

        const currentUser = await authService.getMe(newAccessToken)

        setAccessToken(newAccessToken)
        setUser(currentUser)
      } catch {
        tokenStore.clearAccessToken()
        setAccessToken(null)
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    }

    void restoreSession()
  }, [])

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser)
  }

  const login = async (email: string, password: string, rememberMe: boolean) => {
    const response = await authService.login(email, password, rememberMe)

    tokenStore.setAccessToken(response.accessToken)
    setAccessToken(response.accessToken)
    setUser(response.user)
  }

  const logout = async () => {
    try {
      if (accessToken) {
        await authService.logout(accessToken)
      }
    } finally {
      tokenStore.clearAccessToken()
      setAccessToken(null)
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isAuthenticated: Boolean(user && accessToken),
        isLoading,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}





