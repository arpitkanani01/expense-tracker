import { CategoryTile, Rupee } from "./bits"
import { cn } from "@/lib/utils"
import type { Category, Expense } from "@/lib/store"
import { OTHER_CATEGORY } from "@/lib/icons"
import { timeLabel } from "@/lib/format"

export function TxRow({
  expense,
  category,
  onClick,
  meta,
  flat = false,
}: {
  expense: Expense
  category?: Category
  onClick?: () => void
  meta?: string
  /** row inside a grouped panel (no card of its own) */
  flat?: boolean
}) {
  const cat = category ?? OTHER_CATEGORY
  const title = expense.note.trim() || cat.name
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3.5 text-left transition",
        flat ? "px-4 py-3.5 active:bg-white/[.04]" : "glass rounded-[22px] py-3 pr-4 pl-3 active:scale-[0.985]",
      )}
    >
      <CategoryTile category={category} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[15px] font-medium">{title}</p>
        <p className="truncate text-xs text-ink/50">{meta ?? `${cat.name} · ${timeLabel(expense.createdAt)}`}</p>
      </div>
      <Rupee paise={expense.amount} sign="−" plain className="text-[15px] font-semibold" symbolScale={1} />
    </button>
  )
}
