const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 })

/** paise -> "24,580" or "24,580.5" (Indian digit grouping) */
export const fmt = (paise: number) => inr.format(paise / 100)

/** paise -> "24.5k" / "1.2L" for tight spaces */
export function fmtShort(paise: number) {
  const r = paise / 100
  if (r >= 1e7) return `${+(r / 1e7).toFixed(1)}Cr`
  if (r >= 1e5) return `${+(r / 1e5).toFixed(1)}L`
  if (r >= 1e3) return `${+(r / 1e3).toFixed(1)}k`
  return inr.format(r)
}

const pad = (n: number) => String(n).padStart(2, "0")

export const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const todayISO = () => toISODate(new Date())

export const parseISO = (s: string) => {
  const [y, m, d] = s.split("-").map(Number)
  return new Date(y, m - 1, d)
}

/** "2026-11" */
export const monthKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`

export const monthLabel = (key: string, style: "long" | "short" = "long") => {
  const [y, m] = key.split("-").map(Number)
  const d = new Date(y, m - 1, 1)
  const now = new Date()
  const month = d.toLocaleString("en-IN", { month: style })
  return y === now.getFullYear() && style === "long" ? month : `${month} ${y}`
}

export const shiftMonth = (key: string, delta: number) => {
  const [y, m] = key.split("-").map(Number)
  return monthKey(new Date(y, m - 1 + delta, 1))
}

export function dayLabel(iso: string) {
  const d = parseISO(iso)
  const today = new Date()
  const yest = new Date()
  yest.setDate(today.getDate() - 1)
  const dm = d.toLocaleString("en-IN", { day: "numeric", month: "short" })
  if (iso === toISODate(today)) return `Today · ${dm}`
  if (iso === toISODate(yest)) return `Yesterday · ${dm}`
  return d.toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "short" })
}

export const timeLabel = (ms: number) =>
  new Date(ms).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }).toLowerCase()
