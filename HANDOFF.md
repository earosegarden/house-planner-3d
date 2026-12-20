# HANDOFF — House Planner 3D (V1.1 Visual Polish)

## Current Specification
- **Architecture**: 100% Static Web App (Vanilla HTML/CSS/JS + Three.js `0.168.0` ES Modules via `importmap`, zero bundler/npm/backend, Cloudflare Pages ready).
- **Strict 1:1 Scale**: `1 Three.js Unit = 1.00 Meter` (`FLOOR1_Y=0.00`, `FLOOR1_CEIL=2.70`, `SLAB_THICKNESS=0.20`, `FLOOR2_Y=2.90`, `FLOOR2_CEIL=5.60`, `DOOR_HEIGHT=2.00`, `EYE_HEIGHT=1.65`).
- **Daylight Studio & Clean Startup**:
  - Bright daylight sky background (`#d7e6f5`) + `AmbientLight` + `HemisphereLight` + Sun/Fill `DirectionalLight` + daylight exterior surround, lawn, sidewalk, and asphalt street.
  - Default `iso` camera framed to show full hip roof peak and full 35–40 sq.wah perimeter bounds.
  - All 4 MEP sub-layers and Room Labels start OFF by default for a clean initial view; MEP layers toggle ON in the MEP tab (or auto-enable when placing items), and Room Labels filter strictly by active floor (`floor1` / `floor2`) with compact styling.
- **Exterior Facade, Roof & Fence (Aspen 137 & Maple 151)**:
  - Horizontal cantilevered White Pergola positioned at the Floor 1 / Floor 2 junction atop Veranda posts (above Living sliding door, below Master Bay Window).
  - Watertight Dark Grey Hip Roof (`0.68m` eaves overhang, white under-soffit, dark fascia, ridge & 4 diagonal hip caps) + Carport/WC1 canopy with full-width front beam, transverse tie beams, and columns tied into the twin-house party wall.
  - Front White Slatted Fence + White Slatted Sliding Gate on carport driveway entrance; solid side, rear, and twin-house party walls with coping caps.
- **Full Preserved Features**: Switchable Aspen 137 / Maple 151, data-level `Mirror / Flip X`, adjustable 35–40 sq.wah land & setbacks, 6 View Modes (Full / No Roof / Floor 1 / Floor 2 / X-Ray / Walk `1.65m`), Edit W/D/H + TransformControls + Snap/Joint + Extensions/Furniture catalog, full MEP Layer (Outlets, Wi-Fi AAC/Precast, AC/Fan Airflow, 3D Pipe routing + meter summary), per-preset `localStorage` auto-save, JSON Export/Import, and 1:1 `.glb` Export (`GLTFExporter`).

## File Structure
- `index.html` — Layout, Three.js importmap, collapsible dark/slate sidebar, default-unchecked MEP toggles & label button.
- `style.css` — Corporate dark/slate UI panels, daylight viewport gradient, compact room labels.
- `js/house-presets.js` — `ARCH` constants, Aspen 137 & Maple 151 schemas & roof/carport metadata, catalogs, `mirrorHouseStateX()`.
- `js/scene-builder.js` — Daylight materials, asphalt road, white slatted front fence/gate, horizontal white pergola, watertight hip roof, party-wall-tied carport beams/columns, U-stairs, composite furniture, X-Ray & cutaways.
- `js/editor-controls.js` — Raycast picker, `BoxHelper`, `TransformControls`, numeric inspector, Snap/Joint, add/duplicate/delete.
- `js/mep-layer.js` — Default-hidden MEP layers (Outlets, Wi-Fi 3D rings, AC/Fan airflow cones, 3D TubeGeometry pipes + meter totals).
- `js/storage-export.js` — Per-preset `localStorage` persistence, `.json` I/O, `GLTFExporter` `.glb` export.
- `js/main.js` — Daylight studio renderer/lights, centered full-plot camera presets, Walk-through `1.65m`, floor-filtered room labels.

## Locked Constraints
- Keep `1 unit = 1.0 meter` and bottom-center `pos.y` across all entities.
- Keep `Mirror (Flip X)` at the data layer (`mirrorHouseStateX`) for valid `.glb` winding and accurate `TransformControls`/Joint math.
- Zero build tools, zero paid APIs, zero backend.
