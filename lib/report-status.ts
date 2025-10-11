// lib/report-status.ts

export type ReportStatus = "received" | "reviewing" | "dispatched" | "in_progress" | "resolved"

export interface StatusUpdate {
  id: string
  status: ReportStatus
  updatedBy: string // userId de quien actualizó
  updatedByName: string
  updatedByRole: string // "firefighter", "police", etc.
  timestamp: string
  notes?: string
  eta?: string // Tiempo estimado de llegada
}

export interface ReportWithStatus {
  reportId: string
  currentStatus: ReportStatus
  statusHistory: StatusUpdate[]
}

// Obtener el estado actual de un reporte
export function getReportStatus(reportId: string): ReportWithStatus | null {
  try {
    const statuses = localStorage.getItem("saci_report_statuses")
    if (!statuses) return null
    
    const allStatuses: ReportWithStatus[] = JSON.parse(statuses)
    return allStatuses.find(s => s.reportId === reportId) || null
  } catch (error) {
    console.error("Error getting report status:", error)
    return null
  }
}

// Actualizar el estado de un reporte
export function updateReportStatus(
  reportId: string,
  newStatus: ReportStatus,
  updatedBy: string,
  updatedByName: string,
  updatedByRole: string,
  notes?: string,
  eta?: string
): boolean {
  try {
    const statuses = localStorage.getItem("saci_report_statuses")
    const allStatuses: ReportWithStatus[] = statuses ? JSON.parse(statuses) : []
    
    const existingIndex = allStatuses.findIndex(s => s.reportId === reportId)
    
    const statusUpdate: StatusUpdate = {
      id: `status_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      status: newStatus,
      updatedBy,
      updatedByName,
      updatedByRole,
      timestamp: new Date().toISOString(),
      notes,
      eta,
    }
    
    if (existingIndex >= 0) {
      allStatuses[existingIndex].currentStatus = newStatus
      allStatuses[existingIndex].statusHistory.push(statusUpdate)
    } else {
      // Primer estado - agregar "received" automáticamente si es el primero
      const history: StatusUpdate[] = []
      
      if (newStatus !== "received") {
        history.push({
          id: `status_initial_${Date.now()}`,
          status: "received",
          updatedBy: "system",
          updatedByName: "Sistema SACI",
          updatedByRole: "system",
          timestamp: new Date(Date.now() - 60000).toISOString(), // 1 minuto antes
        })
      }
      
      history.push(statusUpdate)
      
      allStatuses.push({
        reportId,
        currentStatus: newStatus,
        statusHistory: history,
      })
    }
    
    localStorage.setItem("saci_report_statuses", JSON.stringify(allStatuses))
    console.log(`✅ Estado actualizado: ${reportId} -> ${newStatus}`)
    return true
  } catch (error) {
    console.error("Error updating report status:", error)
    return false
  }
}

// Obtener label en español del estado
export function getStatusLabel(status: ReportStatus): string {
  const labels: Record<ReportStatus, string> = {
    received: "Reporte Recibido",
    reviewing: "En Revisión",
    dispatched: "Equipo Despachado",
    in_progress: "En Progreso",
    resolved: "Situación Resuelta",
  }
  return labels[status]
}

// Obtener estilos del estado
export function getStatusStyles(status: ReportStatus) {
  const styles: Record<ReportStatus, { bg: string; border: string; text: string; icon: string }> = {
    received: {
      bg: "bg-green-50",
      border: "border-green-200",
      text: "text-green-700",
      icon: "✅",
    },
    reviewing: {
      bg: "bg-blue-50",
      border: "border-blue-200",
      text: "text-blue-700",
      icon: "📋",
    },
    dispatched: {
      bg: "bg-orange-50",
      border: "border-orange-200",
      text: "text-orange-700",
      icon: "🚒",
    },
    in_progress: {
      bg: "bg-purple-50",
      border: "border-purple-200",
      text: "text-purple-700",
      icon: "⚡",
    },
    resolved: {
      bg: "bg-emerald-50",
      border: "border-emerald-200",
      text: "text-emerald-700",
      icon: "✓",
    },
  }
  return styles[status]
}

// Obtener siguiente estado sugerido
export function getNextSuggestedStatus(currentStatus: ReportStatus): ReportStatus | null {
  const flow: Record<ReportStatus, ReportStatus | null> = {
    received: "reviewing",
    reviewing: "dispatched",
    dispatched: "in_progress",
    in_progress: "resolved",
    resolved: null,
  }
  return flow[currentStatus]
}