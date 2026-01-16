"use client"

import { useState, useEffect } from "react"
import type { Control } from "@/context/controls-context"
import { useControls } from "@/context/controls-context"
import { ThumbsUp, ThumbsDown, Clock, AlertCircle } from "lucide-react"
import { getControlTypeLabel, getTimeAgo, getConfidenceBadgeColor } from "@/lib/utils"

interface ControlCardProps {
  control: Control
}

export function ControlCard({ control }: ControlCardProps) {
  const { confirmControl, denyControl, currentUser } = useControls()
  const [timeLeft, setTimeLeft] = useState<string>("")
  const [hasConfirmed, setHasConfirmed] = useState(false)
  const [hasDenied, setHasDenied] = useState(false)

  useEffect(() => {
    const updateTimeLeft = () => {
      const now = new Date()
      const diff = control.expiresAt.getTime() - now.getTime()

      if (diff <= 0) {
        setTimeLeft("Expirado")
      } else {
        const minutes = Math.floor(diff / 60000)
        const seconds = Math.floor((diff % 60000) / 1000)
        setTimeLeft(`${minutes}:${seconds.toString().padStart(2, "0")}`)
      }
    }

    updateTimeLeft()
    const interval = setInterval(updateTimeLeft, 1000)
    return () => clearInterval(interval)
  }, [control.expiresAt])

  const handleConfirm = () => {
    confirmControl(control.id, currentUser.id)
    setHasConfirmed(true)
  }

  const handleDeny = () => {
    denyControl(control.id, currentUser.id)
    setHasDenied(true)
  }

  const badgeColor = getConfidenceBadgeColor(control.confidence)
  const isExpiring = timeLeft.includes(":") && Number.parseInt(timeLeft.split(":")[0]) < 5

  return (
    <div
      className={`border rounded-lg p-3 space-y-2 transition-all ${
        control.confirmed
          ? "bg-success/5 border-success/30 hover:border-success/50"
          : "bg-card border-border hover:border-primary/50"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="text-lg flex-shrink-0">
            {control.type === "policial" ? "🚓" : control.type === "alcoholemia" ? "🍷" : "🚨"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm">{getControlTypeLabel(control.type)}</p>
            <p className="text-xs text-muted-foreground truncate">
              {control.reportedBy} • {getTimeAgo(control.reportedAt)}
            </p>
          </div>
        </div>
        <div className={`text-right flex-shrink-0 ${badgeColor} px-2 py-1 rounded border text-xs font-bold`}>
          {control.confidence}%
        </div>
      </div>

      <div className="flex items-center gap-3 text-xs">
        <div className="flex items-center gap-1 text-success">
          <ThumbsUp className="w-3 h-3" />
          <span>{control.confirmations}</span>
        </div>
        <div className="flex items-center gap-1 text-destructive">
          <ThumbsDown className="w-3 h-3" />
          <span>{control.denials}</span>
        </div>
        {isExpiring && (
          <div className="flex items-center gap-1 text-warning ml-auto">
            <AlertCircle className="w-3 h-3" />
            <span className="font-medium">{timeLeft}</span>
          </div>
        )}
        {!isExpiring && (
          <div className="flex items-center gap-1 text-muted-foreground ml-auto">
            <Clock className="w-3 h-3" />
            <span>{timeLeft}</span>
          </div>
        )}
      </div>

      <div className="flex gap-2 pt-2">
        <button
          onClick={handleConfirm}
          disabled={hasConfirmed}
          className="flex-1 bg-success/10 hover:bg-success/20 disabled:opacity-50 disabled:cursor-not-allowed text-success text-xs font-medium py-2 rounded border border-success/30 transition-all"
        >
          ✓ {hasConfirmed ? "Confirmado" : "Confirmar"}
        </button>
        <button
          onClick={handleDeny}
          disabled={hasDenied}
          className="flex-1 bg-destructive/10 hover:bg-destructive/20 disabled:opacity-50 disabled:cursor-not-allowed text-destructive text-xs font-medium py-2 rounded border border-destructive/30 transition-all"
        >
          ✕ {hasDenied ? "Negado" : "Negar"}
        </button>
      </div>
    </div>
  )
}
