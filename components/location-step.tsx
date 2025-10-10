"use client"

import { useState, useEffect } from "react"
import type { IncidentType } from "@/app/page"
import { MapPin, Navigation, ChevronRight, AlertCircle, Flame, Droplets } from "lucide-react"

interface LocationStepProps {
  incidentType: IncidentType
  onConfirm: (location: { lat: number; lng: number; reference?: string }) => void
}

export function LocationStep({ incidentType, onConfirm }: LocationStepProps) {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [reference, setReference] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getCurrentLocation()
  }, [])

  const getCurrentLocation = () => {
    setLoading(true)
    setError(null)

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
          setLoading(false)
        },
        (error) => {
          console.error("Error getting location:", error)
          setError("No se pudo obtener tu ubicación. Por favor, verifica los permisos.")
          // Set a default location for demo purposes
          setLocation({ lat: 19.4326, lng: -99.1332 })
          setLoading(false)
        },
      )
    } else {
      setError("Tu navegador no soporta geolocalización.")
      setLocation({ lat: 19.4326, lng: -99.1332 })
      setLoading(false)
    }
  }

  const handleConfirm = () => {
    if (location) {
      onConfirm({ ...location, reference: reference || undefined })
    }
  }

  const isFireIncident = incidentType === "fire"

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header with Badge */}
      <div className="text-center space-y-4">
        <div className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold shadow-lg ${
          isFireIncident 
            ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white' 
            : 'bg-gradient-to-r from-blue-500 to-cyan-600 text-white'
        }`}>
          {isFireIncident ? (
            <Flame className="w-4 h-4" />
          ) : (
            <Droplets className="w-4 h-4" />
          )}
          <span>{isFireIncident ? "Incendio" : "Inundación"}</span>
        </div>
        
        <h2 className="text-3xl font-bold text-slate-900 text-balance">
          Confirma la ubicación
        </h2>
        <p className="text-slate-600 text-balance">
          Verifica que la ubicación del incidente sea correcta
        </p>
      </div>

      {/* Map Container */}
      <div className="relative rounded-3xl overflow-hidden shadow-2xl border-2 border-slate-200 bg-slate-100">
        <div className="aspect-square relative">
          {loading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
              <div className="flex flex-col items-center gap-4">
                <div className="relative">
                  <div className="w-16 h-16 border-4 border-slate-300 border-t-slate-700 rounded-full animate-spin" />
                  <MapPin className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-slate-600" />
                </div>
                <p className="text-sm font-medium text-slate-700">Obteniendo ubicación...</p>
              </div>
            </div>
          ) : (
            <>
              {/* Map Placeholder */}
              <div className="w-full h-full bg-gradient-to-br from-blue-100 via-cyan-50 to-green-100">
                <div className="absolute inset-0 opacity-20">
                  <svg className="w-full h-full" viewBox="0 0 100 100">
                    <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                      <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeWidth="0.5"/>
                    </pattern>
                    <rect width="100" height="100" fill="url(#grid)" className="text-slate-400" />
                  </svg>
                </div>
              </div>
              
              {/* Location Pin */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative">
                  {/* Pulse Effect */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className={`w-24 h-24 rounded-full animate-ping opacity-20 ${
                      isFireIncident ? 'bg-orange-500' : 'bg-blue-500'
                    }`} />
                  </div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className={`w-16 h-16 rounded-full animate-pulse opacity-30 ${
                      isFireIncident ? 'bg-orange-400' : 'bg-blue-400'
                    }`} />
                  </div>
                  
                  {/* Pin Icon */}
                  <div className="relative">
                    <MapPin className={`w-16 h-16 drop-shadow-2xl ${
                      isFireIncident ? 'text-orange-600' : 'text-blue-600'
                    }`} strokeWidth={2.5} fill="currentColor" />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Location Info Card */}
        {location && (
          <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur-xl rounded-2xl p-4 shadow-xl border border-slate-200">
            <div className="flex items-start gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                isFireIncident ? 'bg-orange-100' : 'bg-blue-100'
              }`}>
                <MapPin className={`w-5 h-5 ${
                  isFireIncident ? 'text-orange-600' : 'text-blue-600'
                }`} />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-sm text-slate-900 mb-1">
                  📍 Tu ubicación actual
                </h4>
                <p className="text-xs text-slate-600 font-mono bg-slate-50 px-2 py-1 rounded inline-block">
                  {location.lat.toFixed(6)}, {location.lng.toFixed(6)}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700 leading-relaxed">{error}</p>
          </div>
        </div>
      )}

      {/* Update Location Button */}
      <button
        onClick={getCurrentLocation}
        disabled={loading}
        className="w-full px-6 py-4 bg-white border-2 border-slate-300 hover:border-slate-400 rounded-2xl font-semibold text-slate-900 transition-all duration-200 hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        <Navigation className="w-5 h-5" />
        Actualizar Ubicación GPS
      </button>

      {/* Reference Input */}
      <div className="space-y-3">
        <label htmlFor="reference" className="block text-sm font-bold text-slate-900">
          Referencia (Opcional)
        </label>
        <div className="relative">
          <input
            id="reference"
            type="text"
            value={reference}
            onChange={(e) => setReference(e.target.value)}
            placeholder="Ej: Cerca de la escuela primaria"
            className="w-full px-4 py-4 rounded-2xl border-2 border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-700 transition-all duration-200"
          />
        </div>
        <p className="text-xs text-slate-500 leading-relaxed">
          Proporciona detalles que ayuden a ubicar el incidente más fácilmente
        </p>
      </div>

      {/* Confirm Button */}
      <button
        onClick={handleConfirm}
        disabled={!location}
        className={`w-full px-6 py-5 rounded-2xl font-bold text-lg text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 ${
          isFireIncident
            ? 'bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700'
            : 'bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700'
        }`}
      >
        Continuar
        <ChevronRight className="w-6 h-6" strokeWidth={3} />
      </button>
    </div>
  )
}