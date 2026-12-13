import { useSyncExternalStore } from "react"
import { sha256 } from "./sha256"
import { LEGACY_COLOR_MAP } from "./icons"

/** All data lives on the device (localStorage). Nothing is sent anywhere. */

export type Category = {
  id: string
  name: string
  color: string
  icon: string
}

export type Expense = {
  id: string
  /** amount in paise (₹1 = 100) to avoid floating point errors */
  amount: number
  categoryId: string
  note: string
  /** local date, YYYY-MM-DD */
  date: string
  createdAt: number
}

export type State = {
  version: 1
  categories: Category[]
  expenses: Expense[]
  /** monthly budget in paise, 0 = not set */
  budget: number
  pinHash: string
  /** privacy mode: show •••• instead of amounts inside the app */
  hideAmounts: boolean
}

const KEY = "expense-tracker:v1"
const PIN_SALT = "et-local-salt::"
export const DEFAULT_PIN = "353535"

export const hashPin = (pin: string) => sha256(PIN_SALT + pin)

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

const defaultCategories: Category[] = [
  { id: "food", name: "Food", color: "#F07A1F", icon: "utensils" },
  { id: "travel", name: "Travel", color: "#2F6F9F", icon: "car" },
  { id: "bills", name: "Bills", color: "#C99A1E", icon: "zap" },
  { id: "shopping", name: "Shopping", color: "#2E8B73", icon: "shopping-bag" },
  { id: "coffee", name: "Coffee", color: "#C2512A", icon: "coffee" },
  { id: "health", name: "Health", color: "#4B4FA8", icon: "heart" },
]

function initialState(): State {
  return {
    version: 1,
    categories: defaultCategories,
    expenses: [],
    budget: 0,
    pinHash: hashPin(DEFAULT_PIN),
    hideAmounts: false,
  }
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return initialState()
    const parsed = JSON.parse(raw) as Partial<State>
    const base = initialState()
    return {
      ...base,
      ...parsed,
      categories: Array.isArray(parsed.categories)
        ? parsed.categories.map((c) => ({ ...c, color: LEGACY_COLOR_MAP[c.color?.toUpperCase()] ?? c.color }))
        : base.categories,
      expenses: Array.isArray(parsed.expenses) ? parsed.expenses : [],
    }
  } catch {
    return initialState()
  }
}

let state: State = load()
const listeners = new Set<() => void>()

function commit(next: State) {
  state = next
  localStorage.setItem(KEY, JSON.stringify(state))
  listeners.forEach((l) => l())
}

export function useStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => selector(state),
  )
}

export const getState = () => state

/** Plain (non-React) change listener; returns an unsubscribe function. */
export function subscribe(cb: () => void) {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}

/* ---------- expenses ---------- */
export function addExpense(e: Omit<Expense, "id" | "createdAt">) {
  commit({ ...state, expenses: [{ ...e, id: uid(), createdAt: Date.now() }, ...state.expenses] })
}

export function updateExpense(id: string, patch: Partial<Omit<Expense, "id">>) {
  commit({ ...state, expenses: state.expenses.map((x) => (x.id === id ? { ...x, ...patch } : x)) })
}

export function deleteExpense(id: string) {
  commit({ ...state, expenses: state.expenses.filter((x) => x.id !== id) })
}

/* ---------- categories ---------- */
export function addCategory(c: Omit<Category, "id">) {
  const cat = { ...c, id: uid() }
  commit({ ...state, categories: [...state.categories, cat] })
  return cat
}

export function updateCategory(id: string, patch: Partial<Omit<Category, "id">>) {
  commit({ ...state, categories: state.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)) })
}

/** Removes the category; its expenses are kept and show as "Other". */
export function deleteCategory(id: string) {
  commit({ ...state, categories: state.categories.filter((c) => c.id !== id) })
}

/* ---------- settings ---------- */
export function setBudget(paise: number) {
  commit({ ...state, budget: Math.max(0, Math.round(paise)) })
}

export function setHideAmounts(hide: boolean) {
  commit({ ...state, hideAmounts: hide })
}

export function checkPin(pin: string) {
  return hashPin(pin) === state.pinHash
}

export function setPin(pin: string) {
  commit({ ...state, pinHash: hashPin(pin) })
}

/* ---------- backup ---------- */
export function exportData(): string {
  const { pinHash: _omit, ...rest } = state
  void _omit
  return JSON.stringify(rest, null, 2)
}

export function importData(json: string) {
  const parsed = JSON.parse(json) as Partial<State>
  if (!Array.isArray(parsed.expenses) || !Array.isArray(parsed.categories)) {
    throw new Error("This file is not an expense backup")
  }
  commit({
    ...state,
    categories: parsed.categories,
    expenses: parsed.expenses,
    budget: typeof parsed.budget === "number" ? parsed.budget : state.budget,
  })
}
