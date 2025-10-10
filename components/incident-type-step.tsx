"use client"

import type { IncidentType } from "@/app/page"
import { Info } from "lucide-react"

interface IncidentTypeStepProps {
  onSelect: (type: IncidentType) => void
}

export function IncidentTypeStep({ onSelect }: IncidentTypeStepProps) {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="text-center space-y-3">
        <h2 className="text-3xl font-bold text-slate-900 text-balance">
          ¿Qué tipo de incidente reportas?
        </h2>
        <p className="text-slate-600 text-balance max-w-md mx-auto">
          Selecciona el tipo de emergencia para continuar con el reporte
        </p>
      </div>

      {/* Incident Cards */}
      <div className="grid grid-cols-2 gap-4 pt-2">
        {/* Fire Card */}
        <button
          onClick={() => onSelect("fire")}
          className="group relative overflow-hidden rounded-3xl p-8 transition-all duration-300 hover:scale-105 active:scale-95 shadow-xl hover:shadow-2xl bg-gradient-to-br from-orange-500 via-orange-600 to-red-600"
        >
          {/* Decorative Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Content */}
          <div className="relative z-10 flex flex-col items-center gap-4">
            {/* Emoji */}
            <div className="text-6xl">🔥</div>
            
            {/* Text */}
            <div className="text-center">
              <h3 className="text-xl font-bold text-white mb-1">
                Incendio
              </h3>
              <p className="text-white/90 text-sm">
                Fuego o humo
              </p>
            </div>
          </div>
        </button>

        {/* Flood Card */}
        <button
          onClick={() => onSelect("flood")}
          className="group relative overflow-hidden rounded-3xl p-8 transition-all duration-300 hover:scale-105 active:scale-95 shadow-xl hover:shadow-2xl bg-gradient-to-br from-blue-500 via-blue-600 to-cyan-600"
        >
          {/* Decorative Background */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Content */}
          <div className="relative z-10 flex flex-col items-center gap-4">
            {/* Emoji */}
            <div className="text-6xl">🌊</div>
            
            {/* Text */}
            <div className="text-center">
              <h3 className="text-xl font-bold text-white mb-1">
                Inundación
              </h3>
              <p className="text-white/90 text-sm">
                Agua o lluvia
              </p>
            </div>
          </div>
        </button>
      </div>

      {/* Info Banner */}
      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl border border-blue-100 p-5 shadow-sm">
        <div className="flex gap-4">
          <div className="flex-shrink-0 w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
            <Info className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-slate-900 mb-1.5 text-sm">
              Información importante
            </h4>
            <p className="text-sm text-slate-700 leading-relaxed">
              Tu reporte ayudará a alertar a otros brigadistas y autoridades sobre la emergencia. Responde con precisión para una respuesta más efectiva.
            </p>
          </div>
        </div>
      </div>

      {/* Emergency Contact Info */}
      <div className="bg-red-50 rounded-2xl border border-red-100 p-5 shadow-sm">
        <div className="flex gap-4">
          <div className="flex-shrink-0 w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center">
            <span className="text-2xl">🚨</span>
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-red-900 mb-1.5 text-sm">
              Emergencia inmediata
            </h4>
            <p className="text-sm text-red-700 leading-relaxed">
              Si estás en peligro inminente, llama al <strong className="font-bold">911</strong> antes de hacer el reporte.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}