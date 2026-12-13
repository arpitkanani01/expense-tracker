import { useMemo, useState } from "react"
import { Search, X } from "lucide-react"
import { Empty, GlassButton, Glows, Masked } from "@/components/bits"
import { TxRow } from "@/components/TxRow"
import { useStore, type Expense } from "@/lib/store"
import { dayLabel, fmt, timeLabel } from "@/lib/format"
import { groupByDay } from "@/lib/selectors"
import { OTHER_CATEGORY } from "@/lib/icons"
import { cn } from "@/lib/utils"

export function History({ onEdit }: { onEdit: (e: Expense) => void }) {
  const expenses = useStore((s) => s.expenses)
  const categories = useStore((s) => s.categories)
  const [filter, setFilter] = useState<string>("all")
  const [searching, setSearching] = useState(false)
  const [q, setQ] = useState("")

  const groups = useMemo(() => {
    const query = q.trim().toLowerCase()
    const list = expenses.filter((e) => {
      if (filter !== "all" && e.categoryId !== filter) return false
      if (!query) return true
      const cat = categories.find((c) => c.id === e.categoryId) ?? OTHER_CATEGORY
      return e.note.toLowerCase().includes(query) || cat.name.toLowerCase().includes(query) || fmt(e.amount).includes(query)
    })
    return groupByDay(list)
  }, [expenses, categories, filter, q])

  return (
    <div className="safe-top min-h-full px-5 pb-40">
      <Glows variant="c" />
      <header className="flex h-14 items-center justify-between pt-2">
        {searching ? (
          <div className="glass mr-3 flex h-11 flex-1 items-center gap-2 rounded-full px-4">
            <Search className="size-4 opacity-60" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search notes, categories, amounts"
              className="flex-1 bg-transparent text-sm outline-none placeholder:text-ink/40"
            />
          </div>
        ) : (
          <h1 className="text-[30px] font-semibold tracking-tight">History</h1>
        )}
        <GlassButton
          label={searching ? "Close search" : "Search"}
          onClick={() => {
            setSearching((s) => !s)
            setQ("")
          }}
        >
          {searching ? <X className="size-5" /> : <Search className="size-5" strokeWidth={1.6} />}
        </GlassButton>
      </header>

      <div className="glass no-scrollbar mt-5 flex gap-1 overflow-x-auto rounded-full p-1">
        {[{ id: "all", name: "All" }, ...categories].map((c) => (
          <button
            key={c.id}
            onClick={() => setFilter(c.id)}
            className={cn(
              "shrink-0 grow rounded-full px-4 py-2.5 text-[15px] font-medium transition",
              filter === c.id ? "ink-btn" : "text-ink/60",
            )}
          >
            {c.name}
          </button>
        ))}
      </div>

      {groups.length === 0 ? (
        <div className="mt-8">
          <Empty title={q ? "Nothing matches" : "No expenses here yet"} hint={q ? "Try another word" : "Tap + to add one"} />
        </div>
      ) : (
        groups.map((g) => (
          <section key={g.date} className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <p className="eyebrow text-ink/50">{dayLabel(g.date)}</p>
              <p className="text-xs text-ink/50">−₹<Masked>{fmt(g.total)}</Masked></p>
            </div>
            <div className="flex flex-col gap-2.5">
              {g.items.map((e) => {
                const cat = categories.find((c) => c.id === e.categoryId)
                return (
                  <TxRow
                    key={e.id}
                    expense={e}
                    category={cat}
                    meta={`${(cat ?? OTHER_CATEGORY).name} · ${timeLabel(e.createdAt)}`}
                    onClick={() => onEdit(e)}
                  />
                )
              })}
            </div>
          </section>
        ))
      )}
    </div>
  )
}
