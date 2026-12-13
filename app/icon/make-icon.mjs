// Generates the app icon artwork into ../assets (used by `npx capacitor-assets generate`).
// Run: node icon/make-icon.mjs
import { mkdirSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const here = dirname(fileURLToPath(import.meta.url))
const out = join(here, "..", "assets")
mkdirSync(out, { recursive: true })

// "Gridster" theme: pure black, violet block, lime as the one loud accent, white type.
// Launcher icon: violet fills the whole icon shape so it reads big on the home screen.
const background = `
  <rect width="1024" height="1024" fill="#7D39EB"/>`

// Big white rupee mark + lime "coin" accent. Android shows this layer inside a circle/squircle
// inscribed in the canvas, so everything stays within ~r=400 of the centre.
const rupee = `
  <g transform="translate(500 512) scale(1.62) translate(-494 -534)" fill="none" stroke="#FFFFFF" stroke-width="46" stroke-linecap="round" stroke-linejoin="round">
    <path d="M392 392 H566"/>
    <path d="M392 466 H596"/>
    <path d="M392 392 H472 C542 392 580 428 580 468 C580 512 542 544 472 544 H404"/>
    <path d="M404 544 L588 676"/>
  </g>`
const foreground = rupee + `
  <circle cx="392" cy="742" r="50" fill="#C6FF33"/>`

const svg = (body, size = 1024) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">${body}</svg>`

// Full icon as a rounded violet tile (favicon, splash).
const tile = `<rect width="1024" height="1024" rx="232" fill="#7D39EB"/>` + foreground

// Splash: black screen with the tile centred.
const splash = svg(`<rect width="2732" height="2732" fill="#000000"/><g transform="translate(1110 1110) scale(0.5)">${tile}</g>`, 2732)

const files = {
  "icon-background.png": svg(background),
  "icon-foreground.png": svg(foreground),
  "icon-only.png": svg(background + foreground),
  "splash.png": splash,
  "splash-dark.png": splash,
}

for (const [name, s] of Object.entries(files)) {
  await sharp(Buffer.from(s)).png().toFile(join(out, name))
  console.log("wrote", name)
}
writeFileSync(join(here, "icon.svg"), svg(tile))
writeFileSync(join(here, "..", "public", "favicon.svg"), svg(tile))
