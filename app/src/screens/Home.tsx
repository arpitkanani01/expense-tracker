import { useEffect, useState } from "react"
import { ChevronLeft, ChevronRight, Eye, EyeOff, Lock, Settings2, TrendingDown, TrendingUp } from "lucide-react"
import { toast } from "sonner"
import { Empty, GlassButton, Rupee } from "@/components/bits"
import { TxRow } from "@/components/TxRow"
import { Sheet } from "@/components/Sheet"
import { Input } from "@/components/ui/input"
import { setBudget, setHideAmounts, useStore, type Expense } from "@/lib/store"
import { fmt, monthKey, monthLabel, shiftMonth, todayISO } from "@/lib/format"
import { inMonth, sortDesc, total } from "@/lib/selectors"
import { cn } from "@/lib/utils"

export function Home({
  month,
  setMonth,
  onOpenSettings,
  onLock,
  onSeeAll,
  onEdit,
}: {
  month: string
  setMonth: (m: string) => void
  onOpenSettings: () => void
  onLock: () => void
  onSeeAll: () => void
  onEdit: (e: Expense) => void
}) {
  const expenses = useStore((s) => s.expenses)
  const categories = useStore((s) => s.categories)
  const budget = useStore((s) => s.budget)
  const hidden = useStore((s) => s.hideAmounts)
  const [budgetOpen, setBudgetOpen] = useState(false)

  const monthItems = inMonth(expenses, month)
  const spent = total(monthItems)
  const prev = total(inMonth(expenses, shiftMonth(month, -1)))
  const todayItems = expenses.filter((e) => e.date === todayISO())
  const isCurrent = month === monthKey(new Date())
  const recent = sortDesc(monthItems).slice(0, 6)
  const left = budget - spent
  const pct = prev ? Math.round(((spent - prev) / prev) * 100) : null

  const budgetPct = budget ? Math.min(100, (spent / budget) * 100) : 0

  return (
    <div className="safe-top min-h-full px-5 pb-40">
      {/* ---------- Top bar ---------- */}
      <header className="flex items-center justify-between pt-2">
        <GlassButton label="Settings" onClick={onOpenSettings}>
          <Settings2 className="size-5" strokeWidth={1.6} />
        </GlassButton>
        <div className="glass flex items-center rounded-full">
          <button aria-label="Previous month" className="px-2.5 py-2.5" onClick={() => setMonth(shiftMonth(month, -1))}>
            <ChevronLeft className="size-4 opacity-80" />
          </button>
          <span key={month} className="min-w-[92px] animate-[fade-in_.3s_ease-out] text-center text-[15px] font-medium">
            {monthLabel(month)}
          </span>
          <button
            aria-label="Next month"
            className="px-2.5 py-2.5 disabled:opacity-30"
            disabled={isCurrent}
            onClick={() => setMonth(shiftMonth(month, 1))}
          >
            <ChevronRight className="size-4 opacity-80" />
          </button>
        </div>
        <GlassButton label="Lock app" onClick={onLock}>
          <Lock className="size-[18px]" strokeWidth={1.6} />
        </GlassButton>
      </header>

      {/* ---------- Hero: violet block ---------- */}
      <section className="block-violet relative mt-5 overflow-hidden rounded-[32px] px-6 pt-5 pb-6 shadow-[0_24px_60px_-28px_rgb(125_57_235/.8)]">
        {/* signature: a field of discs fading in from the corner (from the palette poster) */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-6 -right-6 size-48 opacity-[.16]"
          style={{
            background: "radial-gradient(circle, #fff 38%, transparent 40%) 0 0 / 24px 24px",
            maskImage: "radial-gradient(circle at 100% 0%, #000 10%, transparent 70%)",
            WebkitMaskImage: "radial-gradient(circle at 100% 0%, #000 10%, transparent 70%)",
          }}
        />
        <div className="relative flex items-center justify-between">
          <button
            type="button"
            onClick={() => setHideAmounts(!hidden)}
            aria-label={hidden ? "Show amounts" : "Hide amounts"}
            className="-ml-1 flex items-center gap-2 rounded-full px-1 py-1 text-white/80"
          >
            <span className="eyebrow">{isCurrent ? "Spent this month" : `Spent in ${monthLabel(month)}`}</span>
            {hidden ? <EyeOff className="size-3.5" strokeWidth={1.8} /> : <Eye className="size-3.5" strokeWidth={1.8} />}
          </button>
          {pct !== null && (
            <span className="flex items-center gap-1 rounded-full bg-black/25 py-1 pr-2.5 pl-2 text-[11px] text-white/90">
              {pct <= 0 ? <TrendingDown className="size-3.5" /> : <TrendingUp className="size-3.5" />}
              {pct === 0 ? "Same" : `${Math.abs(pct)}% ${pct < 0 ? "less" : "more"}`}
            </span>
          )}
        </div>

        <Rupee key={month} paise={spent} className="relative mt-9 animate-rise text-[68px]" symbolScale={0.42} />

        <div className="relative mt-6 flex items-end justify-between gap-4 text-xs text-white/70">
          <span>
            {monthItems.length} {monthItems.length === 1 ? "expense" : "expenses"}
          </span>
          {pct !== null && <span>vs {monthLabel(shiftMonth(month, -1), "short").split(" ")[0]}</span>}
        </div>
      </section>

      {/* ---------- Bento: lime + white blocks ---------- */}
      <section className="stagger mt-3 grid grid-cols-2 gap-3">
        <div className="block-lime flex min-h-[132px] flex-col justify-between rounded-[28px] p-[18px]">
          <div className="flex items-center justify-between">
            <p className="eyebrow font-medium! text-black/65">Today</p>
            <span className="num text-[13px] text-black/45">{String(todayItems.length).padStart(2, "0")}</span>
          </div>
          <div>
            <Rupee paise={total(todayItems)} className="text-[30px]" symbolScale={0.55} />
            <p className="mt-1.5 text-xs text-black/55">
              {todayItems.length === 0 ? "Nothing yet" : `${todayItems.length} ${todayItems.length === 1 ? "expense" : "expenses"}`}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setBudgetOpen(true)}
          className="block-white flex min-h-[132px] flex-col justify-between rounded-[28px] p-[18px] text-left transition active:scale-[0.98]"
        >
          <p className="eyebrow font-medium! text-black/55">{budget ? (left >= 0 ? "Budget left" : "Over budget") : "Budget"}</p>
          {budget ? (
            <div className="w-full">
              <Rupee paise={Math.abs(left)} className={cn("text-[30px]", left < 0 && "text-violet")} symbolScale={0.55} />
              <div className="mt-2.5 flex items-center gap-2">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/10">
                  <div
                    className={cn("h-full rounded-full transition-[width] duration-700 ease-out", left < 0 ? "bg-violet" : "bg-black")}
                    style={{ width: `${budgetPct}%` }}
                  />
                </div>
                <span className="text-[11px] text-black/50">{Math.round(budgetPct)}%</span>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-[15px] font-medium">Set a monthly budget</p>
              <p className="mt-1 text-xs text-violet">Tap to add</p>
            </div>
          )}
        </button>
      </section>

      <section className="relative pt-1 pb-2">
        <div className="mt-8 mb-3.5 flex items-center justify-between">
          <h2 className="text-xl font-semibold tracking-tight">Recent</h2>
          {monthItems.length > 0 && (
            <button className="text-xs text-orange-deep" onClick={onSeeAll}>
              See all
            </button>
          )}
        </div>
        {recent.length === 0 ? (
          <Empty title="No expenses yet" hint="Tap + to add your first one" />
        ) : (
          <div key={month} className="glass stagger divide-y divide-white/[.06] overflow-hidden rounded-[28px]">
            {recent.map((e) => (
              <TxRow flat key={e.id} expense={e} category={categories.find((c) => c.id === e.categoryId)} onClick={() => onEdit(e)} />
            ))}
          </div>
        )}
      </section>

      <BudgetSheet open={budgetOpen} onOpenChange={setBudgetOpen} current={budget} />
    </div>
  )
}

