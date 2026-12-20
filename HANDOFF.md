# HANDOFF — House Planner 3D (V1)

## Current Specification
- **Architecture**: 100% Static Web App (Vanilla HTML/CSS/JS + Three.js `0.168.0` ES Modules via `importmap`, zero bundler/npm/backend, ready for Cloudflare Pages with empty build command).
- **Strict 1:1 Scale**: `1 Three.js Unit = 1.00 Meter` (`FLOOR1_Y=0.00`, `FLOOR1_CEIL=2.70`, `SLAB_THICKNESS=0.20`, `FLOOR2_Y=2.90`, `FLOOR2_CEIL=5.60`, `DOOR_HEIGHT=2.00`, `EYE_HEIGHT=1.65`).
- **House Presets** (independent `localStorage` auto-save per model + data-level `Mirror / Flip X` + adjustable 35–40 sq.wah land & setbacks with twin-house party wall indicator):
  - **Aspen (137 ตร.ม.)**: 2–3 Bed, 2 Bath, 2 Parking, open Living/Mid-Hall/Dining, closed Kitchen, Wash, U-stairs + Storage 1/2, Master + Walk-in (no ensuite), Bed 2, Multipurpose/Bed 3.
  - **Maple (151 ตร.ม.)**: 3 Bed, 3 Bath, 2 Parking, direct Carport-to-House entry door, Master + Bay Window seat + Walk-in + WC 2 Ensuite, WC 3 Shared, Bed 2, Bed 3.
- **Interactive Features**:
  - View modes: Full, No Roof, Floor 1, Floor 2, X-Ray, Walk-through (`1.65m` / `4.55m` with WASD + mouse/touch look + mobile D-pad), toggleable Room Labels & 1.65m Avatar.
  - Edit & Extensions: Click selection + `TransformControls`, live W/D/H/X/Y/Z/RotY/Color/Collider inspector, Grid Snap (`0.05m`/`0.10m`), Floor Snap, Joint-to-Object (`left/right/back/front/top`, outside/inside modes), Extension & Furniture catalogs, Duplicate/Delete.
  - MEP Layer (toggleable sub-layers): Power Outlets with height, Wi-Fi 3D rings (`AAC` vs `Precast` attenuation), AC/Fan Airflow Cones, point-to-point 3D `TubeGeometry` Pipe/Cable routing with live meter length totals.
  - Persistence & Export: Per-preset `localStorage` auto-save, Reset Default, `.json` Export/Import, and `.glb` Binary Export (`GLTFExporter`) preserving `1:1` meter scale and `userData.collider`.

## File Structure
- `index.html` — Layout, Three.js importmap, collapsible dark/slate sidebar, top bar, walk-through overlay.
- `style.css` — Corporate dark/slate theme, responsive desktop/mobile layout.
- `js/house-presets.js` — `ARCH` constants, Aspen 137 & Maple 151 data schemas, catalogs, `mirrorHouseStateX()`.
- `js/scene-builder.js` — Procedural textures, walls with multi-openings, bay windows, white louvers, U-stairs, hip roof, land/party wall, composite furniture, X-Ray & cutaways.
- `js/editor-controls.js` — Raycast picker, `BoxHelper`, `TransformControls`, numeric inspector, Snap/Joint engine, add/duplicate/delete.
- `js/mep-layer.js` — Outlets, Wi-Fi 3D coverage domes/rings, AC/Fan airflow cones, 3D pipe routing & length summary.
- `js/storage-export.js` — `localStorage` persistence, `.json` I/O, `GLTFExporter` `.glb` export.
- `js/main.js` — App bootstrap, renderer, lighting, `OrbitControls`, Walk-through loop, 2D room label projection, UI bindings.

## Locked Constraints
- Keep `1 unit = 1.0 meter` and bottom-center `pos.y` convention across all entities so Snap, Joint, Mirror, and `.glb` export remain exact.
- Keep Mirror (`Flip X`) at the data layer (`mirrorHouseStateX`), never negative `scale.x` on scene groups, to preserve valid `.glb` winding and `TransformControls` axes.
- Zero build tools, zero paid APIs, zero backend dependencies.
