"use client"

import { useState, useRef } from "react"
import type { IncidentType } from "@/app/page"
import { Flame, Droplets, AlertTriangle, Camera, X, ChevronRight } from "lucide-react"

interface DetailsStepProps {
  incidentType: IncidentType
  onSubmit: (severity: "low" | "medium" | "high", notes: string) => void
}

export function DetailsStep({ incidentType, onSubmit }: DetailsStepProps) {
  const [severity, setSeverity] = useState<"low" | "medium" | "high" | null>(null)
  const [notes, setNotes] = useState("")
  const [images, setImages] = useState<string[]>([])
  const cameraInputRef = useRef<HTMLInputElement>(null)

  const handleImageCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files) {
      Array.from(files).forEach(file => {
        const reader = new FileReader()
        reader.onloadend = () => {
          setImages(prev => [...prev, reader.result as string])
        }
        reader.readAsDataURL(file)
      })
    }
  }

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = () => {
    if (severity) {
      onSubmit(severity, notes)
    }
  }

  const isFireIncident = incidentType === "fire"

  const severityOptions = [
    {
      value: "low" as const,
      label: "Baja",
      description: "Nivel de precaución",
      emoji: "🟢",
      color: "from-green-400 to-green-600",
      borderColor: "border-green-500",
      bgColor: "bg-green-50",
      textColor: "text-green-700"
    },
    {
      value: "medium" as const,
      label: "Media",
      description: "Alerta",
      emoji: "🟡",
      color: "from-amber-400 to-amber-600",
      borderColor: "border-amber-500",
      bgColor: "bg-amber-50",
      textColor: "text-amber-700"
    },
    {
      value: "high" as const,
      label: "Alta",
      description: "Evacuación/Peligro Inminente",
      emoji: "🔴",
      color: "from-red-500 to-red-700",
      borderColor: "border-red-500",
      bgColor: "bg-red-50",
      textColor: "text-red-700"
    }
  ]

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
          Detalles del incidente
        </h2>
        <p className="text-slate-600 text-balance">
          Ayúdanos a entender la gravedad de la situación
        </p>
      </div>

      {/* Severity Selection */}
      <div className="space-y-3">
        <label className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <AlertTriangle className="w-4 h-4 text-orange-600" />
          Severidad del Riesgo <span className="text-red-600">*</span>
        </label>
        
        <div className="grid grid-cols-1 gap-3">
          {severityOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => setSeverity(option.value)}
              className={`group relative p-4 rounded-2xl border-2 transition-all duration-300 text-left ${
                severity === option.value
                  ? `${option.borderColor} ${option.bgColor} shadow-lg scale-[1.02]`
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-md'
              }`}
            >
              <div className="flex items-center gap-4">
                {/* Icon/Emoji */}
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl transition-transform ${
                  severity === option.value ? 'scale-110' : 'group-hover:scale-105'
                }`}>
                  {option.emoji}
                </div>

                {/* Content */}
                <div className="flex-1">
                  <h4 className={`font-bold text-lg mb-0.5 ${
                    severity === option.value ? option.textColor : 'text-slate-900'
                  }`}>
                    {option.label}
                  </h4>
                  <p className={`text-sm ${
                    severity === option.value ? option.textColor : 'text-slate-600'
                  }`}>
                    {option.description}
                  </p>
                </div>

                {/* Check indicator */}
                {severity === option.value && (
                  <div className={`w-6 h-6 rounded-full bg-gradient-to-br ${option.color} flex items-center justify-center`}>
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Image Capture Section */}
      <div className="space-y-3">
        <label className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <Camera className="w-4 h-4 text-blue-600" />
          Evidencia Fotográfica (Opcional)
        </label>

        {/* Take Photo Button */}
        <button
          onClick={() => cameraInputRef.current?.click()}
          type="button"
          className="w-full flex items-center justify-center gap-3 p-5 bg-gradient-to-br from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white rounded-2xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]"
        >
          <Camera className="w-6 h-6" strokeWidth={2.5} />
          <span className="text-base font-bold">Tomar Foto</span>
        </button>

        {/* Hidden Camera Input */}
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleImageCapture}
          className="hidden"
          multiple
        />

        {/* Image Preview Grid */}
        {images.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-700">
              {images.length} {images.length === 1 ? 'foto capturada' : 'fotos capturadas'}
            </p>
            <div className="grid grid-cols-3 gap-3">
              {images.map((image, index) => (
                <div key={index} className="relative group aspect-square rounded-xl overflow-hidden bg-slate-100 border-2 border-slate-200 shadow-sm">
                  <img 
                    src={image} 
                    alt={`Evidencia ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={() => removeImage(index)}
                    type="button"
                    className="absolute top-1 right-1 w-7 h-7 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                  >
                    <X className="w-4 h-4" strokeWidth={3} />
                  </button>
                  {/* Image number badge */}
                  <div className="absolute bottom-1 left-1 bg-black/60 backdrop-blur-sm text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    {index + 1}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <p className="text-xs text-slate-500 leading-relaxed">
          📸 Las fotos ayudan a las autoridades a evaluar mejor la emergencia
        </p>
      </div>

      {/* Notes Section */}
      <div className="space-y-3">
        <label htmlFor="notes" className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <span className="text-lg">📝</span>
          Notas Adicionales (Opcional)
        </label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Ej: Hay viento fuerte, El agua ya pasó la calle..."
          rows={4}
          className="w-full px-4 py-4 rounded-2xl border-2 border-slate-200 bg-white text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-700 transition-all duration-200 resize-none"
        />
        <p className="text-xs text-slate-500 leading-relaxed">
          Proporciona detalles que puedan ayudar a los brigadistas
        </p>
      </div>

      {/* Info Banner */}
      {!severity && (
        <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-blue-700 leading-relaxed">
              Por favor, selecciona la severidad del riesgo para continuar
            </p>
          </div>
        </div>
      )}

      {/* Submit Button */}
      <button
      type="button"
        onClick={handleSubmit}
        disabled={!severity}
        className={`w-full px-6 py-5 rounded-2xl font-bold text-lg text-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 ${
          isFireIncident
            ? 'bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700'
            : 'bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700'
        }`}
      >
        <AlertTriangle className="w-6 h-6" />
        Confirmar y Enviar Alerta
        <ChevronRight className="w-6 h-6" strokeWidth={3} />
      </button>
    </div>
  )
}