function BudgetSheet({ open, onOpenChange, current }: { open: boolean; onOpenChange: (o: boolean) => void; current: number }) {
  const [value, setValue] = useState("")
  useEffect(() => {
    if (open) setValue(current ? String(current / 100) : "")
  }, [open, current])
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Monthly budget">
      <div className="glass mb-4 flex items-center gap-2 rounded-[22px] px-4">
        <span className="text-2xl font-light text-ink/60">₹</span>
        <Input
          autoFocus
          inputMode="decimal"
          placeholder="e.g. 40000"
          value={value}
          onChange={(e) => setValue(e.target.value.replace(/[^\d.]/g, ""))}
          className="num h-16 border-0 bg-transparent! px-0 text-3xl shadow-none focus-visible:ring-0"
        />
      </div>
      <p className="mb-5 text-xs text-ink/50">
        {current ? `Current: ₹${fmt(current)}. ` : ""}Leave empty to remove the budget.
      </p>
      <button
        className="ink-btn mb-2 h-14 rounded-full text-[15px] font-semibold"
        onClick={() => {
          const n = parseFloat(value)
          setBudget(Number.isFinite(n) ? n * 100 : 0)
          toast.success(Number.isFinite(n) && n > 0 ? "Budget saved" : "Budget removed")
          onOpenChange(false)
        }}
      >
        Save budget
      </button>
    </Sheet>
  )
}
