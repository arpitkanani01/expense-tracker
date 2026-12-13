import { Delete } from "lucide-react"
import { cn } from "@/lib/utils"

export type KeyValue = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "." | "del"

/**
 * Minimal number keypad. `decimal` shows a "." key (amounts) instead of an empty slot.
 * `pin` is the lighter, compact lock-screen style (its "." is decorative and ignored by PIN entry).
 */
export function Keypad({
  onKey,
  decimal = false,
  pin = false,
  className,
}: {
  onKey: (k: KeyValue) => void
  decimal?: boolean
  pin?: boolean
  className?: string
}) {
  const rows: (KeyValue | null)[][] = [
    ["1", "2", "3"],
    ["4", "5", "6"],
    ["7", "8", "9"],
    [decimal || pin ? "." : null, "0", "del"],
  ]
  return (
    <div className={cn("grid grid-cols-3", pin ? "gap-0" : "gap-1", className)}>
      {rows.flat().map((k, i) =>
        k === null ? (
          <span key={i} />
        ) : (
          <button
            key={i}
            type="button"
            aria-label={k === "del" ? "Delete" : k}
            // Fire on touch-down, not release: fast typists start the next tap before lifting.
            onPointerDown={(e) => {
              if (e.pointerType === "mouse" && e.button !== 0) return
              e.preventDefault()
              navigator.vibrate?.(8)
              onKey(k)
            }}
            // keyboard activation (Enter/Space) still works; pointer clicks already handled above
            onClick={(e) => {
              if (e.detail === 0) onKey(k)
            }}
            onContextMenu={(e) => e.preventDefault()}
            className={cn(
              "grid touch-manipulation place-items-center rounded-2xl font-light select-none [-webkit-tap-highlight-color:transparent] active:scale-95 active:bg-ink/10",
              pin ? "h-14 text-[23px] text-ink/95" : "h-[60px] text-[28px]",
            )}
          >
            {k === "del" ? <Delete className={cn("opacity-80", pin ? "size-5" : "size-6")} strokeWidth={1.6} /> : k}
          </button>
        ),
      )}
    </div>
  )
}
