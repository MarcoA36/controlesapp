"use client"

import { useEffect, useRef, useState } from "react"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import { useControls } from "@/context/controls-context"
import { getControlColor } from "@/lib/utils"

interface MapProps {
  onLocationSelect: (location: { lat: number; lng: number }) => void
  onAddCheckpoint: () => void
}

export default function MapComponent({ onLocationSelect, onAddCheckpoint }: MapProps) {
  const mapRef = useRef<L.Map | null>(null)
  const { controls, confirmControl, denyControl } = useControls()
  const markersRef = useRef<L.Marker[]>([])
  const [mapLoaded, setMapLoaded] = useState(false)

  useEffect(() => {
    if (!mapRef.current && typeof window !== "undefined") {
      const map = L.map("map").setView([-34.6037, -58.3816], 13)

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map)

      mapRef.current = map
      setMapLoaded(true)

      map.on("click", (e) => {
        onLocationSelect({
          lat: e.latlng.lat,
          lng: e.latlng.lng,
        })
        onAddCheckpoint()
      })
    }

    return () => {
      // Keep map instance
    }
  }, [onLocationSelect, onAddCheckpoint])

  useEffect(() => {
    if (!mapRef.current || !mapLoaded) return

    // Remove old markers
    markersRef.current.forEach((marker) => marker.remove())
    markersRef.current = []

    // Add new markers
    controls.forEach((control) => {
      const color = getControlColor(control.confidence, control.confirmed)

      const html = `
        <div style="
          background-color: ${color};
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: 3px solid white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          color: white;
          font-size: 18px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          cursor: pointer;
          transition: transform 0.2s;
        ">
          ${control.type === "policial" ? "🚓" : control.type === "alcoholemia" ? "🍷" : "🚨"}
        </div>
      `

      const icon = L.divIcon({
        html,
        iconSize: [36, 36],
        className: "custom-marker",
      })

      const marker = L.marker([control.latitude, control.longitude], { icon })
        .bindPopup(`
          <div style="min-width: 260px; font-family: system-ui, -apple-system, sans-serif;">
            <div style="font-weight: bold; margin-bottom: 8px; font-size: 14px;">
              ${control.type === "policial" ? "🚓 Control Policial" : control.type === "alcoholemia" ? "🍷 Alcoholemia" : "🚨 Gendarmería"}
            </div>
            <div style="margin-bottom: 6px; font-size: 12px; color: #666;">
              <strong>Confianza:</strong> <span style="color: ${color}; font-weight: bold;">${control.confidence}%</span>
            </div>
            <div style="margin-bottom: 6px; font-size: 12px; color: #666;">
              <strong>Confirmaciones:</strong> ${control.confirmations} | <strong>Negaciones:</strong> ${control.denials}
            </div>
            <div style="margin-bottom: 8px; font-size: 12px; color: #999;">
              <strong>Reportado por:</strong> ${control.reportedBy}
            </div>
            <div style="display: flex; gap: 6px; margin-top: 10px;">
              <button onclick="window.mapConfirmControl('${control.id}')" style="
                flex: 1;
                padding: 8px;
                background-color: #22c55e;
                color: white;
                border: none;
                border-radius: 4px;
                cursor: pointer;
                font-size: 12px;
                font-weight: 500;
                transition: background-color 0.2s;
              " onmouseover="this.style.backgroundColor='#16a34a'" onmouseout="this.style.backgroundColor='#22c55e'">✓ Confirmar</button>
              <button onclick="window.mapDenyControl('${control.id}')" style="
                flex: 1;
                padding: 8px;
                background-color: #ef4444;
                color: white;
                border: none;
                border-radius: 4px;
                cursor: pointer;
                font-size: 12px;
                font-weight: 500;
                transition: background-color 0.2s;
              " onmouseover="this.style.backgroundColor='#dc2626'" onmouseout="this.style.backgroundColor='#ef4444'">✕ Negar</button>
            </div>
          </div>
        `)
        .addTo(mapRef.current)

      markersRef.current.push(marker)
    })

    // Expose functions to window for popup buttons
    ;(window as any).mapConfirmControl = (id: string) => {
      confirmControl(id, "current-user")
    }
    ;(window as any).mapDenyControl = (id: string) => {
      denyControl(id, "current-user")
    }
  }, [controls, confirmControl, denyControl, mapLoaded])

  return <div id="map" style={{ width: "100%", height: "100%" }} className="map-container" />
}
