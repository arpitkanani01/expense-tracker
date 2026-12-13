import { useState } from "react"
import { CalendarDays, ChevronLeft, PencilLine, Plus, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { GlassButton, Glows } from "@/components/bits"
import { Keypad, type KeyValue } from "@/components/Keypad"
import { CategoryEditor } from "@/components/CategoryEditor"
import { iconFor } from "@/lib/icons"
import { addExpense, deleteExpense, updateExpense, useStore, type Expense } from "@/lib/store"
import { dayLabel, fmt, todayISO } from "@/lib/format"
import { cn } from "@/lib/utils"

export function AddExpense({ editing, onClose }: { editing?: Expense | null; onClose: () => void }) {
  const categories = useStore((s) => s.categories)
  const [amount, setAmount] = useState(editing ? String(editing.amount / 100) : "")
  const [categoryId, setCategoryId] = useState(
    editing?.categoryId && categories.some((c) => c.id === editing.categoryId) ? editing.categoryId : (categories[0]?.id ?? ""),
  )
  const [date, setDate] = useState(editing?.date ?? todayISO())
  const [note, setNote] = useState(editing?.note ?? "")
  const [newCatOpen, setNewCatOpen] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const press = (k: KeyValue) => {
    setAmount((a) => {
      if (k === "del") return a.slice(0, -1)
      if (k === ".") return a.includes(".") ? a : (a || "0") + "."
      const [int, dec] = a.split(".")
      if (dec !== undefined && dec.length >= 2) return a
      if (dec === undefined && int.replace(/^0/, "").length >= 8) return a
      if (a === "0") return k
      return a + k
    })
  }

  const paise = Math.round(parseFloat(amount || "0") * 100)
  const [intPart, decPart] = amount.split(".")
  const display = amount
    ? Number(intPart || "0").toLocaleString("en-IN") + (decPart !== undefined ? "." + decPart : "")
    : "0"

  const save = () => {
    if (!paise) return toast.error("Enter an amount")
    if (!categoryId) return toast.error("Pick a category")
    const data = { amount: paise, categoryId, date, note: note.trim() }
    if (editing) {
      updateExpense(editing.id, data)
      toast.success("Expense updated")
    } else {
      addExpense(data)
      toast.success(`₹${fmt(paise)} added`)
    }
    onClose()
  }

  return (
    <div className="safe-top safe-bottom flex h-full flex-col px-5">
      <Glows variant="b" />
      <header className="flex items-center justify-between pt-2">
        <GlassButton label="Back" onClick={onClose}>
          <ChevronLeft className="size-5" />
        </GlassButton>
        <p className="text-[15px] font-medium">{editing ? "Edit expense" : "New expense"}</p>
        {editing ? (
          <GlassButton
            label="Delete expense"
            className={cn(confirmDelete && "bg-destructive/30")}
            onClick={() => {
              if (!confirmDelete) {
                setConfirmDelete(true)
                toast("Tap delete again to remove this expense")
                return
              }
              deleteExpense(editing.id)
              toast.success("Expense deleted")
              onClose()
            }}
          >
            <Trash2 className="size-[18px]" strokeWidth={1.6} />
          </GlassButton>
        ) : (
          <span className="size-11" />
        )}
      </header>

      <div className="glass mt-5 flex flex-col items-center gap-2 rounded-[28px] pt-5 pb-6">
        <p className="eyebrow text-ink/55">Amount</p>
        <div className="flex items-center gap-1">
          <span className="num flex items-baseline text-[60px]">
            <span className="mr-1 font-sans text-[30px] font-light">₹</span>
            <span className={cn(!amount && "text-ink/30")}>{display}</span>
          </span>
          <span className="h-12 w-[3px] animate-pulse rounded-full bg-orange" />
        </div>
      </div>

      <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-2">
        {categories.map((c) => {
          const Icon = iconFor(c.icon)
          const active = c.id === categoryId
          return (
            <button
              key={c.id}
              onClick={() => setCategoryId(c.id)}
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full py-2.5 pr-4 pl-3.5 text-[15px] font-medium transition",
                active ? "ink-btn" : "glass text-ink/80",
              )}
            >
              <Icon className="size-4" strokeWidth={1.8} color={c.color} />
              {c.name}
            </button>
          )
        })}
        <button
          onClick={() => setNewCatOpen(true)}
          className="flex shrink-0 items-center gap-1.5 rounded-full border border-dashed border-ink/35 py-2.5 pr-4 pl-3.5 text-[15px] text-ink/80"
        >
          <Plus className="size-4" /> New
        </button>
      </div>

      <div className="glass mt-2 rounded-[22px]">
        <label className="relative flex items-center gap-3 px-4 py-3.5">
          <CalendarDays className="size-[18px] opacity-70" strokeWidth={1.6} />
          <span className="flex-1 text-sm">{dayLabel(date).split(" · ")[0]}</span>
          <span className="text-xs text-ink/50">{date.split("-").reverse().join("/")}</span>
          <input
            type="date"
            value={date}
            max={todayISO()}
            onChange={(e) => e.target.value && setDate(e.target.value)}
            className="absolute inset-0 opacity-0"
            aria-label="Date"
          />
        </label>
        <div className="mx-4 h-px bg-ink/8" />
        <label className="flex items-center gap-3 px-4 py-3.5">
          <PencilLine className="size-[18px] opacity-70" strokeWidth={1.6} />
          <input
            value={note}
            maxLength={40}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a note"
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-ink/40"
          />
        </label>
      </div>

      <Keypad decimal onKey={press} className="mt-auto pt-3" />

      <button className="ink-btn mt-3 mb-1 h-14 shrink-0 rounded-full text-[15px] font-semibold transition active:scale-[0.98]" onClick={save}>
        {editing ? "Save changes" : "Save expense"}
      </button>

      <CategoryEditor open={newCatOpen} onOpenChange={setNewCatOpen} onCreated={(c) => setCategoryId(c.id)} />
    </div>
  )
}
