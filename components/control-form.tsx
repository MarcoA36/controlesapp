"use client"

import type React from "react"
import { useState } from "react"
import { useControls } from "@/context/controls-context"
import { X, AlertCircle, CheckCircle } from "lucide-react"

interface ControlFormProps {
  location: { lat: number; lng: number } | null
  onClose: () => void
}

export function ControlForm({ location, onClose }: ControlFormProps) {
  const [type, setType] = useState<"policial" | "alcoholemia" | "gendarmeria">("policial")
  const [confidence, setConfidence] = useState(85)
  const [submitted, setSubmitted] = useState(false)
  const { addControl, currentUser } = useControls()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!location) return

    addControl({
      latitude: location.lat,
      longitude: location.lng,
      type,
      reportedBy: currentUser.name,
      confidence,
      confirmations: 0,
      denials: 0,
      confirmed: false,
    })

    setSubmitted(true)
    setTimeout(() => {
      onClose()
      setSubmitted(false)
    }, 2000)
  }

  if (submitted) {
    return (
      <div className="p-8 flex flex-col items-center justify-center text-center">
        <div className="bg-success/10 p-4 rounded-full mb-4">
          <CheckCircle className="w-8 h-8 text-success" />
        </div>
        <h2 className="font-bold text-lg mb-2">Control reportado</h2>
        <p className="text-sm text-muted-foreground mb-4">Otros usuarios pueden ver tu reporte en el mapa</p>
        <div className="text-xs text-success font-medium">+3 puntos de reputación</div>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Reportar Control</h2>
        <button onClick={onClose} className="p-1 hover:bg-muted rounded">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="bg-warning/10 border border-warning/30 rounded-lg p-3 flex gap-2">
        <AlertCircle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
        <p className="text-sm text-card-foreground">
          Haz clic en el mapa para seleccionar la ubicación exacta del control
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-2">Tipo de Control</label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { value: "policial", label: "🚓 Policial", color: "bg-blue-100 border-blue-300" },
              { value: "alcoholemia", label: "🍷 Alcoholemia", color: "bg-orange-100 border-orange-300" },
              { value: "gendarmeria", label: "🚨 Gendarmería", color: "bg-red-100 border-red-300" },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setType(option.value as any)}
                className={`p-2 rounded border-2 text-sm font-medium transition-all ${
                  type === option.value
                    ? `${option.color} border-current`
                    : "bg-muted border-border hover:border-primary/50"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Nivel de Confianza: {confidence}%</label>
          <input
            type="range"
            min="0"
            max="100"
            value={confidence}
            onChange={(e) => setConfidence(Number(e.target.value))}
            className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
          />
          <p className="text-xs text-muted-foreground mt-1">
            {confidence < 50 ? "Baja confianza" : confidence < 80 ? "Confianza media" : "Alta confianza"}
          </p>
        </div>

        <div className="pt-4">
          <button
            type="submit"
            disabled={!location}
            className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {location ? "Reportar Control" : "Selecciona ubicación en el mapa"}
          </button>
        </div>
      </form>
    </div>
  )
}
