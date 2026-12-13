import { Capacitor, registerPlugin } from "@capacitor/core"
import { getState, subscribe } from "./store"
import { inMonth, total } from "./selectors"
import { fmt, monthKey, todayISO } from "./format"

/** Native side: android/.../WidgetBridgePlugin.java */
const WidgetBridge = registerPlugin<{
  update(data: Record<string, string>): Promise<void>
  getHidden(): Promise<{ hidden: boolean }>
  setHidden(opts: { hidden: boolean }): Promise<void>
}>("WidgetBridge")

export const widgetSupported = () => Capacitor.isNativePlatform()

/** Widget privacy lives on the native side, because the widget's own eye button can flip it too. */
export async function getWidgetHidden() {
  if (!widgetSupported()) return false
  try {
    return (await WidgetBridge.getHidden()).hidden
  } catch {
    return false
  }
}

export async function setWidgetHidden(hidden: boolean) {
  if (!widgetSupported()) return
  await WidgetBridge.setHidden({ hidden })
}

const rupees = (paise: number) => `₹${fmt(paise)}`

function summary() {
  const { expenses, budget } = getState()
  const month = monthKey(new Date())
  const today = todayISO()
  const spent = total(inMonth(expenses, month))
  const left = budget - spent
  return {
    month,
    today,
    monthTotal: rupees(spent),
    todayTotal: rupees(total(expenses.filter((e) => e.date === today))),
    budgetLine: budget ? (left >= 0 ? `${rupees(left)} left` : `${rupees(-left)} over`) : "",
    // 0–100, how much of the budget is used
    budgetPct: budget ? String(Math.min(100, Math.round((spent / budget) * 100))) : "",
    // shown if a new month starts before the app is opened again
    budgetFresh: budget ? `${rupees(budget)} left` : "",
  }
}

/** Keeps the home-screen widget in step with the app's data. No-op in the browser. */
export function startWidgetSync() {
  if (!Capacitor.isNativePlatform()) return
  let last = ""
  const push = () => {
    const data = summary()
    const json = JSON.stringify(data)
    if (json === last) return
    last = json
    WidgetBridge.update(data).catch(() => {
      last = ""
    })
  }
  push()
  subscribe(push)
  // the date may have rolled over while the app was in the background
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) push()
  })
}
