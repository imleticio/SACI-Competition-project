"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Star, Sparkles } from "lucide-react"

interface RatingDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  userName: string
  currentRating: number | null
  onSubmit: (rating: number) => void
}

export function RatingDialog({ open, onOpenChange, userName, currentRating, onSubmit }: RatingDialogProps) {
  const [selectedRating, setSelectedRating] = useState<number>(currentRating || 0)
  const [hoveredRating, setHoveredRating] = useState<number>(0)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (currentRating) {
      setSelectedRating(currentRating)
    }
  }, [currentRating])

  const handleSubmit = async () => {
    if (selectedRating > 0 && !isSubmitting) {
      setIsSubmitting(true)
      await new Promise(resolve => setTimeout(resolve, 500)) // Simular delay
      onSubmit(selectedRating)
      setIsSubmitting(false)
      onOpenChange(false)
    }
  }

  const ratingLabels = {
    0: "Selecciona una calificación",
    1: "⭐ Muy malo",
    2: "⭐⭐ Malo", 
    3: "⭐⭐⭐ Regular",
    4: "⭐⭐⭐⭐ Bueno",
    5: "⭐⭐⭐⭐⭐ Excelente"
  }

  const activeRating = hoveredRating || selectedRating

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden border-2 border-slate-200">
        {/* Header con gradiente */}
        <div className="bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-16 translate-x-16"></div>
          <div className="relative z-10">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-6 h-6" />
                Calificar Usuario
              </DialogTitle>
              <DialogDescription className="text-white/90 text-base mt-2">
                {currentRating ? "Actualiza tu calificación de" : "Califica a"}{" "}
                <span className="font-semibold">{userName}</span>
              </DialogDescription>
            </DialogHeader>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-8">
          {/* Stars */}
          <div className="flex justify-center gap-3 mb-6">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setSelectedRating(star)}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
                className="transition-all duration-200 hover:scale-125 focus:outline-none focus:ring-4 focus:ring-amber-200 rounded-full p-1 group"
              >
                <Star
                  className={`w-12 h-12 transition-all duration-200 ${
                    star <= activeRating
                      ? "fill-amber-400 text-amber-400 drop-shadow-lg"
                      : "fill-none text-slate-300 group-hover:text-slate-400"
                  }`}
                  strokeWidth={2}
                />
              </button>
            ))}
          </div>

          {/* Rating Label */}
          <div className="text-center mb-8">
            <div className={`inline-flex items-center gap-2 px-6 py-3 rounded-2xl transition-all duration-300 ${
              selectedRating > 0 
                ? 'bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200' 
                : 'bg-slate-50 border-2 border-slate-200'
            }`}>
              <p className={`font-bold text-lg ${
                selectedRating > 0 ? 'text-amber-700' : 'text-slate-600'
              }`}>
                {ratingLabels[activeRating as keyof typeof ratingLabels]}
              </p>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="flex-1 px-6 py-3.5 bg-white border-2 border-slate-300 hover:border-slate-400 text-slate-900 font-semibold rounded-xl transition-all duration-200 hover:shadow-md"
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              disabled={selectedRating === 0 || isSubmitting}
              className="flex-1 px-6 py-3.5 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-500 hover:to-orange-600 text-white font-bold rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Enviando...
                </>
              ) : (
                <>
                  <Star className="w-5 h-5" fill="currentColor" />
                  {currentRating ? "Actualizar" : "Enviar"}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Info footer */}
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 border-t-2 border-blue-100 px-6 py-4">
          <div className="flex items-center justify-center gap-2">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-lg">💡</span>
            </div>
            <p className="text-sm text-blue-700 font-medium">
              Tu calificación ayuda a crear una comunidad confiable
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}