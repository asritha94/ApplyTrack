import { useCallback, useEffect, useMemo, useState } from 'react'
import { authApi } from '../services/api'
import { AuthContext } from './authContextValue'
const TOKEN_KEY = 'applytrack_token'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_KEY)))

  const signOut = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }, [])

  useEffect(() => {
    let active = true
    const handleUnauthorized = () => {
      if (active) signOut()
    }
    window.addEventListener('applytrack:unauthorized', handleUnauthorized)
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) {
      return () => {
        active = false
        window.removeEventListener('applytrack:unauthorized', handleUnauthorized)
      }
    }

    authApi
      .me()
      .then(({ data }) => {
        if (active) setUser(data.user)
      })
      .catch(() => {
        if (active) signOut()
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
      window.removeEventListener('applytrack:unauthorized', handleUnauthorized)
    }
  }, [signOut])

  const acceptSession = useCallback((data) => {
    localStorage.setItem(TOKEN_KEY, data.token)
    setUser(data.user)
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      acceptSession,
      signOut,
    }),
    [user, loading, acceptSession, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
