import { useEffect, useRef, useState } from "react"
import { Keypad } from "./Keypad"
import { cn } from "@/lib/utils"

export const PIN_LENGTH = 6

/**
 * Six glass boxes + keypad. Calls onComplete with the 6-digit PIN.
 * onComplete returns false to signal a wrong PIN (boxes shake and clear).
 */
export function PinEntry({
  title,
  subtitle,
  error,
  onComplete,
  resetKey,
}: {
  title: string
  subtitle?: string
  error?: string
  onComplete: (pin: string) => boolean | void
  /** change this to clear the entry (e.g. when moving to the next step) */
  resetKey?: string | number
}) {
  const [pin, setPinState] = useState("")
  const [shake, setShake] = useState(0)
  // Source of truth lives in a ref so rapid taps between renders never read a stale value.
  const pinRef = useRef("")
  const lockedRef = useRef(false)
  const setPin = (v: string) => {
    pinRef.current = v
    setPinState(v)
  }

  useEffect(() => {
    lockedRef.current = false
    setPin("")
  }, [resetKey])

  const press = (k: string) => {
    if (lockedRef.current) return
    const cur = pinRef.current
    if (k === "del") return setPin(cur.slice(0, -1))
    if (!/^\d$/.test(k) || cur.length >= PIN_LENGTH) return
    const next = cur + k
    setPin(next)
    if (next.length === PIN_LENGTH) {
      lockedRef.current = true
      // one frame so the last box paints, then verify
      requestAnimationFrame(() => {
        const ok = onComplete(next)
        if (ok === false) {
          navigator.vibrate?.([30, 40, 30])
          setShake((s) => s + 1)
          setTimeout(() => {
            setPin("")
            lockedRef.current = false
          }, 300)
        } else {
          lockedRef.current = false
        }
      })
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex animate-rise flex-col items-center pt-[clamp(48px,10.5vh,92px)] text-center">
        <h1 className="text-[27px] leading-tight font-semibold tracking-tight">{title}</h1>
        <p className={cn("mt-0.5 h-4 text-xs transition-colors duration-300", error ? "text-destructive" : "text-ink/60")}>
          {error || subtitle}
        </p>
        <div key={shake} className={cn("mt-[38px] flex gap-[9px]", shake > 0 && "animate-shake")}>
          {Array.from({ length: PIN_LENGTH }, (_, i) => {
            const filled = i < pin.length
            return (
              <span
                key={i}
                className={cn(
                  "grid size-11 place-items-center rounded-[14px] bg-white/[.06] transition-[box-shadow,background-color] duration-200",
                  "shadow-[inset_0_0_0_1px_rgb(255_255_255/.1)]",
                  filled && "bg-white/[.1] shadow-[inset_0_0_0_1.5px_#c6ff33]",
                )}
              >
                <span
                  className={cn(
                    "size-2.5 rounded-full bg-lime transition-[opacity,transform] duration-200 ease-[cubic-bezier(.22,1,.36,1)]",
                    filled ? "scale-100 opacity-100" : "scale-50 opacity-0",
                  )}
                />
              </span>
            )
          })}
        </div>
      </div>
      <div className="flex-1" />
      <Keypad onKey={press} pin className="px-6" />
      <div className="flex-[2]" />
    </div>
  )
}
