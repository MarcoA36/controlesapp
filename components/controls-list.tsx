"use client"
import { useControls } from "@/context/controls-context"
import { ControlCard } from "./control-card"
import { AlertCircle } from "lucide-react"

export function ControlsList() {
  const { controls } = useControls()

  if (controls.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <div className="bg-muted/50 p-4 rounded-full mb-3">
          <AlertCircle className="w-8 h-8 text-muted-foreground" />
        </div>
        <p className="font-medium mb-1">No hay controles reportados</p>
        <p className="text-sm text-muted-foreground">Haz clic en el mapa para reportar uno</p>
      </div>
    )
  }

  return (
    <div className="p-4 space-y-3">
      <div className="sticky top-0 bg-background/95 backdrop-blur-sm pb-2 mb-2">
        <h2 className="font-bold text-sm text-foreground">
          Controles Activos <span className="text-primary">({controls.length})</span>
        </h2>
      </div>
      <div className="space-y-3">
        {controls.map((control) => (
          <ControlCard key={control.id} control={control} />
        ))}
      </div>
    </div>
  )
}
