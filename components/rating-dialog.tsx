"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Star } from "lucide-react"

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

  useEffect(() => {
    if (currentRating) {
      setSelectedRating(currentRating)
    }
  }, [currentRating])

  const handleSubmit = () => {
    if (selectedRating > 0) {
      onSubmit(selectedRating)
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Calificar Usuario</DialogTitle>
          <DialogDescription>
            {currentRating ? "Actualiza tu calificación de" : "Califica a"} {userName}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6 py-4">
          <div className="flex justify-center gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setSelectedRating(star)}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
                className="transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary rounded-full p-1"
              >
                <Star
                  className={`w-10 h-10 transition-colors ${
                    star <= (hoveredRating || selectedRating)
                      ? "fill-warning text-warning"
                      : "fill-none text-muted-foreground"
                  }`}
                />
              </button>
            ))}
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              {selectedRating === 0 && "Selecciona una calificación"}
              {selectedRating === 1 && "Muy malo"}
              {selectedRating === 2 && "Malo"}
              {selectedRating === 3 && "Regular"}
              {selectedRating === 4 && "Bueno"}
              {selectedRating === 5 && "Excelente"}
            </p>
          </div>
        </div>
        <div className="flex gap-2 justify-end">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={selectedRating === 0}>
            {currentRating ? "Actualizar Calificación" : "Enviar Calificación"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
