import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getControlColor(confidence: number, confirmed: boolean): string {
  if (confirmed) return "#22c55e" // green
  if (confidence >= 80) return "#0a66cc" // blue
  if (confidence >= 50) return "#f59e0b" // amber
  return "#ef4444" // red
}

export function getControlTypeLabel(type: "policial" | "alcoholemia" | "gendarmeria"): string {
  const labels = {
    policial: "🚓 Control Policial",
    alcoholemia: "🍷 Control de Alcoholemia",
    gendarmeria: "🚨 Gendarmería",
  }
  return labels[type]
}

export function getTimeAgo(date: Date): string {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000)
  const intervals: { [key: string]: number } = {
    año: 31536000,
    mes: 2592000,
    semana: 604800,
    día: 86400,
    hora: 3600,
    minuto: 60,
  }

  for (const [name, secondsInInterval] of Object.entries(intervals)) {
    const interval = Math.floor(seconds / secondsInInterval)
    if (interval >= 1) {
      return `hace ${interval} ${name}${interval !== 1 ? "s" : ""}`
    }
  }
  return "hace unos segundos"
}

export function getConfidenceBadgeColor(confidence: number): string {
  if (confidence >= 80) return "bg-success/10 text-success border-success/30"
  if (confidence >= 50) return "bg-warning/10 text-warning border-warning/30"
  return "bg-destructive/10 text-destructive border-destructive/30"
}

export function getReputationColor(reputation: number): string {
  if (reputation >= 80) return "text-success"
  if (reputation >= 60) return "text-primary"
  if (reputation >= 40) return "text-warning"
  return "text-destructive"
}
