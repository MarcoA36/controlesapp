"use client"

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react"

export interface Control {
  id: string
  latitude: number
  longitude: number
  type: "policial" | "alcoholemia" | "gendarmeria"
  reportedBy: string
  reportedByUserId: string
  reportedAt: Date
  expiresAt: Date
  confidence: number
  confirmations: number
  denials: number
  confirmed: boolean
  userConfirmed?: string
  userDenied?: string
}

interface User {
  id: string
  name: string
  reputation: number
  totalReports: number
  confirmationsGiven: number
  accuracyRate: number
}

interface ControlsContextType {
  controls: Control[]
  currentUser: User
  addControl: (control: Omit<Control, "id" | "reportedAt" | "expiresAt" | "reportedByUserId">) => void
  confirmControl: (controlId: string, userId: string) => void
  denyControl: (controlId: string, userId: string) => void
  getExpiredControls: () => Control[]
  updateUserReputation: (userId: string, points: number) => void
  getUserReputationMultiplier: (userId: string) => number
}

const ControlsContext = createContext<ControlsContextType | undefined>(undefined)

// Mock users reputation system
const userReputations = new Map<string, { reputation: number; confirmations: number; accuracy: number }>()

export function ControlsProvider({ children }: { children: ReactNode }) {
  const [controls, setControls] = useState<Control[]>([])
  const [currentUser, setCurrentUser] = useState<User>({
    id: "user-" + Math.random().toString(36).substr(2, 9),
    name: "Usuario Demo",
    reputation: 85,
    totalReports: 12,
    confirmationsGiven: 23,
    accuracyRate: 92,
  })

  // Initialize with mock data
  useEffect(() => {
    const now = new Date()
    const mockControls: Control[] = [
      {
        id: "ctrl-1",
        latitude: -34.6037,
        longitude: -58.3816,
        type: "policial",
        reportedBy: "Usuario Demo",
        reportedByUserId: currentUser.id,
        reportedAt: new Date(now.getTime() - 15 * 60000),
        expiresAt: new Date(now.getTime() + 45 * 60000),
        confidence: 95,
        confirmations: 8,
        denials: 1,
        confirmed: true,
      },
      {
        id: "ctrl-2",
        latitude: -34.6157,
        longitude: -58.4235,
        type: "alcoholemia",
        reportedBy: "Carlos M",
        reportedByUserId: "user-carlos",
        reportedAt: new Date(now.getTime() - 35 * 60000),
        expiresAt: new Date(now.getTime() + 25 * 60000),
        confidence: 78,
        confirmations: 4,
        denials: 2,
        confirmed: false,
      },
      {
        id: "ctrl-3",
        latitude: -34.5895,
        longitude: -58.3921,
        type: "gendarmeria",
        reportedBy: "María L",
        reportedByUserId: "user-maria",
        reportedAt: new Date(now.getTime() - 5 * 60000),
        expiresAt: new Date(now.getTime() + 55 * 60000),
        confidence: 88,
        confirmations: 3,
        denials: 0,
        confirmed: true,
      },
    ]
    setControls(mockControls)

    // Initialize user reputations
    userReputations.set(currentUser.id, { reputation: 85, confirmations: 0, accuracy: 92 })
    userReputations.set("user-carlos", { reputation: 72, confirmations: 0, accuracy: 85 })
    userReputations.set("user-maria", { reputation: 88, confirmations: 0, accuracy: 95 })
  }, [currentUser.id])

  // Clean expired controls
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date()
      setControls((prev) =>
        prev.filter((control) => {
          if (control.expiresAt > now) return true

          // When a control expires, update reporter's accuracy
          const reporter = userReputations.get(control.reportedByUserId)
          if (reporter) {
            const newAccuracy =
              (reporter.accuracy * reporter.confirmations + (control.confirmed ? 100 : 0)) /
              (reporter.confirmations + 1)
            userReputations.set(control.reportedByUserId, {
              ...reporter,
              confirmations: reporter.confirmations + 1,
              accuracy: newAccuracy,
            })
          }

          return false
        }),
      )
    }, 30000)

    return () => clearInterval(interval)
  }, [])

  const addControl = useCallback(
    (control: Omit<Control, "id" | "reportedAt" | "expiresAt" | "reportedByUserId">) => {
      const newControl: Control = {
        ...control,
        id: "ctrl-" + Math.random().toString(36).substr(2, 9),
        reportedAt: new Date(),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        reportedByUserId: currentUser.id,
      }
      setControls((prev) => [newControl, ...prev])

      // Update reporter's stats
      setCurrentUser((prev) => ({
        ...prev,
        totalReports: prev.totalReports + 1,
        reputation: prev.reputation + 3,
      }))
    },
    [currentUser.id],
  )

  const confirmControl = useCallback(
    (controlId: string, userId: string) => {
      setControls((prev) =>
        prev.map((ctrl) => {
          if (ctrl.id === controlId) {
            return {
              ...ctrl,
              confirmations: ctrl.confirmations + 1,
              confidence: Math.min(100, ctrl.confidence + 3),
              confirmed: true,
              expiresAt: new Date(Math.max(ctrl.expiresAt.getTime(), Date.now() + 30 * 60000)),
              userConfirmed: userId,
            }
          }
          return ctrl
        }),
      )

      // Update confirming user's reputation
      const user = userReputations.get(userId)
      if (user) {
        userReputations.set(userId, {
          ...user,
          confirmations: user.confirmations + 1,
          reputation: user.reputation + 2,
        })
      }

      // Update current user if they confirmed
      if (userId === currentUser.id) {
        setCurrentUser((prev) => ({
          ...prev,
          confirmationsGiven: prev.confirmationsGiven + 1,
          reputation: prev.reputation + 2,
        }))
      }
    },
    [currentUser.id],
  )

  const denyControl = useCallback(
    (controlId: string, userId: string) => {
      setControls((prev) =>
        prev.map((ctrl) => {
          if (ctrl.id === controlId) {
            return {
              ...ctrl,
              denials: ctrl.denials + 1,
              confidence: Math.max(0, ctrl.confidence - 3),
              userDenied: userId,
            }
          }
          return ctrl
        }),
      )

      // Update user's reputation slightly (helps with accuracy detection)
      const user = userReputations.get(userId)
      if (user) {
        userReputations.set(userId, {
          ...user,
          reputation: user.reputation + 1,
        })
      }

      // Update current user if they denied
      if (userId === currentUser.id) {
        setCurrentUser((prev) => ({
          ...prev,
          reputation: prev.reputation + 1,
        }))
      }
    },
    [currentUser.id],
  )

  const getExpiredControls = useCallback(() => {
    const now = new Date()
    return controls.filter((ctrl) => ctrl.expiresAt <= now)
  }, [controls])

  const updateUserReputation = useCallback(
    (userId: string, points: number) => {
      const user = userReputations.get(userId)
      if (user) {
        userReputations.set(userId, {
          ...user,
          reputation: Math.max(0, Math.min(100, user.reputation + points)),
        })
      }

      if (userId === currentUser.id) {
        setCurrentUser((prev) => ({
          ...prev,
          reputation: Math.max(0, Math.min(100, prev.reputation + points)),
        }))
      }
    },
    [currentUser.id],
  )

  const getUserReputationMultiplier = useCallback((userId: string) => {
    const user = userReputations.get(userId)
    if (!user) return 1
    return user.reputation / 100
  }, [])

  return (
    <ControlsContext.Provider
      value={{
        controls,
        currentUser,
        addControl,
        confirmControl,
        denyControl,
        getExpiredControls,
        updateUserReputation,
        getUserReputationMultiplier,
      }}
    >
      {children}
    </ControlsContext.Provider>
  )
}

export function useControls() {
  const context = useContext(ControlsContext)
  if (!context) {
    throw new Error("useControls must be used within ControlsProvider")
  }
  return context
}
