import { useEffect, useRef, useState } from "react"
import { App as CapApp } from "@capacitor/app"
import { Capacitor } from "@capacitor/core"
import { Toaster } from "@/components/ui/sonner"
import { BottomNav, type Tab } from "@/components/BottomNav"
import { Lock } from "@/screens/Lock"
import { Home } from "@/screens/Home"
import { AddExpense } from "@/screens/AddExpense"
import { History } from "@/screens/History"
import { Report } from "@/screens/Report"
import { Categories } from "@/screens/Categories"
import { Settings } from "@/screens/Settings"
import { ChangePin } from "@/screens/ChangePin"
import { monthKey } from "@/lib/format"
import type { Expense } from "@/lib/store"

/** Lock again if the app was in the background longer than this. */
const RELOCK_AFTER_MS = 30_000

type Overlay = null | { kind: "add"; editing?: Expense } | { kind: "settings" } | { kind: "change-pin" }

export default function App() {
  const [locked, setLocked] = useState(true)
  const [tab, setTab] = useState<Tab>("home")
  const [overlay, setOverlay] = useState<Overlay>(null)
  const [month, setMonth] = useState(monthKey(new Date()))
  const hiddenAt = useRef<number | null>(null)

  /** Locking always drops whatever screen was open, so the PIN leads back to Home. */
  const lock = () => {
    setOverlay(null)
    setTab("home")
    setLocked(true)
  }

  // Re-lock when returning after a while
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) hiddenAt.current = Date.now()
      else if (hiddenAt.current && Date.now() - hiddenAt.current > RELOCK_AFTER_MS) lock()
    }
    document.addEventListener("visibilitychange", onVis)
    return () => document.removeEventListener("visibilitychange", onVis)
  }, [])

  // Android back button: close overlay → go Home → exit
  const state = useRef({ overlay, tab, locked })
  state.current = { overlay, tab, locked }
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    const sub = CapApp.addListener("backButton", () => {
      const s = state.current
      if (s.locked) return CapApp.exitApp()
      if (s.overlay?.kind === "change-pin") return setOverlay({ kind: "settings" })
      if (s.overlay) return setOverlay(null)
      if (s.tab !== "home") return setTab("home")
      CapApp.exitApp()
    })
    return () => {
      sub.then((h) => h.remove())
    }
  }, [])

  // Widget "+" button opens expensetracker://add → go to Add expense (after the PIN, if locked)
  const [pendingAdd, setPendingAdd] = useState(false)
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    const isAdd = (url?: string) => !!url && url.startsWith("expensetracker://add")
    // The launch URL sticks to the activity (Android re-sends it when the app is reopened from Recents
    // or the WebView reloads), so only honour it once per app process.
    const KEY = "launch-url-consumed"
    CapApp.getLaunchUrl().then((r) => {
      if (!isAdd(r?.url) || sessionStorage.getItem(KEY)) return
      sessionStorage.setItem(KEY, "1")
      setPendingAdd(true)
    })
    const sub = CapApp.addListener("appUrlOpen", (e) => isAdd(e.url) && setPendingAdd(true))
    return () => {
      sub.then((h) => h.remove())
    }
  }, [])
  useEffect(() => {
    if (!pendingAdd || locked) return
    setPendingAdd(false)
    setOverlay({ kind: "add" })
  }, [pendingAdd, locked])

  // keep scroll at top when switching screens
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [tab, overlay])

  const edit = (e: Expense) => setOverlay({ kind: "add", editing: e })

  let screen
  if (locked) {
    screen = <Lock onUnlock={() => setLocked(false)} />
  } else if (overlay?.kind === "add") {
    screen = <AddExpense key={overlay.editing?.id ?? "new"} editing={overlay.editing} onClose={() => setOverlay(null)} />
  } else if (overlay?.kind === "settings") {
    screen = <Settings onBack={() => setOverlay(null)} onChangePin={() => setOverlay({ kind: "change-pin" })} />
  } else if (overlay?.kind === "change-pin") {
    screen = <ChangePin onDone={() => setOverlay({ kind: "settings" })} />
  } else {
    screen = (
      <>
        <div key={tab} className="animate-rise min-h-full">
          {tab === "home" && (
            <Home
              month={month}
              setMonth={setMonth}
              onOpenSettings={() => setOverlay({ kind: "settings" })}
              onLock={lock}
              onSeeAll={() => setTab("history")}
              onEdit={edit}
            />
          )}
          {tab === "report" && <Report month={month} setMonth={setMonth} />}
          {tab === "history" && <History onEdit={edit} />}
          {tab === "categories" && <Categories />}
        </div>
        <BottomNav tab={tab} onTab={setTab} onAdd={() => setOverlay({ kind: "add" })} />
      </>
    )
  }

  return (
    <main className="relative mx-auto h-full max-w-md">
      {screen}
      <Toaster />
    </main>
  )
}
