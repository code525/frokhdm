import { createContext, useContext, useState } from 'react'
import api from '../api/axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })

  const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password })
    console.log('FULL RESPONSE:', response.data)
    const { accessToken, user } = response.data.data
    console.log('accessToken:', accessToken)
    console.log('user:', user)
    const { role, firstName, lastName, email: userEmail } = user
    console.log('role:', role)

    localStorage.setItem('token', accessToken)
    localStorage.setItem('user', JSON.stringify({ 
        token: accessToken, 
        role, 
        firstName, 
        lastName, 
        email: userEmail 
    }))

    setUser({ token: accessToken, role, firstName, lastName, email: userEmail })
    return role
}
  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}