import { Capacitor } from "@capacitor/core"
import { Directory, Encoding, Filesystem } from "@capacitor/filesystem"
import { Share } from "@capacitor/share"
import { todayISO } from "./format"

/** Saves a JSON backup. On the phone it opens the share sheet (save to Drive, Files, WhatsApp…). */
export async function saveBackup(json: string) {
  const name = `expenses-backup-${todayISO()}.json`
  if (Capacitor.isNativePlatform()) {
    const res = await Filesystem.writeFile({ path: name, data: json, directory: Directory.Cache, encoding: Encoding.UTF8 })
    await Share.share({ title: "Expense backup", url: res.uri, dialogTitle: "Save backup" })
    return
  }
  const url = URL.createObjectURL(new Blob([json], { type: "application/json" }))
  const a = document.createElement("a")
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
