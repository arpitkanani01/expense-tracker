import {
  Utensils, Car, Zap, ShoppingBag, Coffee, Heart, Home, Plane, Dumbbell, Gift, GraduationCap,
  Film, Fuel, Smartphone, Shirt, PawPrint, Baby, Wifi, Pill, Bus, Train, Music, Gamepad2,
  Wrench, Landmark, Sparkles, Beer, Pizza, CircleDashed, type LucideIcon,
} from "lucide-react"

export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  utensils: Utensils, pizza: Pizza, coffee: Coffee, beer: Beer,
  car: Car, bus: Bus, train: Train, plane: Plane, fuel: Fuel,
  zap: Zap, wifi: Wifi, smartphone: Smartphone, home: Home, landmark: Landmark, wrench: Wrench,
  "shopping-bag": ShoppingBag, shirt: Shirt, gift: Gift, sparkles: Sparkles,
  heart: Heart, pill: Pill, dumbbell: Dumbbell,
  film: Film, music: Music, gamepad: Gamepad2,
  education: GraduationCap, pet: PawPrint, baby: Baby,
}

export const iconFor = (key: string | undefined): LucideIcon =>
  (key && CATEGORY_ICONS[key]) || CircleDashed

/** Palette for categories — earthy, readable on paper, no pinks or purples. */
export const CATEGORY_COLORS = [
  "#F07A1F", "#C2512A", "#C99A1E", "#6E8B3D",
  "#2E8B73", "#2F6F9F", "#4B4FA8", "#3A3833",
]

/** Old dark-theme palette → its replacement, so existing categories move to the new colours. */
export const LEGACY_COLOR_MAP: Record<string, string> = {
  "#FD8F32": "#F07A1F", "#FFB877": "#C99A1E", "#E8731A": "#C2512A", "#C9661A": "#6E8B3D",
  "#7022FC": "#2F6F9F", "#A57BFF": "#2E8B73", "#5A16D6": "#4B4FA8", "#C9B3FF": "#3A3833",
}

export const OTHER_CATEGORY = { id: "__other", name: "Other", color: "#8A867D", icon: "" }
