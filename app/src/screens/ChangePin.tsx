import { useState } from "react"
import { ChevronLeft } from "lucide-react"
import { toast } from "sonner"
import { PinEntry } from "@/components/PinEntry"
import { GlassButton, Glows } from "@/components/bits"
import { checkPin, setPin } from "@/lib/store"

type Step = "old" | "new" | "confirm"

const copy: Record<Step, { title: string; subtitle: string }> = {
  old: { title: "Current PIN", subtitle: "Confirm it's you" },
  new: { title: "New PIN", subtitle: "Choose 6 digits" },
  confirm: { title: "Confirm new PIN", subtitle: "Enter it once more" },
}

export function ChangePin({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState<Step>("old")
  const [draft, setDraft] = useState("")
  const [error, setError] = useState("")

  const complete = (pin: string) => {
    if (step === "old") {
      if (!checkPin(pin)) {
        setError("That's not your current PIN")
        return false
      }
      setError("")
      setStep("new")
      return true
    }
    if (step === "new") {
      if (checkPin(pin)) {
        setError("New PIN must be different")
        return false
      }
      setError("")
      setDraft(pin)
      setStep("confirm")
      return true
    }
    if (pin !== draft) {
      setError("PINs didn't match — start the new PIN again")
      setDraft("")
      setStep("new")
      return false
    }
    setPin(pin)
    toast.success("PIN changed")
    onDone()
    return true
  }

  return (
    <div className="safe-top safe-bottom flex h-full flex-col">
      <Glows variant="b" />
      <div className="flex items-center justify-between px-5 pt-2">
        <GlassButton label="Back" onClick={onDone}>
          <ChevronLeft className="size-5" />
        </GlassButton>
        <div className="flex gap-1.5">
          {(["old", "new", "confirm"] as Step[]).map((s) => (
            <span
              key={s}
              className={`h-1 rounded-full transition-all ${s === step ? "w-6 bg-orange" : "w-2 bg-ink/25"}`}
            />
          ))}
        </div>
        <span className="size-11" />
      </div>
      <PinEntry
        resetKey={step}
        title={copy[step].title}
        subtitle={copy[step].subtitle}
        error={error}
        onComplete={complete}
      />
    </div>
  )
}
