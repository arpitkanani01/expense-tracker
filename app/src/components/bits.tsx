import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { iconFor, OTHER_CATEGORY } from "@/lib/icons"
import { useStore, type Category } from "@/lib/store"
import { fmt } from "@/lib/format"

/**
 * Privacy mask: cross-fades between the real value and dots when "hide amounts" is on.
 * Both layers share one grid cell so the swap never shifts the layout.
 */
export function Masked({ children, dots = "••••", className }: { children: ReactNode; dots?: string; className?: string }) {
  const hidden = useStore((s) => s.hideAmounts)
  return (
    <span className={cn("inline-grid", className)}>
      <span aria-hidden={hidden} className={cn("mask-layer [grid-area:1/1]", hidden && "mask-off")}>
        {children}
      </span>
      <span aria-hidden={!hidden} className={cn(
          "mask-layer self-center font-sans text-[0.62em] leading-none tracking-[0.12em] [grid-area:1/1]",
          !hidden && "mask-off",
        )}>
        {dots}
      </span>
    </span>
  )
}

/** ₹ in light Google Sans + digits in Anton. */
export function Rupee({
  paise,
  className,
  sign = "",
  symbolScale = 0.5,
  plain = false,
}: {
  paise: number
  className?: string
  sign?: string
  symbolScale?: number
  /** plain = body font instead of Anton display numerals */
  plain?: boolean
}) {
  return (
    <span className={cn("inline-flex items-baseline whitespace-nowrap", !plain && "num", className)}>
      {sign && <span className="font-sans font-light">{sign}</span>}
      <span className="font-sans font-light mr-[0.06em]" style={{ fontSize: `${symbolScale}em` }}>
        ₹
      </span>
      <Masked>{fmt(paise)}</Masked>
    </span>
  )
}

/** Category icon on a soft tint of its colour. */
export function CategoryTile({
  category,
  size = 44,
  className,
}: {
  category?: Pick<Category, "color" | "icon">
  size?: number
  className?: string
}) {
  const c = category ?? OTHER_CATEGORY
  const Icon = iconFor(c.icon)
  return (
    <div
      className={cn("relative grid shrink-0 place-items-center", className)}
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.32,
        background: `${c.color}2E`,
        boxShadow: `inset 0 0 0 1px ${c.color}40`,
      }}
    >
      <Icon strokeWidth={1.8} color={c.color} style={{ width: size * 0.45, height: size * 0.45 }} />
    </div>
  )
}

export function GlassButton({
  children,
  className,
  onClick,
  label,
}: {
  children: ReactNode
  className?: string
  onClick?: () => void
  label: string
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn("glass grid size-11 place-items-center rounded-full transition active:scale-95", className)}
    >
      {children}
    </button>
  )
}

/** Background glows belonged to the dark theme; the paper theme stays flat (dot grid lives on <body>). */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function Glows(_props: { variant?: "a" | "b" | "c" }) {
  return null
}

export function Empty({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="glass flex flex-col items-center gap-1 rounded-3xl px-6 py-10 text-center">
      <p className="text-[15px] font-medium">{title}</p>
      {hint && <p className="text-xs text-ink/50">{hint}</p>}
    </div>
  )
}
