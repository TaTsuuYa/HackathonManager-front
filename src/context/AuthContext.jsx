import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import * as authApi from '../api/auth'
import { getToken, setToken, clearToken } from '../utils/tokenStorage'
import { decodeUser, isExpired } from '../utils/jwtClaims'
import { onUnauthorized } from '../api/authEvents'
import { markLoggingOut } from '../utils/logoutFlag'

const AuthContext = createContext(null)

function loadUserFromStorage() {
  const token = getToken()
  if (!token) return null
  try {
    const user = decodeUser(token)
    if (isExpired(user.exp)) {
      clearToken()
      return null
    }
    return user
  } catch {
    clearToken()
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setUser(loadUserFromStorage())
    setLoading(false)
  }, [])

  useEffect(() => onUnauthorized(() => setUser(null)), [])

  const login = useCallback(async (username, password) => {
    const token = await authApi.login(username, password)
    setToken(token)
    setUser(decodeUser(token))
  }, [])

  const register = useCallback(
    async (username, displayName, password) => {
      await authApi.register(username, displayName, password)
      await login(username, password)
    },
    [login]
  )

  const logout = useCallback(() => {
    markLoggingOut()
    clearToken()
    setUser(null)
  }, [])

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}
