# HANDOFF — House Planner 3D (V1.2 — 3 House Presets)

## Current Specification
- **Architecture**: 100% Static Web App (Vanilla HTML/CSS/JS + Three.js `0.168.0` ES Modules via `importmap`, zero bundler/npm/backend, Cloudflare Pages ready).
- **Strict 1:1 Scale**: `1 Three.js Unit = 1.00 Meter` (`FLOOR1_Y=0.00`, `FLOOR1_CEIL=2.70`, `SLAB_THICKNESS=0.20`, `FLOOR2_Y=2.90`, `FLOOR2_CEIL=5.60`, `DOOR_HEIGHT=2.00`, `EYE_HEIGHT=1.65`).
- **3 Switchable House Presets** (independent `localStorage` auto-save per preset + data-level `Mirror / Flip X`):
  1. **Aspen (137 ตร.ม.)** — Twin-house (35–40 ตร.ว., party wall on right), 2–3 Bed, 2 Bath, 2 Parking, horizontal white pergola, white slatted front fence/gate, attached carport beams/columns.
  2. **Maple (151 ตร.ม.)** — Twin-house (35–40 ตร.ว., party wall on right), 3 Bed, 3 Bath, 2 Parking, direct Carport-to-House door, Master Ensuite + Walk-in, WC 3 Shared.
  3. **Supalai 138 (58.2 ตร.ว.)** — Detached 2-story house (Supalai Park Ville 2 Bangna-Thepharak, T-156609), 58.2 ตร.ว. (`14.55×16.00m`, presets `50 / 58.2 / 65 ตร.ว.`), 4 open sides (no party wall), 4 Bed (with F1 Bedroom 4), 3 Bath, 3 Parking, freestanding 4-post black steel carport canopy over dark-grey/beige striped tiles, right lawn (`4.9m`) with stepping stones, dark-brown open steel front fence + green hedges, straight wooden stairs with under-stair storage, F2 full-width Master + Front-Right Balcony, galley kitchen built-in counters, 3 included ACs, 2 sliding white-wood wardrobes, 6ft wood bed, dining console & 3 pendant lights.
- **Daylight Studio & Clean Startup**: Bright daylight sky (`#d7e6f5`), Ambient/Hemisphere/Sun/Fill lighting, asphalt road + sidewalk, full-plot camera framing; MEP layers and Room Labels default OFF on startup (Room Labels filter by active floor).
- **Full Feature Set**: 6 View Modes (`Full / No Roof / Floor 1 / Floor 2 / X-Ray / Walk 1.65m`), Edit W/D/H + `TransformControls` + Grid/Floor Snap + Joint-to-Object + Extensions/Furniture catalogs, full MEP Layer (Outlets, Wi-Fi AAC/Precast 3D rings, AC/Fan Airflow cones, 3D `TubeGeometry` Pipe routing + meter summary), JSON Export/Import, and 1:1 `.glb` Export (`GLTFExporter`).

## File Structure
- `index.html` — Three.js importmap, 3-model topbar switcher, 3-house comparison card, twin vs detached land chips, collapsible dark/slate sidebar.
- `style.css` — Corporate dark/slate panels, daylight viewport, 3-house comparison cards, compact room labels.
- `js/house-presets.js` — `ARCH`, `PRESET_META` (`aspen`, `maple`, `supalai`), full data presets, catalogs, `mirrorHouseStateX()`.
- `js/scene-builder.js` — Twin-house & detached land/fences, striped carport tile, freestanding 4-post black steel carport, straight & U-stairs, F2 balcony, horizontal white pergola, watertight hip roof, composite furniture, X-Ray & cutaways.
- `js/editor-controls.js` — Selection, `TransformControls`, inspector, Snap/Joint, add/duplicate/delete.
- `js/mep-layer.js` — Default-hidden MEP sub-layers + length calculation.
- `js/storage-export.js` — Independent `localStorage` per preset (`aspen`/`maple`/`supalai`), `.json` I/O, 1:1 `.glb` export.
- `js/main.js` — Daylight studio renderer, adaptive camera presets, detached/twin land UI, Walk-through `1.65m`, floor-filtered labels.

## Locked Constraints
- Keep `1 unit = 1.0 meter` and bottom-center `pos.y` across all entities.
- Keep `Mirror (Flip X)` at the data layer (`mirrorHouseStateX`) to guarantee valid `.glb` winding and exact `TransformControls`/Joint math.
- Zero build tools, zero paid APIs, zero backend.
