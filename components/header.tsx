"use client"

import { MapPin, Share2 } from "lucide-react"
import { useState } from "react"

export function Header() {
  const [shareText, setShareText] = useState("Compartir")

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Control Alert",
          text: "Descarga Control Alert - la app para reportar controles en tiempo real",
          url: window.location.href,
        })
      } catch (err) {
        console.log("Error al compartir:", err)
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href)
      setShareText("Copiado!")
      setTimeout(() => setShareText("Compartir"), 2000)
    }
  }

  return (
    <div className="bg-gradient-to-b from-primary to-primary/80 text-primary-foreground p-4 border-b border-border/20 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-primary-foreground/20 p-2 rounded-lg">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Control Alert</h1>
            <p className="text-xs text-primary-foreground/70">En tiempo real</p>
          </div>
        </div>
        <button
          onClick={handleShare}
          className="p-2 hover:bg-primary-foreground/10 rounded-lg transition-all"
          title="Compartir app"
        >
          <Share2 className="w-5 h-5" />
        </button>
      </div>
      <p className="text-sm text-primary-foreground/80">Reporta y confirma controles policiales</p>
    </div>
  )
}
