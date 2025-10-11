"use client"

import { createContext, useContext, useState, useEffect, useRef, type ReactNode } from "react"
import { getUserRole, registerInstitutionalUser, type UserRole } from "@/lib/roles"

export interface User {
  id: string
  email: string
  dni: string
  nombre: string
  apellido: string
  rating: number
  ratingCount: number
  createdAt: string
  role?: UserRole
  institutionName?: string
  badgeNumber?: string
}

interface AuthContextType {
  user: User | null
  login: (email: string, password: string) => Promise<boolean>
  register: (data: RegisterData) => Promise<boolean>
  logout: () => void
  isLoading: boolean
  isAuthority: boolean
}

interface RegisterData {
  email: string
  password: string
  dni: string
  nombre: string
  apellido: string
  role?: UserRole
  institutionName?: string
  badgeNumber?: string
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const registeringRef = useRef(false)
  const loggingInRef = useRef(false)

  useEffect(() => {
    const storedUser = localStorage.getItem("saci_user")
    if (storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser)
        // Obtener rol del usuario
        const role = getUserRole(parsedUser.id)
        setUser({ ...parsedUser, role })
      } catch (error) {
        console.error("Error parsing stored user:", error)
        localStorage.removeItem("saci_user")
      }
    }
    setIsLoading(false)
  }, [])

  const register = async (data: RegisterData): Promise<boolean> => {
    if (registeringRef.current) {
      console.log("Register already in progress, skipping...")
      return false
    }

    registeringRef.current = true

    try {
      const usersJson = localStorage.getItem("saci_users")
      const users = usersJson ? JSON.parse(usersJson) : []

      if (users.some((u: User) => u.email === data.email)) {
        alert("El correo electrónico ya está registrado")
        return false
      }

      if (users.some((u: User) => u.dni === data.dni)) {
        alert("El DNI ya está registrado")
        return false
      }

      const newUser: User = {
        id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        email: data.email,
        dni: data.dni,
        nombre: data.nombre,
        apellido: data.apellido,
        rating: 5,
        ratingCount: 0,
        createdAt: new Date().toISOString(),
        role: data.role || "citizen",
        institutionName: data.institutionName,
        badgeNumber: data.badgeNumber,
      }

      const passwords = localStorage.getItem("saci_passwords")
      const passwordMap = passwords ? JSON.parse(passwords) : {}
      passwordMap[data.email] = data.password

      users.push(newUser)
      localStorage.setItem("saci_users", JSON.stringify(users))
      localStorage.setItem("saci_passwords", JSON.stringify(passwordMap))
      localStorage.setItem("saci_user", JSON.stringify(newUser))

      // Registrar como usuario institucional si tiene rol
      if (data.role && data.role !== "citizen") {
        registerInstitutionalUser({
          userId: newUser.id,
          email: data.email,
          role: data.role,
          institutionName: data.institutionName,
          badgeNumber: data.badgeNumber,
        })
      }

      setUser(newUser)
      console.log("Usuario registrado exitosamente:", newUser.email)
      return true
    } catch (error) {
      console.error("Error registering:", error)
      alert("Error al registrar usuario. Por favor intenta de nuevo.")
      return false
    } finally {
      setTimeout(() => {
        registeringRef.current = false
      }, 1000)
    }
  }

  const login = async (email: string, password: string): Promise<boolean> => {
    if (loggingInRef.current) {
      console.log("Login already in progress, skipping...")
      return false
    }

    loggingInRef.current = true

    try {
      const usersJson = localStorage.getItem("saci_users")
      const passwordsJson = localStorage.getItem("saci_passwords")

      if (!usersJson || !passwordsJson) {
        alert("Usuario o contraseña incorrectos")
        return false
      }

      const users: User[] = JSON.parse(usersJson)
      const passwords = JSON.parse(passwordsJson)

      const foundUser = users.find((u) => u.email === email)

      if (!foundUser || passwords[email] !== password) {
        alert("Usuario o contraseña incorrectos")
        return false
      }

      // Obtener rol del usuario
      const role = getUserRole(foundUser.id)
      const userWithRole = { ...foundUser, role }

      localStorage.setItem("saci_user", JSON.stringify(userWithRole))
      setUser(userWithRole)
      
      console.log("Login exitoso:", userWithRole.email, "- Rol:", role)
      return true
    } catch (error) {
      console.error("Error logging in:", error)
      alert("Error al iniciar sesión. Por favor intenta de nuevo.")
      return false
    } finally {
      setTimeout(() => {
        loggingInRef.current = false
      }, 1000)
    }
  }

  const logout = () => {
    localStorage.removeItem("saci_user")
    setUser(null)
    console.log("Usuario cerró sesión")
  }

  const isAuthority = user?.role === "firefighter" || user?.role === "police" || user?.role === "admin"

  return (
    <AuthContext.Provider value={{ user, login, register, logout, isLoading, isAuthority }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}