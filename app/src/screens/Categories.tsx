import { useState } from "react"
import { MoreHorizontal, Plus } from "lucide-react"
import { CategoryTile, GlassButton, Glows, Rupee } from "@/components/bits"
import { CategoryEditor } from "@/components/CategoryEditor"
import { useStore, type Category } from "@/lib/store"
import { monthKey } from "@/lib/format"
import { inMonth } from "@/lib/selectors"

export function Categories() {
  const categories = useStore((s) => s.categories)
  const expenses = useStore((s) => s.expenses)
  const [editorOpen, setEditorOpen] = useState(false)
  const [editing, setEditing] = useState<Category | null>(null)
  const month = inMonth(expenses, monthKey(new Date()))

  const open = (c: Category | null) => {
    setEditing(c)
    setEditorOpen(true)
  }

  return (
    <div className="safe-top min-h-full px-5 pb-40">
      <Glows variant="b" />
      <header className="flex h-14 items-center justify-between pt-2">
        <h1 className="text-[30px] font-semibold tracking-tight">Categories</h1>
        <GlassButton label="New category" onClick={() => open(null)}>
          <Plus className="size-5" />
        </GlassButton>
      </header>
      <p className="mt-1 text-sm text-ink/50">This month, by category</p>

      <div className="mt-6 grid grid-cols-2 gap-3">
        {categories.map((c) => {
          const amt = month.filter((e) => e.categoryId === c.id).reduce((s, e) => s + e.amount, 0)
          return (
            <button
              key={c.id}
              onClick={() => open(c)}
              className="glass flex flex-col gap-[18px] rounded-3xl p-4 text-left transition active:scale-[0.98]"
            >
              <div className="flex items-start justify-between">
                <CategoryTile category={c} />
                <MoreHorizontal className="size-[18px] opacity-40" />
              </div>
              <div className="flex min-w-0 flex-col gap-1">
                <span className="truncate text-[15px] font-medium">{c.name}</span>
                <Rupee paise={amt} className="text-[28px]" symbolScale={0.6} />
              </div>
            </button>
          )
        })}
        <button
          onClick={() => open(null)}
          className="col-span-2 flex items-center gap-3.5 rounded-3xl border border-dashed border-ink/30 p-3 text-left text-[15px] text-ink/70"
        >
          <span className="glass grid size-11 place-items-center rounded-[14px]">
            <Plus className="size-5" />
          </span>
          New category
        </button>
      </div>

      <CategoryEditor open={editorOpen} onOpenChange={setEditorOpen} editing={editing} />
    </div>
  )
}
