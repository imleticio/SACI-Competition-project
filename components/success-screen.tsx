"use client"

import type { AlertData } from "@/app/page"
import { useEffect } from "react"
import { saveReport } from "@/lib/reports"
import { useAuth } from "@/lib/auth-context"
import { CheckCircle2, Flame, Droplets, MapPin, AlertTriangle, FileText, Radio, Plus, List } from "lucide-react"

interface SuccessScreenProps {
  alertData: AlertData
  onReset: () => void
  onViewReports: () => void
}

export function SuccessScreen({ alertData, onReset, onViewReports }: SuccessScreenProps) {
  const { user } = useAuth()
  const isFireIncident = alertData.incidentType === "fire"
  const incidentLabel = isFireIncident ? "Incendio" : "Inundación"

  const severityLabels = {
    low: "Baja",
    medium: "Media",
    high: "Alta",
  }

  const severityStyles = {
    low: { bg: "bg-green-50", text: "text-green-700", dot: "bg-green-500" },
    medium: { bg: "bg-amber-50", text: "text-amber-700", dot: "bg-amber-500" },
    high: { bg: "bg-red-50", text: "text-red-700", dot: "bg-red-500" },
  }

  useEffect(() => {
    if (user) {
      saveReport(alertData, user)
    }
  }, [alertData, user])

  const currentSeverity = alertData.severity ? severityStyles[alertData.severity] : severityStyles.low

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Success Hero Section */}
      <div className="text-center py-8 relative">
        {/* Confetti Effect */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/4 w-2 h-2 bg-green-500 rounded-full animate-ping"></div>
          <div className="absolute top-4 right-1/4 w-2 h-2 bg-blue-500 rounded-full animate-ping animation-delay-200"></div>
          <div className="absolute top-8 left-1/3 w-2 h-2 bg-yellow-500 rounded-full animate-ping animation-delay-400"></div>
        </div>

        {/* Success Icon */}
        <div className="relative inline-block mb-6">
          <div className="absolute inset-0 bg-green-500/20 rounded-full blur-2xl animate-pulse"></div>
          <div className="relative w-28 h-28 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center shadow-2xl shadow-green-500/30 animate-in zoom-in duration-500">
            <CheckCircle2 className="w-16 h-16 text-white" strokeWidth={2.5} />
          </div>
        </div>

        <h2 className="text-4xl font-bold text-slate-900 mb-3 text-balance">
          ¡Alerta Enviada!
        </h2>
        <p className="text-slate-600 text-lg text-balance max-w-md mx-auto">
          Tu reporte ha sido recibido exitosamente y las autoridades han sido notificadas
        </p>
      </div>

      {/* Alert Summary Card */}
      <div className="bg-white rounded-3xl border-2 border-slate-200 shadow-xl overflow-hidden">
        {/* Header with Incident Type */}
        <div className={`p-6 ${isFireIncident ? 'bg-gradient-to-r from-orange-500 to-red-600' : 'bg-gradient-to-r from-blue-500 to-cyan-600'}`}>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 backdrop-blur-xl rounded-xl flex items-center justify-center">
              {isFireIncident ? (
                <Flame className="w-6 h-6 text-white" strokeWidth={2.5} />
              ) : (
                <Droplets className="w-6 h-6 text-white" strokeWidth={2.5} />
              )}
            </div>
            <div className="flex-1">
              <h3 className="text-white text-xl font-bold">
                {incidentLabel}
              </h3>
              <p className="text-white/90 text-sm">
                Reporte de emergencia
              </p>
            </div>
            <FileText className="w-6 h-6 text-white/80" />
          </div>
        </div>

        {/* Details */}
        <div className="p-6 space-y-4">
          {/* Severity */}
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-slate-600" />
              </div>
              <span className="text-sm font-semibold text-slate-700">Severidad</span>
            </div>
            <div className={`flex items-center gap-2 px-4 py-2 rounded-xl ${currentSeverity.bg}`}>
              <div className={`w-2 h-2 rounded-full ${currentSeverity.dot} animate-pulse`}></div>
              <span className={`text-sm font-bold ${currentSeverity.text}`}>
                {alertData.severity ? severityLabels[alertData.severity] : "N/A"}
              </span>
            </div>
          </div>

          {/* Location */}
          {alertData.location && (
            <div className="p-4 bg-slate-50 rounded-2xl">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <span className="text-sm font-semibold text-slate-700 block mb-2">
                    📍 Ubicación del Incidente
                  </span>
                  <p className="text-xs font-mono text-slate-600 bg-white px-3 py-2 rounded-lg inline-block">
                    {alertData.location.lat.toFixed(6)}, {alertData.location.lng.toFixed(6)}
                  </p>
                  {alertData.location.reference && (
                    <p className="text-sm text-slate-700 mt-2 leading-relaxed">
                      {alertData.location.reference}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Notes */}
          {alertData.notes && (
            <div className="p-4 bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl border border-slate-200">
              <div className="flex items-start gap-3">
                <div className="text-xl">📝</div>
                <div className="flex-1">
                  <span className="text-sm font-semibold text-slate-700 block mb-2">
                    Notas Adicionales
                  </span>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    {alertData.notes}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Status Banner */}
      <div className="bg-gradient-to-r from-blue-500 to-cyan-600 rounded-2xl p-5 shadow-lg">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-white/20 backdrop-blur-xl rounded-xl flex items-center justify-center flex-shrink-0">
            <Radio className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <h4 className="text-white font-bold text-base mb-1.5">
              🚨 Alerta en Proceso
            </h4>
            <p className="text-white/90 text-sm leading-relaxed">
              Los brigadistas y autoridades cercanas han sido notificados. Mantente seguro y sigue las instrucciones de emergencia.
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3 pt-2">
        <button
          onClick={onReset}
          className="flex flex-col items-center gap-3 p-5 bg-gradient-to-br from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus className="w-6 h-6" strokeWidth={2.5} />
          <span className="text-sm font-bold">Nueva Alerta</span>
        </button>

        <button
          onClick={onViewReports}
          className="flex flex-col items-center gap-3 p-5 bg-white border-2 border-slate-300 hover:border-slate-400 text-slate-900 rounded-2xl transition-all duration-300 shadow-sm hover:shadow-md transform hover:scale-[1.02] active:scale-[0.98]"
        >
          <List className="w-6 h-6" strokeWidth={2.5} />
          <span className="text-sm font-bold">Ver Reportes</span>
        </button>
      </div>

      {/* Footer Message */}
      <div className="text-center pt-4">
        <p className="text-xs text-slate-500 leading-relaxed">
          Gracias por contribuir a la seguridad de tu comunidad 🛡️
        </p>
      </div>

      <style jsx>{`
        @keyframes ping {
          75%, 100% {
            transform: scale(2);
            opacity: 0;
          }
        }
        .animation-delay-200 {
          animation-delay: 200ms;
        }
        .animation-delay-400 {
          animation-delay: 400ms;
        }
      `}</style>
    </div>
  )
}