"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { CheckCircle2, ClipboardList, Truck, Zap, CheckSquare } from "lucide-react"
import type { ReportStatus } from "@/lib/report-status"
import { getStatusLabel } from "@/lib/report-status"

interface StatusUpdateDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  currentStatus: ReportStatus | null
  onSubmit: (status: ReportStatus, notes?: string, eta?: string) => void
  userRole: string
}

export function StatusUpdateDialog({ 
  open, 
  onOpenChange, 
  currentStatus,
  onSubmit,
  userRole 
}: StatusUpdateDialogProps) {
  const [selectedStatus, setSelectedStatus] = useState<ReportStatus | null>(null)
  const [notes, setNotes] = useState("")
  const [eta, setEta] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const statusOptions: { value: ReportStatus; label: string; icon: any; color: string; description: string }[] = [
    { 
      value: "received", 
      label: "Recibido", 
      icon: CheckCircle2,
      color: "from-green-400 to-green-600",
      description: "Reporte registrado en el sistema"
    },
    { 
      value: "reviewing", 
      label: "En Revisión", 
      icon: ClipboardList,
      color: "from-blue-400 to-blue-600",
      description: "Evaluando la situación"
    },
    { 
      value: "dispatched", 
      label: "Equipo Despachado", 
      icon: Truck,
      color: "from-orange-400 to-orange-600",
      description: "Unidad en camino al lugar"
    },
    { 
      value: "in_progress", 
      label: "En Progreso", 
      icon: Zap,
      color: "from-purple-400 to-purple-600",
      description: "Atendiendo la emergencia"
    },
    { 
      value: "resolved", 
      label: "Resuelto", 
      icon: CheckSquare,
      color: "from-emerald-400 to-emerald-600",
      description: "Situación controlada"
    },
  ]

  const handleSubmit = async () => {
    if (!selectedStatus) return
    
    setIsSubmitting(true)
    await new Promise(resolve => setTimeout(resolve, 500))
    onSubmit(selectedStatus, notes || undefined, eta || undefined)
    setIsSubmitting(false)
    onOpenChange(false)
    
    // Reset
    setSelectedStatus(null)
    setNotes("")
    setEta("")
  }

  const roleLabel = userRole === "firefighter" ? "Bomberos" : userRole === "police" ? "Policía" : "Autoridad"

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl p-0 overflow-hidden border-2 border-slate-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-700 to-slate-900 px-6 py-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-16 translate-x-16"></div>
          <div className="relative z-10">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-white flex items-center gap-2">
                🚨 Actualizar Estado del Reporte
              </DialogTitle>
              <p className="text-white/90 text-sm mt-2">
                {roleLabel} - Gestión de incidentes
              </p>
            </DialogHeader>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-6 max-h-[70vh] overflow-y-auto">
          {/* Current Status */}
          {currentStatus && (
            <div className="mb-6 p-4 bg-slate-50 rounded-xl border-2 border-slate-200">
              <p className="text-sm font-semibold text-slate-700 mb-1">Estado Actual:</p>
              <p className="text-lg font-bold text-slate-900">{getStatusLabel(currentStatus)}</p>
            </div>
          )}

          {/* Status Options */}
          <div className="space-y-3 mb-6">
            <label className="text-sm font-bold text-slate-900">
              Nuevo Estado <span className="text-red-600">*</span>
            </label>
            <div className="grid grid-cols-1 gap-3">
              {statusOptions.map((option) => {
                const Icon = option.icon
                const isSelected = selectedStatus === option.value
                const isCurrent = currentStatus === option.value
                
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setSelectedStatus(option.value)}
                    disabled={isCurrent}
                    className={`relative p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                      isSelected
                        ? 'border-slate-700 bg-slate-50 shadow-md'
                        : isCurrent
                        ? 'border-slate-200 bg-slate-100 opacity-50 cursor-not-allowed'
                        : 'border-slate-200 hover:border-slate-300 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${option.color} flex items-center justify-center shadow-md`}>
                        <Icon className="w-6 h-6 text-white" strokeWidth={2.5} />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-slate-900 mb-1">{option.label}</h4>
                        <p className="text-xs text-slate-600">{option.description}</p>
                      </div>
                      {isSelected && (
                        <div className="w-6 h-6 bg-slate-900 rounded-full flex items-center justify-center">
                          <CheckCircle2 className="w-4 h-4 text-white" />
                        </div>
                      )}
                      {isCurrent && (
                        <span className="text-xs bg-slate-200 text-slate-600 px-2 py-1 rounded-full font-semibold">
                          Actual
                        </span>
                      )}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* ETA (only for dispatched) */}
          {selectedStatus === "dispatched" && (
            <div className="space-y-2 mb-6">
              <label htmlFor="eta" className="block text-sm font-bold text-slate-900">
                Tiempo Estimado de Llegada (Opcional)
              </label>
              <input
                id="eta"
                type="text"
                placeholder="Ej: 5-10 minutos"
                value={eta}
                onChange={(e) => setEta(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:outline-none focus:border-slate-700 transition-all"
              />
            </div>
          )}

          {/* Notes */}
          <div className="space-y-2">
            <label htmlFor="notes" className="block text-sm font-bold text-slate-900">
              Notas Adicionales (Opcional)
            </label>
            <textarea
              id="notes"
              rows={3}
              placeholder="Ej: Equipo en camino, situación controlada..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:outline-none focus:border-slate-700 transition-all resize-none"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={() => onOpenChange(false)}
            className="flex-1 px-6 py-3 bg-white border-2 border-slate-300 hover:border-slate-400 text-slate-900 font-semibold rounded-xl transition-all"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={!selectedStatus || isSubmitting}
            className="flex-1 px-6 py-3 bg-gradient-to-r from-slate-700 to-slate-900 hover:from-slate-600 hover:to-slate-800 text-white font-bold rounded-xl transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Actualizando...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5" />
                Confirmar Actualización
              </>
            )}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  )
}