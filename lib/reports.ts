// lib/reports.ts
import type { AlertData } from "@/app/page"
import type { User } from "./auth-context"

export interface Report extends AlertData {
  id: string
  userId: string
  userName: string
  userRating: number
  ratingCount: number
  timestamp: string
  comments: Comment[]
  // 👇 NUEVO: imágenes opcionales (data URLs base64)
  images?: string[]
}

export interface Comment {
  id: string
  reportId: string
  userId: string
  userName: string
  text: string
  timestamp: string
}

export function saveReport(alertData: AlertData, user: User): Report {
  const report: Report = {
    ...alertData,
    id: Date.now().toString(),
    userId: user.id,
    userName: `${user.nombre} ${user.apellido}`,
    userRating: user.rating,
    ratingCount: user.ratingCount,
    timestamp: new Date().toISOString(),
    comments: [],
    // 👇 si alertData trae imágenes, se guardan; si no, queda undefined
    images: Array.isArray((alertData as any).images) ? (alertData as any).images : (alertData as any).images ?? undefined,
  }

  const reportsJson = localStorage.getItem("saci_reports")
  const reports: Report[] = reportsJson ? JSON.parse(reportsJson) : []
  reports.unshift(report) // Add to beginning of array
  localStorage.setItem("saci_reports", JSON.stringify(reports))

  return report
}

export function getAllReports(): Report[] {
  const reportsJson = localStorage.getItem("saci_reports")
  if (!reportsJson) return []

  const reports: Report[] = JSON.parse(reportsJson)

  // Update user ratings in reports from users list
  const usersJson = localStorage.getItem("saci_users")
  if (usersJson) {
    const users: User[] = JSON.parse(usersJson)
    reports.forEach((report) => {
      const user = users.find((u) => u.id === report.userId)
      if (user) {
        report.userRating = user.rating
        report.ratingCount = user.ratingCount
      }
    })
  }

  return reports
}

export function getReportById(id: string): Report | null {
  const reports = getAllReports()
  return reports.find((r) => r.id === id) || null
}

export function addComment(reportId: string, userId: string, userName: string, text: string): void {
  const reports = getAllReports()
  const reportIndex = reports.findIndex((r) => r.id === reportId)

  if (reportIndex === -1) return

  const comment: Comment = {
    id: Date.now().toString(),
    reportId,
    userId,
    userName,
    text,
    timestamp: new Date().toISOString(),
  }

  reports[reportIndex].comments.push(comment)
  localStorage.setItem("saci_reports", JSON.stringify(reports))
}
