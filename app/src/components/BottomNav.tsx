import { BarChart3, Clock, House, LayoutGrid, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

export type Tab = "home" | "report" | "history" | "categories"

const items: { id: Tab; icon: typeof House; label: string }[] = [
  { id: "home", icon: House, label: "Home" },
  { id: "report", icon: BarChart3, label: "Report" },
  { id: "history", icon: Clock, label: "History" },
  { id: "categories", icon: LayoutGrid, label: "Categories" },
]

export function BottomNav({ tab, onTab, onAdd }: { tab: Tab; onTab: (t: Tab) => void; onAdd: () => void }) {
  const btn = (it: (typeof items)[number]) => {
    const active = it.id === tab
    const Icon = it.icon
    return (
      <button
        key={it.id}
        type="button"
        aria-label={it.label}
        onClick={() => onTab(it.id)}
        className={cn("flex w-11 flex-col items-center gap-1.5 transition", active ? "opacity-100" : "opacity-45")}
      >
        <Icon className="size-6" strokeWidth={1.6} />
        <span className={cn("size-1 rounded-full bg-orange transition", active ? "opacity-100" : "opacity-0")} />
      </button>
    )
  }
  return (
    <div className="safe-bottom pointer-events-none fixed inset-x-0 bottom-0 z-40 px-5">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-44 bg-linear-to-b from-transparent via-paper/90 to-paper" />
      <nav className="glass pointer-events-auto mx-auto flex h-[72px] shadow-[0_20px_40px_-12px_rgb(0_0_0/.9)]! max-w-md items-center justify-between rounded-full px-[22px]">
        {btn(items[0])}
        {btn(items[1])}
        <button
          type="button"
          aria-label="Add expense"
          onClick={onAdd}
          className="orange-glow grid size-14 place-items-center rounded-full transition active:scale-90"
        >
          <Plus className="size-7 text-black" strokeWidth={2.2} />
        </button>
        {btn(items[2])}
        {btn(items[3])}
      </nav>
    </div>
  )
}
