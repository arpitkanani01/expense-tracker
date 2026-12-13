import { ChevronLeft, ChevronRight } from "lucide-react"
import { Empty, Glows, Masked, Rupee } from "@/components/bits"
import { useStore } from "@/lib/store"
import { fmtShort, monthKey, monthLabel, shiftMonth } from "@/lib/format"
import { byCategory, inMonth, total } from "@/lib/selectors"
import { OTHER_CATEGORY } from "@/lib/icons"

const SIZE = 248
const STROKE = 26
const R = (SIZE - STROKE) / 2
const C = 2 * Math.PI * R

export function Report({ month, setMonth }: { month: string; setMonth: (m: string) => void }) {
  const expenses = useStore((s) => s.expenses)
  const categories = useStore((s) => s.categories)
  const items = inMonth(expenses, month)
  const spent = total(items)
  const rows = byCategory(items, categories)
  const isCurrent = month === monthKey(new Date())

  // donut segments with small gaps
  const gap = rows.length > 1 ? 6 : 0
  let offset = 0
  const segs = rows.map((r) => {
    const len = (r.amount / spent) * C
    const seg = { color: (r.category ?? OTHER_CATEGORY).color, dash: Math.max(0, len - gap), offset }
    offset += len
    return seg
  })

  return (
    <div className="safe-top min-h-full px-5 pb-40">
      <Glows variant="a" />
      <header className="flex h-14 items-center justify-between pt-2">
        <h1 className="text-[30px] font-semibold tracking-tight">Report</h1>
        <div className="glass flex items-center rounded-full">
          <button aria-label="Previous month" className="px-2.5 py-2.5" onClick={() => setMonth(shiftMonth(month, -1))}>
            <ChevronLeft className="size-4 opacity-80" />
          </button>
          <span className="min-w-[78px] text-center text-[15px] font-medium">{monthLabel(month, "short")}</span>
          <button
            aria-label="Next month"
            className="px-2.5 py-2.5 disabled:opacity-30"
            disabled={isCurrent}
            onClick={() => setMonth(shiftMonth(month, 1))}
          >
            <ChevronRight className="size-4 opacity-80" />
          </button>
        </div>
      </header>

      <div className="relative mx-auto mt-7 grid place-items-center" style={{ width: SIZE, height: SIZE }}>
        <svg width={SIZE} height={SIZE} className="-rotate-90">
          <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" stroke="rgb(255 255 255 / .07)" strokeWidth={STROKE} />
          {segs.map((s, i) => (
            <circle
              key={i}
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={R}
              fill="none"
              stroke={s.color}
              strokeWidth={STROKE}
              strokeDasharray={`${s.dash} ${C}`}
              strokeDashoffset={-s.offset}
              className="transition-all duration-700"
            />
          ))}
        </svg>
        <div className="glass absolute grid size-[168px] place-items-center rounded-full">
          <div className="flex flex-col items-center gap-1">
            <span className="num flex items-baseline text-[44px]">
              <span className="mr-0.5 font-sans text-[22px] font-light">₹</span>
              <Masked>{fmtShort(spent)}</Masked>
            </span>
            <span className="text-xs text-ink/50">spent</span>
          </div>
        </div>
      </div>

      <div className="mt-8 mb-3.5 flex items-center justify-between">
        <h2 className="text-xl font-semibold tracking-tight">By category</h2>
        <span className="text-xs text-ink/50">
          {rows.length} {rows.length === 1 ? "category" : "categories"}
        </span>
      </div>

      {rows.length === 0 ? (
        <Empty title={`Nothing spent in ${monthLabel(month)}`} />
      ) : (
        <div className="glass flex flex-col gap-[18px] rounded-3xl px-[18px] py-5">
          {rows.map((r) => {
            const cat = r.category ?? OTHER_CATEGORY
            const pct = Math.round((r.amount / spent) * 100)
            return (
              <div key={r.id} className="flex flex-col gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="size-2 rounded-full" style={{ background: cat.color }} />
                  <span className="flex-1 text-[15px] font-medium">{cat.name}</span>
                  <span className="text-xs text-ink/50">{pct}%</span>
                  <Rupee paise={r.amount} plain symbolScale={1} className="text-[15px] font-semibold" />
                </div>
                <div className="h-[3px] overflow-hidden rounded-full bg-ink/[.07]">
                  <div className="h-full rounded-full" style={{ width: `${(r.amount / rows[0].amount) * 100}%`, background: cat.color }} />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
