"use client"

import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { LoginScreen } from "@/components/login-screen"
import { RegisterScreen } from "@/components/register-screen"
import { IncidentTypeStep } from "@/components/incident-type-step"
import { LocationStep } from "@/components/location-step"
import { DetailsStep } from "@/components/details-step"
import { SuccessScreen } from "@/components/success-screen"
import { StepIndicator } from "@/components/step-indicator"
import { ReportsFeed } from "@/components/reports-feed"
import { ReportDetail } from "@/components/report-detail"
import { MapView } from "@/components/map-view"
import { Plus, List, MapPin, ArrowLeft, LogOut, Flame, Droplets, Map } from "lucide-react"
import type { Report } from "@/lib/reports"

export type IncidentType = "fire" | "flood" | null

export interface AlertData {
  incidentType: IncidentType
  location: {
    lat: number
    lng: number
    reference?: string
  } | null
  severity: "low" | "medium" | "high" | null
  notes?: string
   images?: string[]
}

type View = "create" | "feed" | "detail" | "map"

export default function Home() {
  const { user, login, register, logout, isLoading } = useAuth()
  const [authView, setAuthView] = useState<"login" | "register">("login")
  const [view, setView] = useState<View>("create")
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null)

  const [step, setStep] = useState(1)
  const [alertData, setAlertData] = useState<AlertData>({
    incidentType: null,
    location: null,
    severity: null,
    notes: "",
  })

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-slate-700 to-slate-900 rounded-2xl flex items-center justify-center shadow-lg mx-auto mb-4">
            <MapPin className="w-10 h-10 text-white animate-pulse" strokeWidth={2.5} />
          </div>
          <p className="text-slate-600 font-medium">Cargando SACI...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    if (authView === "login") {
      return <LoginScreen onLogin={login} onSwitchToRegister={() => setAuthView("register")} />
    }
    return <RegisterScreen onRegister={register} onSwitchToLogin={() => setAuthView("login")} />
  }

  const handleIncidentSelect = (type: IncidentType) => {
    setAlertData({ ...alertData, incidentType: type })
    setStep(2)
  }

  const handleLocationConfirm = (location: AlertData["location"]) => {
    setAlertData({ ...alertData, location })
    setStep(3)
  }

  const handleSubmit = (
  severity: AlertData["severity"],
  notes: string,
  images?: string[]
) => {
  setAlertData({ ...alertData, severity, notes, images })
  setStep(4)
}

  const handleReset = () => {
    setAlertData({
      incidentType: null,
      location: null,
      severity: null,
      notes: "",
    })
    setStep(1)
    setView("create")
  }

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1)
    }
  }

  const handleViewReports = () => {
    setView("feed")
    setStep(1)
    setAlertData({
      incidentType: null,
      location: null,
      severity: null,
      notes: "",
    })
  }

  const handleCreateReport = () => {
    setView("create")
    setStep(1)
    setAlertData({
      incidentType: null,
      location: null,
      severity: null,
      notes: "",
    })
  }

  const handleReportClick = (report: Report) => {
    setSelectedReportId(report.id)
    setView("detail")
  }

  const handleBackToFeed = () => {
    setSelectedReportId(null)
    setView("feed")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50">
      {/* Header Moderno */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/50 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo y Título */}
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 bg-gradient-to-br from-slate-700 to-slate-900 rounded-xl flex items-center justify-center shadow-md">
                <MapPin className="w-6 h-6 text-white" strokeWidth={2.5} />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-900 tracking-tight">SACI</h1>
                <p className="text-xs text-slate-500">Sistema de Alerta Temprana</p>
              </div>
            </div>

            {/* Acciones Header */}
            <div className="flex items-center gap-2">
              {view === "create" && step > 1 && step < 4 && (
                <button
                  onClick={handleBack}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all duration-200"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">Atrás</span>
                </button>
              )}
              
              {view === "detail" && (
                <button
                  onClick={handleBackToFeed}
                  className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all duration-200"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">Volver</span>
                </button>
              )}

              {/* User Avatar con Dropdown-style info */}
              <div className="group relative">
                <button className="w-9 h-9 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-sm hover:shadow-md transition-all duration-200 hover:scale-105">
                  {user.nombre.charAt(0)}{user.apellido.charAt(0)}
                </button>
                
                {/* Tooltip on hover - con pointer-events-auto para mantenerlo visible */}
                <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 p-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-auto">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center text-white font-bold">
                      {user.nombre.charAt(0)}{user.apellido.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-slate-900 truncate">
                        {user.nombre} {user.apellido}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-slate-100">
                    <button
                      onClick={logout}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200"
                    >
                      <LogOut className="w-4 h-4" />
                      Cerrar Sesión
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs - Mejorado */}
      {view !== "detail" && (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-1.5 shadow-sm border border-slate-200/50 inline-flex gap-1">
            <button
              onClick={handleViewReports}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-all duration-300 ${
                view === "feed"
                  ? "bg-white text-slate-900 shadow-md shadow-slate-900/10"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
              }`}
            >
              <List className="w-4 h-4" />
              <span className="hidden sm:inline">Reportes</span>
            </button>
            <button
              onClick={handleCreateReport}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all duration-300 ${
                view === "create"
                  ? "bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-lg shadow-orange-500/30 scale-110"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
              }`}
            >
              <Plus className="w-5 h-5" strokeWidth={2.5} />
              <span className="font-extrabold">Crear Reporte</span>
            </button>
            <button
              onClick={() => setView("map")}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-sm transition-all duration-300 ${
                view === "map"
                  ? "bg-white text-slate-900 shadow-md shadow-slate-900/10"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
              }`}
            >
              <Map className="w-4 h-4" />
              <span className="hidden sm:inline">Mapa</span>
            </button>
          </div>
        </div>
      )}

      {/* Step Indicator - Mejorado */}
      {view === "create" && step < 4 && (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pb-6">
          <div className="bg-white/60 backdrop-blur-sm rounded-2xl p-6 border border-slate-200/50">
            <StepIndicator currentStep={step} />
          </div>
        </div>
      )}

      {/* Badge de tipo de incidente (si está en creación) */}
      {view === "create" && alertData.incidentType && step > 1 && step < 4 && (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 pb-4">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full border border-slate-200/50 shadow-sm">
            {alertData.incidentType === "fire" ? (
              <>
                <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
                <Flame className="w-4 h-4 text-orange-600" />
                <span className="text-sm font-semibold text-slate-900">Incendio</span>
              </>
            ) : (
              <>
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                <Droplets className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-semibold text-slate-900">Inundación</span>
              </>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 pb-8">
        <div className="bg-white/40 backdrop-blur-sm rounded-3xl border border-white/60 shadow-xl shadow-slate-900/5 overflow-hidden min-h-[400px]">
          <div className="p-6 sm:p-8">
            {view === "feed" && <ReportsFeed onReportClick={handleReportClick} />}
            {view === "map" && <MapView />}
            {view === "detail" && selectedReportId && (
              <ReportDetail reportId={selectedReportId} onBack={handleBackToFeed} />
            )}
            {view === "create" && (
              <>
                {step === 1 && <IncidentTypeStep onSelect={handleIncidentSelect} />}
                {step === 2 && <LocationStep incidentType={alertData.incidentType} onConfirm={handleLocationConfirm} />}
                {step === 3 && <DetailsStep incidentType={alertData.incidentType} onSubmit={handleSubmit} />}
                {step === 4 && (
                  <SuccessScreen alertData={alertData} onReset={handleReset} onViewReports={handleViewReports} />
                )}
              </>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-4xl mx-auto px-4 sm:px-6 py-8 text-center">
        <p className="text-xs text-slate-500">
          Powered by SACI © 2025 · Protegiendo comunidades
        </p>
      </footer>
    </div>
  )
}