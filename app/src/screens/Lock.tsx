import { useState } from "react"
import { LockKeyhole } from "lucide-react"
import { PinEntry } from "@/components/PinEntry"
import { checkPin } from "@/lib/store"

/**
 * Lock screen: black with a violet glow from the top, a violet lock tile and the PIN boxes.
 */
export const LOCK_BACKGROUND =
  "radial-gradient(90% 45% at 50% -8%, rgb(125 57 235 / .38), transparent 70%), #000"

export function Lock({ onUnlock }: { onUnlock: () => void }) {
  const [error, setError] = useState("")
  return (
    <div className="safe-top safe-bottom fixed inset-0 mx-auto flex max-w-md flex-col" style={{ background: LOCK_BACKGROUND }}>
      <div className="flex justify-center pt-[clamp(40px,8.5vh,76px)]">
        <div className="block-violet grid size-14 animate-rise place-items-center rounded-[18px]">
          <LockKeyhole className="size-7" strokeWidth={2} />
        </div>
      </div>
      <PinEntry
        title="Enter PIN"
        subtitle="6-Digit passcode"
        error={error}
        onComplete={(pin) => {
          if (checkPin(pin)) {
            onUnlock()
            return true
          }
          setError("Wrong PIN, try again")
          return false
        }}
      />
    </div>
  )
}
