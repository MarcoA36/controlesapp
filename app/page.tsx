"use client"

import { useState, useEffect } from "react"
import dynamic from "next/dynamic"
import { ControlsProvider } from "@/context/controls-context"
import { Header } from "@/components/header"
import { ControlForm } from "@/components/control-form"
import { ControlsList } from "@/components/controls-list"
import { UserReputationCard } from "@/components/user-reputation-card"

const MapComponent = dynamic(() => import("@/components/map"), { ssr: false })

function MapPage() {
  const [showForm, setShowForm] = useState(false)
  const [selectedLocation, setSelectedLocation] = useState<{ lat: number; lng: number } | null>(null)
  const [isOnline, setIsOnline] = useState(true)

  useEffect(() => {
    const updateOnlineStatus = () => {
      setIsOnline(navigator.onLine)
    }

    window.addEventListener("online", updateOnlineStatus)
    window.addEventListener("offline", updateOnlineStatus)

    return () => {
      window.removeEventListener("online", updateOnlineStatus)
      window.removeEventListener("offline", updateOnlineStatus)
    }
  }, [])

  return (
    <div className="flex flex-col h-screen bg-background md:flex-row">
      {/* Offline indicator */}
      {!isOnline && (
        <div className="fixed top-0 left-0 right-0 bg-warning text-warning-foreground px-4 py-2 text-center text-sm font-medium z-50">
          Modo offline - Los cambios se sincronizarán cuando haya conexión
        </div>
      )}

      {/* Map Section */}
      <div className={`flex-1 relative order-2 md:order-1 ${!isOnline ? "mt-10" : ""}`}>
        <MapComponent onLocationSelect={setSelectedLocation} onAddCheckpoint={() => setShowForm(true)} />
      </div>

      {/* Sidebar */}
      <div className="w-full md:w-96 h-auto md:h-screen overflow-y-auto bg-background border-t md:border-t-0 md:border-l border-border order-1 md:order-2 flex flex-col">
        <Header />

        <div className="flex-1 overflow-y-auto">
          {showForm ? (
            <ControlForm
              location={selectedLocation}
              onClose={() => {
                setShowForm(false)
                setSelectedLocation(null)
              }}
            />
          ) : (
            <>
              <UserReputationCard />
              <ControlsList />
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  return (
    <ControlsProvider>
      <MapPage />
    </ControlsProvider>
  )
}
