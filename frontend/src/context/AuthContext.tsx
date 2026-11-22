import React, { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { authService } from '../api/auth'
import type { User, UserRole, LoginPayload, RegisterPayload } from '../types/auth'

interface AuthContextType {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (payload: LoginPayload) => Promise<void>
  register: (payload: RegisterPayload) => Promise<void>
  logout: () => Promise<void>
  logoutAll: () => Promise<void>
  hasRole: (roles: UserRole | UserRole[]) => boolean
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

const TOKEN_KEY = 'hijabi_talks_token'

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY))
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)

  // Hydrate user profile on application boot if token exists
  const refreshProfile = useCallback(async () => {
    const savedToken = localStorage.getItem(TOKEN_KEY)
    if (!savedToken) {
      setUser(null)
      setIsLoading(false)
      return
    }

    try {
      const response = await authService.getMe()
      setUser(response.data.user)
    } catch {
      // Invalid or expired token
      localStorage.removeItem(TOKEN_KEY)
      setToken(null)
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshProfile()
  }, [refreshProfile])

  const login = async (payload: LoginPayload) => {
    setIsLoading(true)
    try {
      const response = await authService.login(payload)
      const { token: receivedToken, user: receivedUser } = response.data

      localStorage.setItem(TOKEN_KEY, receivedToken)
      setToken(receivedToken)
      setUser(receivedUser)
    } finally {
      setIsLoading(false)
    }
  }

  const register = async (payload: RegisterPayload) => {
    setIsLoading(true)
    try {
      const response = await authService.register(payload)
      const { token: receivedToken, user: receivedUser } = response.data

      localStorage.setItem(TOKEN_KEY, receivedToken)
      setToken(receivedToken)
      setUser(receivedUser)
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    setIsLoading(true)
    try {
      if (token) {
        await authService.logout()
      }
    } catch {
      // Ignore network errors on logout
    } finally {
      localStorage.removeItem(TOKEN_KEY)
      setToken(null)
      setUser(null)
      setIsLoading(false)
    }
  }

  const logoutAll = async () => {
    setIsLoading(true)
    try {
      if (token) {
        await authService.logoutAll()
      }
    } catch {
      // Ignore network errors on logout
    } finally {
      localStorage.removeItem(TOKEN_KEY)
      setToken(null)
      setUser(null)
      setIsLoading(false)
    }
  }

  const hasRole = (roles: UserRole | UserRole[]): boolean => {
    if (!user) return false
    const allowed = Array.isArray(roles) ? roles : [roles]
    return allowed.includes(user.role)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user && !!token,
        isLoading,
        login,
        register,
        logout,
        logoutAll,
        hasRole,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
