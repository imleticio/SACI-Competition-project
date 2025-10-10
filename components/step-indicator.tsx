import { Check } from "lucide-react"

interface StepIndicatorProps {
  currentStep: number
}

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  const steps = [
    { number: 1, label: "Tipo", icon: "📋" },
    { number: 2, label: "Ubicación", icon: "📍" },
    { number: 3, label: "Detalles", icon: "✍️" },
  ]

  return (
    <div className="relative">
      {/* Progress Bar Background */}
      <div className="absolute top-5 left-0 right-0 h-1 bg-slate-200 rounded-full" />
      
      {/* Progress Bar Fill */}
      <div 
        className="absolute top-5 left-0 h-1 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full transition-all duration-500 ease-out"
        style={{ 
          width: currentStep === 1 ? '0%' : currentStep === 2 ? '50%' : '100%' 
        }}
      />

      {/* Steps */}
      <div className="relative flex items-center justify-between">
        {steps.map((step, index) => {
          const isCompleted = currentStep > step.number
          const isCurrent = currentStep === step.number
          const isPending = currentStep < step.number

          return (
            <div key={step.number} className="flex flex-col items-center z-10">
              {/* Step Circle */}
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                  isCompleted
                    ? "bg-gradient-to-br from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/30 scale-100"
                    : isCurrent
                    ? "bg-gradient-to-br from-slate-700 to-slate-900 text-white shadow-lg shadow-slate-900/30 scale-110 ring-4 ring-slate-200"
                    : "bg-white text-slate-400 border-2 border-slate-200 scale-100"
                }`}
              >
                {isCompleted ? (
                  <Check className="w-5 h-5" strokeWidth={3} />
                ) : (
                  <span className={isCurrent ? "scale-110" : ""}>
                    {step.number}
                  </span>
                )}
              </div>

              {/* Step Label */}
              <div className="mt-3 text-center">
                <span
                  className={`text-xs font-semibold block transition-colors duration-300 ${
                    isCompleted || isCurrent
                      ? "text-slate-900"
                      : "text-slate-400"
                  }`}
                >
                  {step.label}
                </span>
                {isCurrent && (
                  <div className="mt-1 flex justify-center">
                    <div className="w-1.5 h-1.5 bg-slate-900 rounded-full animate-pulse" />
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}