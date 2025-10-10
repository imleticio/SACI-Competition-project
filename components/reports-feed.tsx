"use client"

import { useState, useEffect } from "react"
import { getAllReports, type Report } from "@/lib/reports"
import { formatDistanceToNow } from "date-fns"
import { es } from "date-fns/locale"
import { MessageSquare, MapPin, AlertTriangle, Flame, Droplets, Clock } from "lucide-react"

interface ReportsFeedProps {
  onReportClick: (report: Report) => void
}

export function ReportsFeed({ onReportClick }: ReportsFeedProps) {
  const [reports, setReports] = useState<Report[]>([])

  useEffect(() => {
    const loadReports = () => {
      const allReports = getAllReports()
      setReports(allReports)
    }
    loadReports()

    // Refresh every 5 seconds to catch new reports
    const interval = setInterval(loadReports, 5000)
    return () => clearInterval(interval)
  }, [])

  const getSeverityStyles = (severity: string | null) => {
    switch (severity) {
      case "high":
        return {
          bg: "bg-red-50",
          border: "border-red-200",
          text: "text-red-700",
          dot: "bg-red-500"
        }
      case "medium":
        return {
          bg: "bg-amber-50",
          border: "border-amber-200",
          text: "text-amber-700",
          dot: "bg-amber-500"
        }
      case "low":
        return {
          bg: "bg-green-50",
          border: "border-green-200",
          text: "text-green-700",
          dot: "bg-green-500"
        }
      default:
        return {
          bg: "bg-slate-50",
          border: "border-slate-200",
          text: "text-slate-700",
          dot: "bg-slate-500"
        }
    }
  }

  const getSeverityLabel = (severity: string | null) => {
    switch (severity) {
      case "high":
        return "Alta"
      case "medium":
        return "Media"
      case "low":
        return "Baja"
      default:
        return "N/A"
    }
  }

  if (reports.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-slate-100 to-slate-200 mb-6">
          <AlertTriangle className="w-10 h-10 text-slate-400" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">No hay reportes aún</h3>
        <p className="text-sm text-slate-600 mb-6">Sé el primero en reportar un incidente en tu comunidad</p>
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-full text-xs text-slate-600">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          Sistema activo y monitoreando
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Reportes Recientes</h2>
          <p className="text-sm text-slate-600 mt-1">Alertas de tu comunidad en tiempo real</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-slate-200 shadow-sm">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
          <span className="text-sm font-semibold text-slate-900">
            {reports.length}
          </span>
        </div>
      </div>

      {/* Reports Grid */}
      <div className="space-y-3">
        {reports.map((report) => {
          const severityStyles = getSeverityStyles(report.severity)
          const isFireIncident = report.incidentType === "fire"
          
          return (
            <div
              key={report.id}
              onClick={() => onReportClick(report)}
              className="group relative bg-white rounded-2xl border border-slate-200 hover:border-slate-300 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer overflow-hidden"
            >
              {/* Accent Bar */}
              <div className={`absolute top-0 left-0 w-1 h-full ${isFireIncident ? 'bg-gradient-to-b from-orange-500 to-red-500' : 'bg-gradient-to-b from-blue-500 to-cyan-500'}`}></div>
              
              <div className="p-5 pl-6">
                <div className="flex items-start gap-4">
                  {/* Incident Icon */}
                  <div className={`flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center shadow-sm transition-transform duration-300 group-hover:scale-110 ${
                    isFireIncident 
                      ? 'bg-gradient-to-br from-orange-100 to-red-100' 
                      : 'bg-gradient-to-br from-blue-100 to-cyan-100'
                  }`}>
                    {isFireIncident ? (
                      <Flame className="w-7 h-7 text-orange-600" strokeWidth={2} />
                    ) : (
                      <Droplets className="w-7 h-7 text-blue-600" strokeWidth={2} />
                    )}
                  </div>

                  {/* Report Content */}
                  <div className="flex-1 min-w-0">
                    {/* Title and Severity */}
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <h3 className="font-bold text-lg text-slate-900 group-hover:text-slate-700 transition-colors">
                          {isFireIncident ? "🔥 Incendio" : "💧 Inundación"}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <p className="text-xs text-slate-600">
                            {report.userName}
                          </p>
                          <span className="text-slate-300">•</span>
                          <div className="flex items-center gap-1 text-xs text-slate-500">
                            <Clock className="w-3 h-3" />
                            {formatDistanceToNow(new Date(report.timestamp), { addSuffix: true, locale: es })}
                          </div>
                        </div>
                      </div>
                      
                      {/* Severity Badge */}
                      <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border ${severityStyles.bg} ${severityStyles.border}`}>
                        <div className={`w-2 h-2 rounded-full ${severityStyles.dot} animate-pulse`}></div>
                        <span className={`text-xs font-semibold ${severityStyles.text}`}>
                          {getSeverityLabel(report.severity)}
                        </span>
                      </div>
                    </div>

                    {/* Location */}
                    {report.location && (
                      <div className="flex items-start gap-2 mb-3 p-2 bg-slate-50 rounded-lg">
                        <MapPin className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" />
                        <span className="text-xs text-slate-700 line-clamp-1">
                          {report.location.reference ||
                            `${report.location.lat.toFixed(4)}, ${report.location.lng.toFixed(4)}`}
                        </span>
                      </div>
                    )}

                    {/* Notes Preview */}
                    {report.notes && (
                      <p className="text-sm text-slate-700 line-clamp-2 mb-3 leading-relaxed">
                        {report.notes}
                      </p>
                    )}

                    {/* Footer */}
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <MessageSquare className="w-4 h-4" />
                        <span className="font-medium">
                          {report.comments.length} {report.comments.length === 1 ? 'comentario' : 'comentarios'}
                        </span>
                      </div>
                      
                      <div className="flex-1"></div>
                      
                      <div className="text-xs text-slate-400 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                        Ver detalles →
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}