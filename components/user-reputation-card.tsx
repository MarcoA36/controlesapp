"use client"
import { useControls } from "@/context/controls-context"
import { Star, TrendingUp, Award } from "lucide-react"
import { getReputationColor } from "@/lib/utils"

export function UserReputationCard() {
  const { currentUser } = useControls()

  const reputationLevel =
    currentUser.reputation >= 80
      ? "Experto"
      : currentUser.reputation >= 60
        ? "Fiable"
        : currentUser.reputation >= 40
          ? "Neutral"
          : "Nuevo"

  return (
    <div className="p-4">
      <div className="bg-gradient-to-br from-primary/10 to-secondary/10 border border-primary/20 rounded-lg p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-medium text-sm">Mi Reputación</h3>
            <p className="text-xs text-muted-foreground">{reputationLevel}</p>
          </div>
          <div className="bg-primary/20 p-2 rounded-lg">
            <Star className="w-5 h-5 text-primary" fill="currentColor" />
          </div>
        </div>

        <div className="flex items-end gap-4">
          <div className="flex-1">
            <div className={`text-2xl font-bold ${getReputationColor(currentUser.reputation)}`}>
              {currentUser.reputation}
            </div>
            <p className="text-xs text-muted-foreground">puntos</p>
          </div>
          <div className="w-full bg-muted rounded-full h-2">
            <div
              className="bg-gradient-to-r from-primary to-secondary h-2 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(currentUser.reputation, 100)}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-primary/10">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-secondary" />
            <div>
              <p className="text-xs text-muted-foreground">Reportes</p>
              <p className="font-bold text-sm">{currentUser.totalReports}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-success" />
            <div>
              <p className="text-xs text-muted-foreground">Confirmaciones</p>
              <p className="font-bold text-sm">{currentUser.confirmationsGiven}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
