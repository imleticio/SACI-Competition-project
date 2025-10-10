"use client"

import { useState, useEffect } from "react"
import type { Report } from "@/lib/reports"
import { getReportById, addComment } from "@/lib/reports"
import { rateUser, getUserRating } from "@/lib/ratings"
import { useAuth } from "@/lib/auth-context"
import { CommentDialog } from "@/components/comment-dialog"
import { RatingDialog } from "@/components/rating-dialog"
import { formatDistanceToNow } from "date-fns"
import { es } from "date-fns/locale"
import { MapPin, Clock, User, Flame, Droplets, Star, MessageSquare, AlertCircle, Send } from "lucide-react"

interface ReportDetailProps {
  reportId: string
  onBack: () => void
}

export function ReportDetail({ reportId, onBack }: ReportDetailProps) {
  const { user } = useAuth()
  const [report, setReport] = useState<Report | null>(null)
  const [commentDialogOpen, setCommentDialogOpen] = useState(false)
  const [ratingDialogOpen, setRatingDialogOpen] = useState(false)
  const [currentUserRating, setCurrentUserRating] = useState<number | null>(null)

  useEffect(() => {
    const loadReport = () => {
      const loadedReport = getReportById(reportId)
      setReport(loadedReport)

      // Load current user's rating for this report's author
      if (loadedReport && user) {
        const rating = getUserRating(loadedReport.userId, user.id)
        setCurrentUserRating(rating)
      }
    }
    loadReport()

    // Refresh every 3 seconds to catch new comments
    const interval = setInterval(loadReport, 3000)
    return () => clearInterval(interval)
  }, [reportId, user])

  const handleAddComment = async (text: string) => {
    if (!user || !report) return
    addComment(report.id, user.id, `${user.nombre} ${user.apellido}`, text)
    // Reload report to show new comment
    const updatedReport = getReportById(reportId)
    setReport(updatedReport)
  }

  const handleRateUser = (rating: number) => {
    if (!user || !report) return
    const success = rateUser(report.userId, user.id, rating)
    if (success) {
      setCurrentUserRating(rating)
      // Reload report to show updated rating
      const updatedReport = getReportById(reportId)
      setReport(updatedReport)
    }
  }

  if (!report) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 border-4 border-slate-200 border-t-slate-600 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-slate-600 font-medium">Cargando reporte...</p>
      </div>
    )
  }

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

  const isOwnReport = user?.id === report.userId
  const severityStyles = getSeverityStyles(report.severity)
  const isFireIncident = report.incidentType === "fire"

  return (
    <div className="space-y-6">
      {/* Hero Card - Incident Type */}
      <div className={`relative bg-gradient-to-br rounded-3xl p-8 shadow-lg overflow-hidden ${
        isFireIncident 
          ? 'from-orange-500 to-red-600' 
          : 'from-blue-500 to-cyan-600'
      }`}>
        {/* Decorative Elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-32 translate-x-32"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full blur-3xl translate-y-24 -translate-x-24"></div>
        
        <div className="relative z-10 flex items-start gap-5">
          {/* Icon */}
          <div className="flex-shrink-0 w-20 h-20 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center shadow-xl">
            {isFireIncident ? (
              <Flame className="w-10 h-10 text-white" strokeWidth={2.5} />
            ) : (
              <Droplets className="w-10 h-10 text-white" strokeWidth={2.5} />
            )}
          </div>

          {/* Content */}
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-white mb-2">
              {isFireIncident ? "🔥 Incendio Reportado" : "💧 Inundación Reportada"}
            </h1>
            <div className="flex items-center gap-3 text-white/90 text-sm mb-4">
              <div className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                <span>{formatDistanceToNow(new Date(report.timestamp), { addSuffix: true, locale: es })}</span>
              </div>
            </div>

            {/* Severity Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-xl rounded-full border border-white/30">
              <AlertCircle className="w-4 h-4 text-white" />
              <span className="text-sm font-semibold text-white">
                Severidad: {getSeverityLabel(report.severity)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* User Info Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4 flex-1">
            {/* Avatar */}
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-lg font-bold shadow-md flex-shrink-0">
              {report.userName.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </div>
            
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-lg text-slate-900 mb-1">{report.userName}</h3>
              
              {/* Rating */}
              <div className="flex items-center gap-2 mb-2">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(report.userRating)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-slate-600">
                  {report.userRating.toFixed(1)} ({report.ratingCount || 0})
                </span>
              </div>

              {currentUserRating && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 rounded-lg text-xs text-blue-700 font-medium">
                  <Star className="w-3 h-3 fill-blue-500 text-blue-500" />
                  Tu calificación: {currentUserRating} estrellas
                </div>
              )}
            </div>
          </div>

          {/* Rate Button */}
          {!isOwnReport && (
            <button
              onClick={() => setRatingDialogOpen(true)}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl transition-all duration-200 shadow-sm hover:shadow-md"
            >
              {currentUserRating ? "Actualizar" : "Calificar"}
            </button>
          )}
        </div>
      </div>

      {/* Location Card */}
      {report.location && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
              <MapPin className="w-6 h-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <h4 className="font-bold text-slate-900 mb-2">📍 Ubicación</h4>
              <p className="text-sm font-mono text-slate-600 bg-slate-50 px-3 py-2 rounded-lg inline-block mb-2">
                {report.location.lat.toFixed(6)}, {report.location.lng.toFixed(6)}
              </p>
              {report.location.reference && (
                <p className="text-sm text-slate-700 mt-2 leading-relaxed">
                  {report.location.reference}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Notes Card */}
      {report.notes && (
        <div className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl border border-slate-200 p-6 shadow-sm">
          <h4 className="font-bold text-slate-900 mb-3 flex items-center gap-2">
            <span className="text-lg">📝</span>
            Notas Adicionales
          </h4>
          <p className="text-slate-700 leading-relaxed">{report.notes}</p>
        </div>
      )}

      {/* Comments Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-slate-100 bg-slate-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                <MessageSquare className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900">Comentarios</h4>
                <p className="text-xs text-slate-600">
                  {report.comments.length} {report.comments.length === 1 ? 'comentario' : 'comentarios'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setCommentDialogOpen(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-all duration-200 shadow-sm hover:shadow-md"
            >
              <Send className="w-4 h-4" />
              Comentar
            </button>
          </div>
        </div>

        {/* Comments List */}
        <div className="p-6">
          {report.comments.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="w-8 h-8 text-slate-400" />
              </div>
              <p className="text-slate-600 font-medium mb-1">No hay comentarios aún</p>
              <p className="text-sm text-slate-500">Sé el primero en comentar sobre este reporte</p>
            </div>
          ) : (
            <div className="space-y-4">
              {report.comments.map((comment) => (
                <div
                  key={comment.id}
                  className="bg-slate-50 rounded-xl p-4 hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    {/* Avatar */}
                    <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                      {comment.userName.split(' ').map(n => n[0]).join('').slice(0, 2)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <p className="font-semibold text-slate-900 text-sm">{comment.userName}</p>
                        <span className="text-xs text-slate-500">
                          {formatDistanceToNow(new Date(comment.timestamp), { addSuffix: true, locale: es })}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed">{comment.text}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <CommentDialog open={commentDialogOpen} onOpenChange={setCommentDialogOpen} onSubmit={handleAddComment} />
      <RatingDialog
        open={ratingDialogOpen}
        onOpenChange={setRatingDialogOpen}
        userName={report.userName}
        currentRating={currentUserRating}
        onSubmit={handleRateUser}
      />
    </div>
  )
}