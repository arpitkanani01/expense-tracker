import type { Category, Expense } from "./store"

export const inMonth = (expenses: Expense[], key: string) => expenses.filter((e) => e.date.startsWith(key))

export const total = (expenses: Expense[]) => expenses.reduce((s, e) => s + e.amount, 0)

/** newest first: by date, then by creation time */
export const sortDesc = (expenses: Expense[]) =>
  [...expenses].sort((a, b) => (a.date === b.date ? b.createdAt - a.createdAt : a.date < b.date ? 1 : -1))

export function byCategory(expenses: Expense[], categories: Category[]) {
  const map = new Map<string, number>()
  for (const e of expenses) map.set(e.categoryId, (map.get(e.categoryId) ?? 0) + e.amount)
  const known = new Set(categories.map((c) => c.id))
  let other = 0
  const rows: { category?: Category; id: string; amount: number }[] = []
  for (const [id, amount] of map) {
    if (known.has(id)) rows.push({ id, amount, category: categories.find((c) => c.id === id) })
    else other += amount
  }
  if (other) rows.push({ id: "__other", amount: other })
  return rows.sort((a, b) => b.amount - a.amount)
}

export function groupByDay(expenses: Expense[]) {
  const groups: { date: string; items: Expense[]; total: number }[] = []
  for (const e of sortDesc(expenses)) {
    const g = groups[groups.length - 1]
    if (g && g.date === e.date) {
      g.items.push(e)
      g.total += e.amount
    } else groups.push({ date: e.date, items: [e], total: e.amount })
  }
  return groups
}
