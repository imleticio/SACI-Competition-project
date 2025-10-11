// lib/roles.ts
export type UserRole = "citizen" | "firefighter" | "police" | "admin"

export interface InstitutionalUser {
  id: string
  email: string
  role: UserRole
  institutionName?: string // "Bomberos de Salta", "Policía Provincial", etc.
  badgeNumber?: string // Número de placa/credencial
}

// Verificar si el usuario es autoridad (bombero o policía)
export function isAuthority(role: UserRole): boolean {
  return role === "firefighter" || role === "police" || role === "admin"
}

// Verificar si el usuario puede actualizar el estado de un reporte
export function canUpdateReportStatus(userRole: UserRole, incidentType: string): boolean {
  if (userRole === "admin") return true
  if (userRole === "firefighter" && incidentType === "fire") return true
  if (userRole === "police") return true // La policía puede actualizar cualquier incidente
  return false
}

// Obtener el rol de un usuario desde localStorage
export function getUserRole(userId: string): UserRole {
  try {
    const institutionalUsers = localStorage.getItem("saci_institutional_users")
    if (!institutionalUsers) return "citizen"
    
    const users: InstitutionalUser[] = JSON.parse(institutionalUsers)
    const user = users.find(u => u.id === userId)
    
    return user?.role || "citizen"
  } catch (error) {
    console.error("Error getting user role:", error)
    return "citizen"
  }
}

// Registrar un usuario institucional
export function registerInstitutionalUser(data: {
  userId: string
  email: string
  role: UserRole
  institutionName?: string
  badgeNumber?: string
}): boolean {
  try {
    const institutionalUsers = localStorage.getItem("saci_institutional_users")
    const users: InstitutionalUser[] = institutionalUsers ? JSON.parse(institutionalUsers) : []
    
    // Verificar si ya existe
    const existingIndex = users.findIndex(u => u.id === data.userId)
    
    if (existingIndex >= 0) {
      users[existingIndex] = {
        id: data.userId,
        email: data.email,
        role: data.role,
        institutionName: data.institutionName,
        badgeNumber: data.badgeNumber,
      }
    } else {
      users.push({
        id: data.userId,
        email: data.email,
        role: data.role,
        institutionName: data.institutionName,
        badgeNumber: data.badgeNumber,
      })
    }
    
    localStorage.setItem("saci_institutional_users", JSON.stringify(users))
    return true
  } catch (error) {
    console.error("Error registering institutional user:", error)
    return false
  }
}

// Obtener información institucional del usuario
export function getInstitutionalInfo(userId: string): InstitutionalUser | null {
  try {
    const institutionalUsers = localStorage.getItem("saci_institutional_users")
    if (!institutionalUsers) return null
    
    const users: InstitutionalUser[] = JSON.parse(institutionalUsers)
    return users.find(u => u.id === userId) || null
  } catch (error) {
    console.error("Error getting institutional info:", error)
    return null
  }
}

// Datos de ejemplo para testing - Bomberos y Policía de Salta
export const DEMO_INSTITUTIONAL_USERS = [
  {
    email: "bomberos@salta.gov.ar",
    password: "bomberos123",
    role: "firefighter" as UserRole,
    institutionName: "Bomberos Voluntarios de Salta",
    badgeNumber: "BV-001",
  },
  {
    email: "policia@salta.gov.ar", 
    password: "policia123",
    role: "police" as UserRole,
    institutionName: "Policía de Salta",
    badgeNumber: "PS-001",
  },
]