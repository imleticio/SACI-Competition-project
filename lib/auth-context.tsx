"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

export interface User {
  id: string
  email: string
  dni: string
  nombre: string
  apellido: string
  rating: number
  ratingCount: number
  createdAt: string
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  register: (data: RegisterData) => Promise<boolean>
  logout: () => void
  isLoading: boolean
}

interface RegisterData {
  email: string
  password: string
  dni: string
  nombre: string
  apellido: string
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check if user is logged in on mount
    const storedUser = localStorage.getItem("saci_user")
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    }
    setIsLoading(false)
  }, [])

  const register = async (data: RegisterData): Promise<boolean> => {
    try {
      // Get existing users
      const usersJson = localStorage.getItem("saci_users")
      const users = usersJson ? JSON.parse(usersJson) : []

      // Check if email already exists
      if (users.some((u: User) => u.email === data.email)) {
        alert("El correo electrónico ya está registrado")
        return false
      }

      // Check if DNI already exists
      if (users.some((u: User) => u.dni === data.dni)) {
        alert("El DNI ya está registrado")
        return false
      }

      // Create new user
      const newUser: User = {
        id: Date.now().toString(),
        email: data.email,
        dni: data.dni,
        nombre: data.nombre,
        apellido: data.apellido,
        rating: 5,
        ratingCount: 0,
        createdAt: new Date().toISOString(),
      }

      // Store password separately (in real app, this would be hashed on backend)
      const passwords = localStorage.getItem("saci_passwords")
      const passwordMap = passwords ? JSON.parse(passwords) : {}
      passwordMap[data.email] = data.password

      // Save to localStorage
      users.push(newUser)
      localStorage.setItem("saci_users", JSON.stringify(users))
      localStorage.setItem("saci_passwords", JSON.stringify(passwordMap))
      localStorage.setItem("saci_user", JSON.stringify(newUser))

      setUser(newUser)
      return true
    } catch (error) {
      console.error("Error registering:", error)
      return false
    }
  }

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      // Get users and passwords
      const usersJson = localStorage.getItem("saci_users")
      const passwordsJson = localStorage.getItem("saci_passwords")

      if (!usersJson || !passwordsJson) {
        alert("Usuario o contraseña incorrectos")
        return false
      }

      const users: User[] = JSON.parse(usersJson)
      const passwords = JSON.parse(passwordsJson)

      // Find user
      const foundUser = users.find((u) => u.email === email)

      if (!foundUser || passwords[email] !== password) {
        alert("Usuario o contraseña incorrectos")
        return false
      }

      // Login successful
      localStorage.setItem("saci_user", JSON.stringify(foundUser))
      setUser(foundUser)
      return true
    } catch (error) {
      console.error("Error logging in:", error)
      return false
    }
  }

  const logout = () => {
    localStorage.removeItem("saci_user")
    setUser(null)
  }

  return <AuthContext.Provider value={{ user, login, register, logout, isLoading }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
