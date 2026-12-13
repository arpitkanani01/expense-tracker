import { useEffect, useRef, useState } from "react"
import { ChevronLeft, ChevronRight, Download, EyeOff, KeyRound, LayoutGrid, Upload } from "lucide-react"
import { toast } from "sonner"
import { GlassButton, Glows } from "@/components/bits"
import { exportData, importData, setHideAmounts, useStore } from "@/lib/store"
import { getWidgetHidden, setWidgetHidden, widgetSupported } from "@/lib/widget"
import { cn } from "@/lib/utils"
import { saveBackup } from "@/lib/backup"

export function Settings({ onBack, onChangePin }: { onBack: () => void; onChangePin: () => void }) {
  const count = useStore((s) => s.expenses.length)
  const fileRef = useRef<HTMLInputElement>(null)
  const hideApp = useStore((s) => s.hideAmounts)
  const [hideWidget, setHideWidget] = useState(false)
  useEffect(() => {
    getWidgetHidden().then(setHideWidget)
  }, [])

  const toggle = (icon: React.ReactNode, title: string, sub: string, on: boolean, onChange: (v: boolean) => void) => (
    <button role="switch" aria-checked={on} onClick={() => onChange(!on)} className="flex w-full items-center gap-3.5 px-4 py-4 text-left">
      <span className="glass grid size-10 place-items-center rounded-[14px]">{icon}</span>
      <span className="flex-1">
        <span className="block text-[15px] font-medium">{title}</span>
        <span className="block text-xs text-ink/50">{sub}</span>
      </span>
      <span className={cn("relative h-[26px] w-[44px] rounded-full transition-colors duration-300", on ? "bg-orange" : "bg-ink/15")}>
        <span
          className={cn(
            "absolute top-[3px] left-[3px] size-5 rounded-full shadow-md transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)]",
            on ? "translate-x-[18px] bg-black" : "bg-white",
          )}
        />
      </span>
    </button>
  )

  const row = (icon: React.ReactNode, title: string, sub: string, onClick: () => void) => (
    <button onClick={onClick} className="flex w-full items-center gap-3.5 px-4 py-4 text-left">
      <span className="glass grid size-10 place-items-center rounded-[14px]">{icon}</span>
      <span className="flex-1">
        <span className="block text-[15px] font-medium">{title}</span>
        <span className="block text-xs text-ink/50">{sub}</span>
      </span>
      <ChevronRight className="size-4 opacity-40" />
    </button>
  )

  return (
    <div className="safe-top min-h-full px-5 pb-12">
      <Glows variant="c" />
      <header className="flex items-center gap-3 pt-2">
        <GlassButton label="Back" onClick={onBack}>
          <ChevronLeft className="size-5" />
        </GlassButton>
        <h1 className="text-[26px] font-semibold tracking-tight">Settings</h1>
      </header>

      <p className="eyebrow mt-8 mb-3 text-ink/50">Privacy</p>
      <div className="glass divide-y divide-ink/8 rounded-3xl">
        {toggle(<EyeOff className="size-[18px]" strokeWidth={1.6} />, "Hide amounts in app", "Show •••• instead of numbers", hideApp, setHideAmounts)}
        {widgetSupported() &&
          toggle(<LayoutGrid className="size-[18px]" strokeWidth={1.6} />, "Hide amounts on widget", "Also toggled by the eye on the widget", hideWidget, (v) => {
            setHideWidget(v)
            setWidgetHidden(v).catch(() => setHideWidget(!v))
          })}
      </div>

      <p className="eyebrow mt-8 mb-3 text-ink/50">Security</p>
      <div className="glass rounded-3xl">
        {row(<KeyRound className="size-[18px]" strokeWidth={1.6} />, "Change PIN", "Confirm your old PIN, then set a new one", onChangePin)}
      </div>

      <p className="eyebrow mt-8 mb-3 text-ink/50">Your data · stored only on this phone</p>
      <div className="glass divide-y divide-ink/8 rounded-3xl">
        {row(<Download className="size-[18px]" strokeWidth={1.6} />, "Back up", `Save all ${count} expenses to a file`, async () => {
          try {
            await saveBackup(exportData())
          } catch (e) {
            toast.error(e instanceof Error ? e.message : "Backup failed")
          }
        })}
        {row(<Upload className="size-[18px]" strokeWidth={1.6} />, "Restore", "Replace data with a backup file", () => fileRef.current?.click())}
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0]
          e.target.value = ""
          if (!f) return
          try {
            importData(await f.text())
            toast.success("Backup restored")
          } catch (err) {
            toast.error(err instanceof Error ? err.message : "Could not read that file")
          }
        }}
      />
      <p className="mt-8 text-center text-xs text-ink/30">Nothing leaves your phone unless you back it up.</p>
    </div>
  )
}
