# HANDOFF — House Planner 3D (V1.4 — 4 Presets incl. Supalai 58.2 Real-Site)

## Current Specification
- **Architecture**: 100% Static Web App (Vanilla HTML/CSS/JS + Three.js `0.168.0` ES Modules via `importmap`, zero bundler/npm/backend, Cloudflare Pages/Workers static-assets ready).
- **Strict 1:1 Scale**: `1 Three.js Unit = 1.00 Meter` (`FLOOR1_Y=0.00`, `FLOOR1_CEIL=2.70`, `SLAB_THICKNESS=0.20`, `FLOOR2_Y=2.90`, `FLOOR2_CEIL=5.60`, `DOOR_HEIGHT=2.00`, `EYE_HEIGHT=1.65`).
- **4 Switchable House Presets** (independent `localStorage` auto-save per preset + data-level `Mirror / Flip X`):
  1. **Aspen (137 ตร.ม.)** — Twin-house (35–40 ตร.ว., party wall on right), 2–3 Bed, 2 Bath, 2 Parking, horizontal white pergola, white slatted front fence/gate, attached carport beams/columns.
  2. **Maple (151 ตร.ม.)** — Twin-house (35–40 ตร.ว., party wall on right), 3 Bed, 3 Bath, 2 Parking, direct Carport-to-House door, Master Ensuite + Walk-in, WC 3 Shared.
  3. **Supalai 138 (58.2 ตร.ว., `layoutRev: 2`)** — Detached 2-story house (Supalai Park Ville 2 Bangna-Thepharak, T-156609), `14.55×16.00m`, 4 open sides, freestanding 4-post black steel carport front-left, wide front/right green lawn with parallel concrete pavers, front center dark-grey accent strip + sconce light, dark-brown open steel front fence + hedges, hip roof + middle-left bump-out roof cap.
  4. **Supalai 58.2 (หน้างานจริง) (`supalai_real`)** — Real-site survey edition of Supalai Park Ville 2 (`13.70×17.00m` / `58.2 ตร.ว.`, left `1.80m`, right `4.80m`, 4 Bed, 3 Bath, 3 Parking):
     - **Exterior & Utilities**: Freestanding 4-post black steel carport with **white roof sheet**, stone pavers on **white gravel strip**, cream-tiled back wash pad with **grey water-retaining curb** + garden faucet + **black gravel strip**, back-right AC CDU, back-left **beige water tank**, **3 septic/inspection pit covers**, and front-left exterior electrical box & conduits.
     - **Floor 1**: Glossy white granito tile; Living with pleated grey-beige + white sheer curtains and 4-gang TV/Power/LAN wall panel; Dining with AC, 3 black ceiling pendant lights, wooden drawer console; Bed 4 with beige roman blinds; WC 1 with dark-brown open shower + mosaic wall (no glass partition); Stairs with tall vertical landing window + sheer/beige curtains; Closed Kitchen (grey tile) with 2-sided black-stone counters + grey wood-grain base/wall cabinets, sink + built-in stove + range hood, sliding & casement windows, white back door.
     - **Floor 2**: Brown laminate wood floor; Hallway with wall-mounted Breaker Box; Master Bedroom with 6ft wood bed + light-grey headboard flanked by 2 narrow dark-grey roman-blind windows, wall AC, balcony with vertical dark-grey railing + grey side privacy screen, Dressing corner with white-wood sliding wardrobe; WC 2 & WC 3 with sliding glass shower partitions & dark-grey wet floor; Back-Left Bed 2 (empty, dark-grey roman blinds, no AC); Back-Right Bed 3 (AC above right window + white-wood sliding wardrobe).
     - **Pre-placed MEP (OFF by default)**: Real outlets (4-gang Living TV/LAN panel, Bed 4 dual outlet, F2 Breaker Box), 3 AC airflow units (Dining, Master, Bed 3), and recommended Wi-Fi Router at Living TV/LAN panel.
- **Responsive Desktop + Mobile UX (`900px` breakpoint)**:
  - **Desktop (`>= 900px`)**: Full wrapped topbar, collapsible left sidebar, bottom status bar.
  - **Mobile (`< 900px`)**: Compact topbar (`☰` + horizontal touch-scroll `pan-x` model switcher for all 4 presets), 2-row Bottom Quick-Action Dock (`min-height: 40px`, `safe-area-inset-bottom`), collapsed-by-default slide-over drawer (`min(86vw, 340px)`) with `✕ ปิด` header and tap-to-close backdrop, plus touch/pointer event isolation from Three.js canvas.
- **Clean Startup & Strictly OFF-by-Default Overlays**: Daylight studio sky/lighting; Room Labels OFF by default; **all MEP overlays (master toggle + outlets, Wi-Fi, airflow, pipes)** strictly forced OFF on startup, preset switch, reset, JSON import, and bfcache restore (visibility never persisted to `localStorage`).

## File Structure
- `index.html` — Three.js importmap, 4-preset topbar switcher & comparison cards, mobile drawer header/backdrop, MEP master toggle, mobile bottom quick-action dock.
- `style.css` — Corporate dark/slate theme, daylight viewport, `< 900px` mobile dock, `pan-x` scroll rails, slide-over drawer & safe-area support.
- `js/house-presets.js` — `ARCH`, `PRESET_META` (`aspen`, `maple`, `supalai`, `supalai_real`), 4 preset builders, catalogs, `mirrorHouseStateX()`.
- `js/scene-builder.js` — Twin & detached land/fences, real-site exterior utilities (water tank, septic covers, CDU, wash curb, gravel strips, exterior electrical box), curtains/roman blinds, white carport roof sheet, composite real-site fixtures, X-Ray & cutaways.
- `js/editor-controls.js` — Selection, `TransformControls`, inspector, Snap/Joint, add/duplicate/delete.
- `js/mep-layer.js` — `resetOverlayVisibility()`, master toggle sync, outlets/Wi-Fi/airflow/3D pipes + meter summary.
- `js/storage-export.js` — Independent `localStorage` per preset (`aspen`, `maple`, `supalai`, `supalai_real`), `.json` I/O, 1:1 `.glb` export.
- `js/main.js` — Daylight studio renderer, responsive drawer/backdrop + synced desktop/mobile dock controls, UI event isolation, Walk-through `1.65m`, floor-filtered labels.

## Locked Constraints
- Keep `1 unit = 1.0 meter` and bottom-center `pos.y` across all entities.
- Keep `Mirror (Flip X)` at the data layer (`mirrorHouseStateX`) for valid `.glb` winding and accurate `TransformControls`/Joint math.
- Never persist MEP overlay visibility flags to `localStorage`; always start OFF.
- Zero build tools, zero paid APIs, zero backend.
