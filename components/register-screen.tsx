"use client"

import type React from "react"
import { useState, useRef } from "react"
import { Mail, Lock, User, CreditCard, AlertCircle, MapPin, Check } from "lucide-react"

interface RegisterScreenProps {
  onRegister: (data: RegisterData) => Promise<boolean>
  onSwitchToLogin: () => void
}

interface RegisterData {
  email: string
  password: string
  dni: string
  nombre: string
  apellido: string
}

export function RegisterScreen({ onRegister, onSwitchToLogin }: RegisterScreenProps) {
  const [formData, setFormData] = useState<RegisterData>({
    email: "",
    password: "",
    dni: "",
    nombre: "",
    apellido: "",
  })
  const [confirmPassword, setConfirmPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [focusedField, setFocusedField] = useState("")
  const submittingRef = useRef(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Prevent double submission
    if (submittingRef.current || isLoading) {
      console.log("Form submission already in progress, ignoring...")
      return
    }

    if (formData.password !== confirmPassword) {
      alert("Las contraseñas no coinciden")
      return
    }

    if (formData.dni.length < 7) {
      alert("El DNI debe tener al menos 7 caracteres")
      return
    }

    submittingRef.current = true
    setIsLoading(true)
    
    try {
      const success = await onRegister(formData)
      
      if (!success) {
        submittingRef.current = false
      }
      // If success, don't reset the flag - user will be redirected
    } catch (error) {
      console.error("Error during registration:", error)
      submittingRef.current = false
    } finally {
      setIsLoading(false)
    }
  }

  // Validación de contraseña
  const passwordStrength = {
    length: formData.password.length >= 6,
    match: formData.password === confirmPassword && confirmPassword.length > 0,
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Elementos decorativos de fondo */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute top-20 right-20 w-64 h-64 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute top-40 left-20 w-64 h-64 bg-cyan-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-40 w-64 h-64 bg-orange-200 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      {/* Card principal */}
      <div className="w-full max-w-md relative z-10">
        <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl shadow-slate-900/10 border border-white/20 overflow-hidden">
          {/* Header */}
          <div className="px-8 pt-10 pb-6 text-center relative">
            {/* Logo */}
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-slate-700 to-slate-900 rounded-2xl flex items-center justify-center shadow-lg transform hover:scale-105 transition-transform duration-300">
                <div className="relative">
                  <MapPin className="w-10 h-10 text-white" strokeWidth={2.5} />
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>

            {/* Título */}
            <h1 className="text-3xl font-bold text-slate-900 mb-2 tracking-tight">
              Crear Cuenta
            </h1>
            <p className="text-slate-600 text-sm">
              Únete a la red de protección comunitaria
            </p>
          </div>

          {/* Formulario */}
          <div className="px-8 pb-10">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* DNI */}
              <div className="space-y-2">
                <label htmlFor="dni" className="block text-sm font-semibold text-slate-700">
                  DNI
                </label>
                <div className="relative group">
                  <CreditCard className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-200 ${
                    focusedField === 'dni' ? 'text-slate-700' : 'text-slate-400'
                  }`} />
                  <input
                    id="dni"
                    type="text"
                    placeholder="12345678"
                    value={formData.dni}
                    onChange={(e) => setFormData({ ...formData, dni: e.target.value })}
                    onFocus={() => setFocusedField('dni')}
                    onBlur={() => setFocusedField('')}
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-700 focus:bg-white transition-all duration-200"
                    required
                  />
                </div>
              </div>

              {/* Nombre y Apellido */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label htmlFor="nombre" className="block text-sm font-semibold text-slate-700">
                    Nombre
                  </label>
                  <div className="relative group">
                    <User className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-200 ${
                      focusedField === 'nombre' ? 'text-slate-700' : 'text-slate-400'
                    }`} />
                    <input
                      id="nombre"
                      type="text"
                      placeholder="Juan"
                      value={formData.nombre}
                      onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                      onFocus={() => setFocusedField('nombre')}
                      onBlur={() => setFocusedField('')}
                      className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-700 focus:bg-white transition-all duration-200"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label htmlFor="apellido" className="block text-sm font-semibold text-slate-700">
                    Apellido
                  </label>
                  <div className="relative group">
                    <User className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-200 ${
                      focusedField === 'apellido' ? 'text-slate-700' : 'text-slate-400'
                    }`} />
                    <input
                      id="apellido"
                      type="text"
                      placeholder="Pérez"
                      value={formData.apellido}
                      onChange={(e) => setFormData({ ...formData, apellido: e.target.value })}
                      onFocus={() => setFocusedField('apellido')}
                      onBlur={() => setFocusedField('')}
                      className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-700 focus:bg-white transition-all duration-200"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label htmlFor="email" className="block text-sm font-semibold text-slate-700">
                  Correo Electrónico
                </label>
                <div className="relative group">
                  <Mail className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-200 ${
                    focusedField === 'email' ? 'text-slate-700' : 'text-slate-400'
                  }`} />
                  <input
                    id="email"
                    type="email"
                    placeholder="tu@email.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField('')}
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-700 focus:bg-white transition-all duration-200"
                    required
                  />
                </div>
              </div>

              {/* Contraseña */}
              <div className="space-y-2">
                <label htmlFor="password" className="block text-sm font-semibold text-slate-700">
                  Contraseña
                </label>
                <div className="relative group">
                  <Lock className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-200 ${
                    focusedField === 'password' ? 'text-slate-700' : 'text-slate-400'
                  }`} />
                  <input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField('')}
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-700 focus:bg-white transition-all duration-200"
                    required
                    minLength={6}
                  />
                </div>
              </div>

              {/* Confirmar Contraseña */}
              <div className="space-y-2">
                <label htmlFor="confirmPassword" className="block text-sm font-semibold text-slate-700">
                  Confirmar Contraseña
                </label>
                <div className="relative group">
                  <Lock className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-200 ${
                    focusedField === 'confirmPassword' ? 'text-slate-700' : 'text-slate-400'
                  }`} />
                  <input
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    onFocus={() => setFocusedField('confirmPassword')}
                    onBlur={() => setFocusedField('')}
                    className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-2 border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-700 focus:bg-white transition-all duration-200"
                    required
                    minLength={6}
                  />
                </div>
              </div>

              {/* Indicadores de validación */}
              {(formData.password.length > 0 || confirmPassword.length > 0) && (
                <div className="space-y-2 p-3 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-2 text-xs">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center transition-colors ${
                      passwordStrength.length ? 'bg-green-500' : 'bg-slate-300'
                    }`}>
                      {passwordStrength.length && <Check className="w-3 h-3 text-white" />}
                    </div>
                    <span className={passwordStrength.length ? 'text-green-700' : 'text-slate-600'}>
                      Mínimo 6 caracteres
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <div className={`w-4 h-4 rounded-full flex items-center justify-center transition-colors ${
                      passwordStrength.match ? 'bg-green-500' : 'bg-slate-300'
                    }`}>
                      {passwordStrength.match && <Check className="w-3 h-3 text-white" />}
                    </div>
                    <span className={passwordStrength.match ? 'text-green-700' : 'text-slate-600'}>
                      Las contraseñas coinciden
                    </span>
                  </div>
                </div>
              )}

              {/* Botón de registro */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold py-4 rounded-xl shadow-lg shadow-orange-500/20 hover:shadow-xl hover:shadow-orange-500/30 transition-all duration-300 transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                    Registrando...
                  </div>
                ) : (
                  "Crear Cuenta"
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-slate-500">o</span>
              </div>
            </div>

            {/* Login */}
            <div className="text-center">
              <p className="text-sm text-slate-600">
                ¿Ya tienes cuenta?{" "}
                <button 
                  type="button"
                  onClick={onSwitchToLogin}
                  className="text-slate-900 font-semibold hover:text-slate-700 transition-colors duration-200"
                >
                  Inicia sesión aquí
                </button>
              </p>
            </div>

            {/* Info de privacidad */}
            <div className="mt-6 p-4 bg-blue-50 border border-blue-100 rounded-xl">
              <div className="flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-blue-900 mb-1">
                    Protección de Datos
                  </p>
                  <p className="text-xs text-blue-700">
                    Tu información está protegida y solo se usa para alertas de emergencia
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-slate-500 mt-6">
          Powered by SACI © 2025 · Protegiendo comunidades
        </p>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(30px, -50px) scale(1.1);
          }
          66% {
            transform: translate(-20px, 20px) scale(0.9);
          }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
      `}</style>
    </div>
  )
}