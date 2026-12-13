import { useEffect, useState } from "react"
import { Check, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Sheet } from "./Sheet"
import { CategoryTile } from "./bits"
import { Input } from "@/components/ui/input"
import { CATEGORY_COLORS, CATEGORY_ICONS } from "@/lib/icons"
import { addCategory, deleteCategory, getState, updateCategory, type Category } from "@/lib/store"
import { cn } from "@/lib/utils"

/** Create or edit a category: name, colour and icon. */
export function CategoryEditor({
  open,
  onOpenChange,
  editing,
  onCreated,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  editing?: Category | null
  onCreated?: (c: Category) => void
}) {
  const [name, setName] = useState("")
  const [color, setColor] = useState(CATEGORY_COLORS[0])
  const [icon, setIcon] = useState("utensils")
  const [confirmDelete, setConfirmDelete] = useState(false)

  useEffect(() => {
    if (!open) return
    setName(editing?.name ?? "")
    setColor(editing?.color ?? CATEGORY_COLORS[getState().categories.length % CATEGORY_COLORS.length])
    setIcon(editing?.icon ?? "sparkles")
    setConfirmDelete(false)
  }, [open, editing])

  const save = () => {
    const n = name.trim()
    if (!n) return toast.error("Give the category a name")
    const clash = getState().categories.some((c) => c.name.toLowerCase() === n.toLowerCase() && c.id !== editing?.id)
    if (clash) return toast.error(`"${n}" already exists`)
    if (editing) {
      updateCategory(editing.id, { name: n, color, icon })
      toast.success("Category updated")
    } else {
      const c = addCategory({ name: n, color, icon })
      toast.success(`${n} created`)
      onCreated?.(c)
    }
    onOpenChange(false)
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={editing ? "Edit category" : "New category"}>
      <div className="glass flex items-center gap-3 rounded-[22px] py-2.5 pr-4 pl-2.5">
        <CategoryTile category={{ color, icon }} />
        <Input
          placeholder="Name, e.g. Gym"
          value={name}
          maxLength={24}
          onChange={(e) => setName(e.target.value)}
          className="h-11 border-0 bg-transparent! px-0 text-[15px] font-medium shadow-none focus-visible:ring-0"
        />
      </div>

      <p className="eyebrow mt-6 mb-3 text-ink/50">Colour</p>
      <div className="flex justify-between">
        {CATEGORY_COLORS.map((c) => (
          <button
            key={c}
            aria-label={`Colour ${c}`}
            onClick={() => setColor(c)}
            className={cn(
              "grid size-10 place-items-center rounded-full border-[1.5px] transition",
              color === c ? "border-ink" : "border-transparent",
            )}
          >
            <span
              className="size-7 rounded-full"
              style={{ background: c }}
            />
          </button>
        ))}
      </div>

      <p className="eyebrow mt-6 mb-3 text-ink/50">Icon</p>
      <div className="grid max-h-[176px] grid-cols-6 gap-2 overflow-y-auto no-scrollbar">
        {Object.entries(CATEGORY_ICONS).map(([key, Icon]) => (
          <button
            key={key}
            aria-label={key}
            onClick={() => setIcon(key)}
            className={cn("grid h-12 place-items-center rounded-2xl transition", icon === key ? "" : "glass")}
            style={icon === key ? { background: `${color}24`, boxShadow: `inset 0 0 0 1.5px ${color}`, color } : undefined}
          >
            <Icon className={cn("size-5", icon === key ? "opacity-100" : "opacity-70")} strokeWidth={1.7} />
          </button>
        ))}
      </div>

      <button className="ink-btn mt-6 flex h-14 items-center justify-center gap-2 rounded-full text-[15px] font-semibold" onClick={save}>
        <Check className="size-5" /> {editing ? "Save changes" : "Create category"}
      </button>
      {editing && (
        <button
          className={cn(
            "mt-3 mb-1 flex h-12 items-center justify-center gap-2 rounded-full text-sm transition",
            confirmDelete ? "bg-destructive/20 text-destructive" : "text-ink/55",
          )}
          onClick={() => {
            if (!confirmDelete) return setConfirmDelete(true)
            deleteCategory(editing.id)
            toast.success(`${editing.name} deleted — its expenses now show as Other`)
            onOpenChange(false)
          }}
        >
          <Trash2 className="size-4" /> {confirmDelete ? "Tap again to delete" : "Delete category"}
        </button>
      )}
      <div className="h-2" />
    </Sheet>
  )
}
