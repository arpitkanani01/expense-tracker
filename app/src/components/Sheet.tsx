import type { ReactNode } from "react"
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer"

/** Bottom sheet in the app's graphite style (built on shadcn Drawer). */
export function Sheet({
  open,
  onOpenChange,
  title,
  children,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  children: ReactNode
}) {
  return (
    <Drawer open={open} onOpenChange={(o) => onOpenChange(o)}>
      <DrawerContent className="rounded-t-[36px]! border-ink/8 bg-[#0e0e10] [--drawer-bleed-background:#0e0e10]">
        <div className="safe-bottom flex flex-col overflow-y-auto px-5 pt-3">
          <span className="mx-auto mb-5 h-1 w-10 rounded-full bg-ink/25" />
          <DrawerTitle className="mb-5 text-xl font-semibold text-ink">{title}</DrawerTitle>
          {children}
        </div>
      </DrawerContent>
    </Drawer>
  )
}
