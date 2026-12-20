# HANDOFF — House Planner 3D (V1.3 — Official Supalai Plan + Responsive Mobile UX)

## Current Specification
- **Architecture**: 100% Static Web App (Vanilla HTML/CSS/JS + Three.js `0.168.0` ES Modules via `importmap`, zero bundler/npm/backend, Cloudflare Pages/Workers static-assets ready).
- **Strict 1:1 Scale**: `1 Three.js Unit = 1.00 Meter` (`FLOOR1_Y=0.00`, `FLOOR1_CEIL=2.70`, `SLAB_THICKNESS=0.20`, `FLOOR2_Y=2.90`, `FLOOR2_CEIL=5.60`, `DOOR_HEIGHT=2.00`, `EYE_HEIGHT=1.65`).
- **3 Switchable House Presets** (independent `localStorage` auto-save per preset + data-level `Mirror / Flip X`):
  1. **Aspen (137 ตร.ม.)** — Twin-house (35–40 ตร.ว., party wall on right), 2–3 Bed, 2 Bath, 2 Parking, horizontal white pergola, white slatted front fence/gate, attached carport beams/columns.
  2. **Maple (151 ตร.ม.)** — Twin-house (35–40 ตร.ว., party wall on right), 3 Bed, 3 Bath, 2 Parking, direct Carport-to-House door, Master Ensuite + Walk-in, WC 3 Shared.
  3. **Supalai 138 (58.2 ตร.ว., `layoutRev: 2`)** — Detached 2-story house (Supalai Park Ville 2 Bangna-Thepharak, T-156609), `14.55×16.00m` (`50 / 58.2 / 65 ตร.ว.`), 4 open sides, freestanding 4-post black steel carport front-left, wide front/right green lawn with parallel concrete pavers to front veranda, front center dark-grey accent strip + sconce light, dark-brown open steel front fence + hedges, hip roof + middle-left bump-out roof cap.
     - **Floor 1**: Front-Left Bedroom 4 (`3.20×3.20m`), Middle-Left Bump-out WC 1 (`1.60×2.20m`), Center-Left L/U Stairs rising toward bump-out, Back-Left Closed Kitchen (`3.20×3.10m`, 2-sided counters + back door to Wash pad), Right open-plan Living (`3.80×3.90m`, L-sofa right, TV wall left) + Dining (`3.80×4.60m`, 6-seater table, sliding glass doors).
     - **Floor 2**: Full-width Master Bedroom (Left `3.60×3.60m` 6ft bed + TV divider; Right `3.40×2.90m` dressing/desk + narrow vertical sidelight + sliding door to Front-Right Balcony with vertical dark-grey slatted railing), Middle-Right stacked WC 2 (Master Ensuite) & WC 3 (Shared), Middle-Left Bump-out Stair Landing with large left window, Back-Left Bedroom 3, Back-Right Bedroom 2.
- **Responsive Desktop + Mobile UX (`900px` breakpoint)**:
  - **Desktop (`>= 900px`)**: Full wrapped topbar, collapsible left sidebar, bottom status bar.
  - **Mobile (`< 900px`)**: Compact topbar (`☰` + horizontal touch-scroll `pan-x` model switcher `Aspen 137 | Maple 151 | Supalai 58.2`), 2-row Bottom Quick-Action Dock (`ทั้งหลัง / ซ่อนหลังคา / ชั้น 1 / ชั้น 2 / X-Ray / เดิน 1.65m` + `ป้ายห้อง / Mirror / หุ่น 1.65m`, `min-height: 40px`, `safe-area-inset-bottom`), collapsed-by-default slide-over drawer (`min(86vw, 340px)`) with `✕ ปิด` header and tap-to-close backdrop, plus touch/pointer event isolation from Three.js canvas.
- **Clean Startup & Strictly OFF-by-Default Overlays**: Daylight studio sky/lighting; Room Labels OFF by default; **all MEP overlays (master toggle + outlets, Wi-Fi, airflow, pipes)** strictly forced OFF on startup, preset switch, reset, JSON import, and bfcache restore (visibility never persisted to `localStorage`).

## File Structure
- `index.html` — Three.js importmap, responsive topbar + mobile model rail, mobile drawer header/backdrop, MEP master toggle, mobile bottom quick-action dock.
- `style.css` — Corporate dark/slate theme, daylight viewport, `< 900px` mobile dock, `pan-x` scroll rails, slide-over drawer & safe-area support.
- `js/house-presets.js` — `ARCH`, `PRESET_META` (`aspen`, `maple`, `supalai`), exact Supalai v2 floorplan (`layoutRev: 2`), catalogs, `mirrorHouseStateX()`.
- `js/scene-builder.js` — Twin & detached land/fences, parallel pavers, Supalai front accent+sconce, bump-out L/U stairs & roof cap, vertical-slat balcony railing, 6-seater dining, composite furniture, X-Ray & cutaways.
- `js/editor-controls.js` — Selection, `TransformControls`, inspector, Snap/Joint, add/duplicate/delete.
- `js/mep-layer.js` — `resetOverlayVisibility()`, master toggle sync, outlets/Wi-Fi/airflow/3D pipes + meter summary.
- `js/storage-export.js` — Independent `localStorage` per preset (strips visibility flags, auto-upgrades pre-v2 Supalai cache), `.json` I/O, 1:1 `.glb` export.
- `js/main.js` — Daylight studio renderer, responsive drawer/backdrop + synced desktop/mobile dock controls, UI event isolation, Walk-through `1.65m`, floor-filtered labels.

## Locked Constraints
- Keep `1 unit = 1.0 meter` and bottom-center `pos.y` across all entities.
- Keep `Mirror (Flip X)` at the data layer (`mirrorHouseStateX`) for valid `.glb` winding and accurate `TransformControls`/Joint math.
- Never persist MEP overlay visibility flags to `localStorage`; always start OFF.
- Zero build tools, zero paid APIs, zero backend.
