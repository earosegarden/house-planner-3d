import * as THREE from 'three';
import { ARCH, round2 } from './house-presets.js';

export const PIPE_TYPES = {
  water_in:  { label: 'ท่อน้ำดี',        color: '#38bdf8', hex: 0x38bdf8, radius: 0.025 },
  water_out: { label: 'ท่อน้ำทิ้ง',      color: '#a78bfa', hex: 0xa78bfa, radius: 0.042 },
  ac_drain:  { label: 'ท่อแอร์',         color: '#2dd4bf', hex: 0x2dd4bf, radius: 0.022 },
  electric:  { label: 'สายไฟ/ร้อยท่อ',   color: '#facc15', hex: 0xfacc15, radius: 0.018 }
};

export const WIFI_RADII = {
  aac:     { strong: 5.5, medium: 9.5, weak: 13.5, label: 'อิฐมวลเบา (AAC)' },
  precast: { strong: 3.5, medium: 6.2, weak:  9.0, label: 'พรีคาสท์ (Precast)' }
};

export class MepLayerManager {
  constructor({ scene, getState, onStateMutated, onStatus }) {
    this.scene = scene;
    this.getState = getState;
    this.onStateMutated = onStateMutated;
    this.onStatus = onStatus;

    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'MEPLayer';
    this.scene.add(this.rootGroup);

    this.outletsGroup = new THREE.Group();
    this.outletsGroup.name = 'MEP_Outlets';
    this.outletsGroup.visible = false;
    this.wifiGroup = new THREE.Group();
    this.wifiGroup.name = 'MEP_WiFi';
    this.wifiGroup.visible = false;
    this.airflowGroup = new THREE.Group();
    this.airflowGroup.name = 'MEP_Airflow';
    this.airflowGroup.visible = false;
    this.pipesGroup = new THREE.Group();
    this.pipesGroup.name = 'MEP_Pipes';
    this.pipesGroup.visible = false;
    this.previewGroup = new THREE.Group();
    this.previewGroup.name = 'MEP_PipePreview';

    this.rootGroup.add(
      this.outletsGroup,
      this.wifiGroup,
      this.airflowGroup,
      this.pipesGroup,
      this.previewGroup
    );

    this.entityMap = new Map();
    this.activeTool = null; // null | 'outlet' | 'wifi' | 'ac' | 'fan' | 'pipe'
    this.draftPipePoints = [];

    this._bindUI();
    this.resetOverlayVisibility();
  }

  /**
   * Strictly force all MEP overlays OFF and uncheck all layer switches in the UI.
   * Called on initial load, preset switch, reset, and JSON import.
   */
  resetOverlayVisibility() {
    this.outletsGroup.visible = false;
    this.wifiGroup.visible = false;
    this.airflowGroup.visible = false;
    this.pipesGroup.visible = false;

    for (const id of ['mep-vis-all', 'mep-vis-outlets', 'mep-vis-wifi', 'mep-vis-airflow', 'mep-vis-pipes']) {
      const cb = document.getElementById(id);
      if (cb) {
        cb.checked = false;
        cb.indeterminate = false;
      }
    }
  }

  _syncMasterCheckbox() {
    const master = document.getElementById('mep-vis-all');
    if (!master) return;
    const states = [
      this.outletsGroup.visible,
      this.wifiGroup.visible,
      this.airflowGroup.visible,
      this.pipesGroup.visible
    ];
    const onCount = states.filter(Boolean).length;
    master.checked = onCount === states.length;
    master.indeterminate = onCount > 0 && onCount < states.length;
  }

  ensureLayerVisible(kind) {
    const map = {
      outlet: { group: this.outletsGroup, cbId: 'mep-vis-outlets' },
      wifi:   { group: this.wifiGroup,    cbId: 'mep-vis-wifi' },
      ac:     { group: this.airflowGroup, cbId: 'mep-vis-airflow' },
      fan:    { group: this.airflowGroup, cbId: 'mep-vis-airflow' },
      pipe:   { group: this.pipesGroup,   cbId: 'mep-vis-pipes' }
    };
    const entry = map[kind];
    if (!entry) return;
    entry.group.visible = true;
    const cb = document.getElementById(entry.cbId);
    if (cb) cb.checked = true;
    this._syncMasterCheckbox();
  }

  _clearGroup(g) {
    while (g.children.length > 0) g.remove(g.children[0]);
  }

  rebuild(state) {
    this.entityMap.clear();
    this._clearGroup(this.outletsGroup);
    this._clearGroup(this.wifiGroup);
    this._clearGroup(this.airflowGroup);
    this._clearGroup(this.pipesGroup);

    const mep = state.mep;
    if (!mep) return;

    const wallSel = document.getElementById('mep-wall-type');
    if (wallSel && wallSel.value !== (mep.wallType || 'aac')) {
      wallSel.value = mep.wallType || 'aac';
    }

    for (const o of mep.outlets) this._buildOutlet(o);
    for (const w of mep.wifis) this._buildWifi(w, mep.wallType || 'aac');
    for (const a of mep.airflows) this._buildAirflow(a);
    for (const p of mep.pipes) this._buildPipe(p);

    this._renderPipeSummaryUI(mep.pipes);
  }

  _buildOutlet(item) {
    const group = new THREE.Group();
    group.name = item.id;
    group.position.set(item.pos.x, item.pos.y, item.pos.z);
    group.rotation.y = THREE.MathUtils.degToRad(item.rotY || 0);
    group.userData = { selectable: true, entityId: item.id, entityType: 'mep_outlet', collider: false, floor: item.floor };

    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.14, 0.08),
      new THREE.MeshStandardMaterial({ color: item.color || '#f59e0b', emissive: 0x78350f, emissiveIntensity: 0.35, roughness: 0.35 })
    );
    const pin1 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.09, 8), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
    pin1.rotation.x = Math.PI / 2;
    pin1.position.set(-0.035, 0, 0.01);
    const pin2 = pin1.clone();
    pin2.position.set(0.035, 0, 0.01);

    // Thin vertical height drop indicator down to its floor
    const floorY = item.floor === 2 ? ARCH.FLOOR2_Y : ARCH.FLOOR1_Y;
    const dropH = Math.max(0.05, item.pos.y - floorY);
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.008, 0.008, dropH, 6),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.55 })
    );
    stem.position.set(0, -dropH / 2, 0);

    group.add(box, pin1, pin2, stem);
    this.outletsGroup.add(group);
    this.entityMap.set(item.id, group);
  }

  _buildWifi(item, wallType) {
    const group = new THREE.Group();
    group.name = item.id;
    group.position.set(item.pos.x, item.pos.y, item.pos.z);
    group.rotation.y = THREE.MathUtils.degToRad(item.rotY || 0);
    group.userData = { selectable: true, entityId: item.id, entityType: 'mep_wifi', collider: false, floor: item.floor };

    // Router hardware mesh
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.07, 0.18),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.3 })
    );
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.025, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0x22c55e })
    );
    led.position.set(0, 0.04, 0.07);
    const antGeo = new THREE.CylinderGeometry(0.008, 0.01, 0.22, 8);
    const antMat = new THREE.MeshStandardMaterial({ color: 0x334155 });
    const ant1 = new THREE.Mesh(antGeo, antMat);
    ant1.position.set(-0.09, 0.12, -0.05);
    const ant2 = new THREE.Mesh(antGeo, antMat);
    ant2.position.set(0.09, 0.12, -0.05);
    group.add(body, led, ant1, ant2);

    // 3 Concentric 3D Signal Rings & Translucent Domes
    const radii = WIFI_RADII[wallType] || WIFI_RADII.aac;
    const tiers = [
      { r: radii.strong, color: 0x22c55e, opacity: 0.14 },
      { r: radii.medium, color: 0xeab308, opacity: 0.09 },
      { r: radii.weak,   color: 0xef4444, opacity: 0.05 }
    ];

    for (const t of tiers) {
      // Flat floor coverage ring (always crisp to read in Top/F1/F2 views)
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(Math.max(0.1, t.r - 0.08), t.r, 48),
        new THREE.MeshBasicMaterial({ color: t.color, side: THREE.DoubleSide, transparent: true, opacity: 0.65, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -0.15;
      ring.raycast = () => {}; // non-blocking for clicks
      group.add(ring);

      // Subtle translucent 3D coverage dome
      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(t.r, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
        new THREE.MeshBasicMaterial({ color: t.color, transparent: true, opacity: t.opacity, side: THREE.DoubleSide, depthWrite: false })
      );
      dome.position.y = -0.25;
      dome.raycast = () => {}; // allow clicking furniture inside Wi-Fi dome!
      group.add(dome);
    }

    this.wifiGroup.add(group);
    this.entityMap.set(item.id, group);
  }

  _buildAirflow(item) {
    const group = new THREE.Group();
    group.name = item.id;
    group.position.set(item.pos.x, item.pos.y, item.pos.z);
    group.rotation.y = THREE.MathUtils.degToRad(item.rotY || 0);
    group.userData = { selectable: true, entityId: item.id, entityType: item.type, collider: false, floor: item.floor };

    const isFan = item.type === 'mep_fan';
    const range = item.range || (isFan ? 3.2 : 4.5);
    const pitchRad = THREE.MathUtils.degToRad(item.pitch !== undefined ? item.pitch : (isFan ? 0 : 20));

    if (isFan) {
      const dark = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5 });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.22, 0.05, 16), dark);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.95, 8), dark);
      pole.position.y = 0.48;
      const head = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 0.10, 18),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 })
      );
      head.rotation.x = Math.PI / 2;
      head.position.y = 1.02;
      group.add(base, pole, head);
    } else {
      const acBox = new THREE.Mesh(
        new THREE.BoxGeometry(item.size.w || 0.95, item.size.h || 0.30, item.size.d || 0.24),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
      );
      const vent = new THREE.Mesh(
        new THREE.BoxGeometry((item.size.w || 0.95) * 0.86, 0.05, 0.04),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      vent.position.set(0, -0.09, 0.12);
      group.add(acBox, vent);
    }

    // Translucent Airflow Cone (originates at outlet, points along +Z and tilts downward by pitchRad)
    const pivot = new THREE.Group();
    pivot.position.set(0, isFan ? 1.02 : -0.08, 0.14);
    pivot.rotation.x = pitchRad;

    const coneRadius = range * (isFan ? 0.26 : 0.32);
    const coneGeo = new THREE.ConeGeometry(coneRadius, range, 20, 1, true);
    // Shift cone so tip is at (0,0,0) and base extends toward +Z
    coneGeo.translate(0, -range / 2, 0);
    coneGeo.rotateX(-Math.PI / 2);

    const coneMesh = new THREE.Mesh(
      coneGeo,
      new THREE.MeshBasicMaterial({
        color: isFan ? 0x2dd4bf : 0x38bdf8,
        transparent: true,
        opacity: 0.20,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    coneMesh.raycast = () => {};
    pivot.add(coneMesh);

    // Subtle concentric airflow rings along cone for readability
    for (const frac of [0.35, 0.68, 1.0]) {
      const r = coneRadius * frac;
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(Math.max(0.02, r - 0.025), r, 24),
        new THREE.MeshBasicMaterial({ color: isFan ? 0x2dd4bf : 0x38bdf8, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
      );
      ring.position.z = range * frac;
      ring.raycast = () => {};
      pivot.add(ring);
    }

    group.add(pivot);
    this.airflowGroup.add(group);
    this.entityMap.set(item.id, group);
  }

  _buildPipe(pipe) {
    if (!pipe.points || pipe.points.length < 2) return;
    const spec = PIPE_TYPES[pipe.pipeKind] || PIPE_TYPES.water_in;
    const group = new THREE.Group();
    group.name = pipe.id;
    group.userData = { entityId: pipe.id, entityType: 'mep_pipe', collider: false };

    const curvePath = new THREE.CurvePath();
    const pts = pipe.points.map(p => new THREE.Vector3(p.x, p.y, p.z));
    for (let i = 0; i < pts.length - 1; i++) {
      if (pts[i].distanceTo(pts[i + 1]) > 0.005) {
        curvePath.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
      }
    }
    if (curvePath.curves.length === 0) return;

    const tubularSegs = Math.max(8, curvePath.curves.length * 10);
    const tubeGeo = new THREE.TubeGeometry(curvePath, tubularSegs, spec.radius, 10, false);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: spec.hex,
      emissive: spec.hex,
      emissiveIntensity: 0.18,
      roughness: 0.35
    });
    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    group.add(tubeMesh);

    // Elbow joints at vertices
    const jointGeo = new THREE.SphereGeometry(spec.radius * 1.35, 10, 10);
    for (const pt of pts) {
      const joint = new THREE.Mesh(jointGeo, tubeMat);
      joint.position.copy(pt);
      group.add(joint);
    }

    this.pipesGroup.add(group);
  }

  /**
   * Calculate length of a pipe run in meters
   */
  computePipeLength(pipe) {
    if (!pipe.points || pipe.points.length < 2) return 0;
    let total = 0;
    for (let i = 0; i < pipe.points.length - 1; i++) {
      const a = pipe.points[i];
      const b = pipe.points[i + 1];
      total += Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
    }
    return total;
  }

  _renderPipeSummaryUI(pipes) {
    const sumEl = document.getElementById('pipe-summary-table');
    const listEl = document.getElementById('pipe-list');
    if (!sumEl || !listEl) return;

    const totals = { water_in: 0, water_out: 0, ac_drain: 0, electric: 0 };
    let grand = 0;
    for (const p of pipes) {
      const len = this.computePipeLength(p);
      if (totals[p.pipeKind] !== undefined) totals[p.pipeKind] += len;
      grand += len;
    }

    sumEl.innerHTML = Object.entries(PIPE_TYPES).map(([k, spec]) => `
      <div class="pipe-sum-row">
        <span><i class="dot" style="background:${spec.color};margin-right:6px;"></i>${spec.label}</span>
        <strong>${totals[k].toFixed(2)} m</strong>
      </div>
    `).join('') + `
      <div class="pipe-sum-row pipe-sum-total">
        <span>ความยาวท่อ/สายรวมทั้งหมด</span>
        <span>${grand.toFixed(2)} m</span>
      </div>
    `;

    listEl.innerHTML = '';
    for (const p of pipes) {
      const spec = PIPE_TYPES[p.pipeKind] || PIPE_TYPES.water_in;
      const len = this.computePipeLength(p);
      const row = document.createElement('div');
      row.className = 'pipe-item';
      row.innerHTML = `
        <span><i class="dot" style="background:${spec.color};margin-right:5px;"></i>${p.name} (${len.toFixed(2)} m)</span>
        <button class="mini-btn" data-del-pipe="${p.id}">ลบ</button>
      `;
      row.querySelector('[data-del-pipe]')?.addEventListener('click', () => {
        const state = this.getState();
        const idx = state.mep.pipes.findIndex(x => x.id === p.id);
        if (idx >= 0) {
          state.mep.pipes.splice(idx, 1);
          this.onStateMutated(true);
        }
      });
      listEl.appendChild(row);
    }
  }

  /**
   * Activate interactive placement tool
   */
  setActiveTool(tool) {
    this.activeTool = tool;
    this.draftPipePoints = [];
    this._updatePipePreview();
    if (tool) this.ensureLayerVisible(tool);

    const banner = document.getElementById('mode-banner');
    const text = document.getElementById('mode-banner-text');
    const finishBtn = document.getElementById('btn-finish-pipe');
    const undoBtn = document.getElementById('btn-undo-pipe');

    if (finishBtn) finishBtn.disabled = tool !== 'pipe';
    if (undoBtn) undoBtn.disabled = tool !== 'pipe';

    const msgs = {
      outlet: 'โหมดวางปลั๊กไฟ: คลิกบนตำแหน่งที่ต้องการวางปลั๊กไฟในฉาก 3D',
      wifi:   'โหมดวาง Wi-Fi Router: คลิกตำแหน่งวาง Router เพื่อดูวงสัญญาณ 3D',
      ac:     'โหมดวางแอร์ติดผนัง: คลิกตำแหน่งติดตั้งแอร์เพื่อดูกรวยทิศทางลม',
      fan:    'โหมดวางพัดลมตั้งพื้น: คลิกตำแหน่งวางพัดลมเพื่อดูกรวยทิศทางลม',
      pipe:   'โหมดเดินท่อ/สาย 3D: คลิกวางจุดต่อเนื่อง (จุดที่ 1, 2, 3...) แล้วกด "จบเส้นท่อ"'
    };

    if (tool && banner && text) {
      text.textContent = msgs[tool] || '';
      banner.classList.remove('hidden');
    } else if (banner) {
      banner.classList.add('hidden');
    }
  }

  cancelTool() {
    this.setActiveTool(null);
  }

  /**
   * Handle click in 3D viewport when an MEP placement tool is active
   */
  handleSceneClick(ndc, camera) {
    if (!this.activeTool) return false;
    const state = this.getState();
    const floor = parseInt(document.getElementById('mep-floor')?.value || '1', 10);
    const floorY = floor === 2 ? ARCH.FLOOR2_Y : ARCH.FLOOR1_Y;

    // Intersect horizontal placement plane at active floor elevation
    const planeY = this.activeTool === 'pipe'
      ? parseFloat(document.getElementById('mep-pipe-elev')?.value || '0.25')
      : floorY;
    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -planeY);
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(ndc, camera);
    const hitPoint = new THREE.Vector3();
    if (!raycaster.ray.intersectPlane(plane, hitPoint)) return true;

    const px = round2(hitPoint.x);
    const pz = round2(hitPoint.z);

    if (this.activeTool === 'outlet') {
      const hFromFloor = Math.max(0.05, parseFloat(document.getElementById('mep-outlet-height')?.value || '0.30'));
      const item = {
        id: `outlet_${Date.now().toString(36)}`,
        name: `ปลั๊กไฟ ชั้น ${floor} (${hFromFloor.toFixed(2)}m)`,
        type: 'mep_outlet',
        floor,
        pos: { x: px, y: round2(floorY + hFromFloor), z: pz },
        size: { w: 0.16, h: 0.14, d: 0.08 },
        rotY: 0,
        color: '#f59e0b',
        collider: false,
        heightFromFloor: round2(hFromFloor)
      };
      state.mep.outlets.push(item);
      this.onStateMutated(true);
      this.onStatus(`วาง ${item.name} ที่ (${px}, ${pz}) แล้ว — คลิกวางต่อหรือกด Esc`);
      return true;
    }

    if (this.activeTool === 'wifi') {
      const item = {
        id: `wifi_${Date.now().toString(36)}`,
        name: `Router Wi-Fi #${state.mep.wifis.length + 1}`,
        type: 'mep_wifi',
        floor,
        pos: { x: px, y: round2(floorY + 1.15), z: pz },
        size: { w: 0.26, h: 0.20, d: 0.18 },
        rotY: 0,
        color: '#22c55e',
        collider: false
      };
      state.mep.wifis.push(item);
      this.cancelTool();
      this.onStateMutated(true);
      this.onStatus(`วาง ${item.name} เรียบร้อย`);
      return true;
    }

    if (this.activeTool === 'ac' || this.activeTool === 'fan') {
      const isFan = this.activeTool === 'fan';
      const range = parseFloat(document.getElementById('mep-air-range')?.value || '4.5');
      const pitch = parseFloat(document.getElementById('mep-air-pitch')?.value || (isFan ? '0' : '20'));
      const item = {
        id: `${this.activeTool}_${Date.now().toString(36)}`,
        name: isFan ? `พัดลม ชั้น ${floor}` : `แอร์ติดผนัง ชั้น ${floor}`,
        type: isFan ? 'mep_fan' : 'mep_ac',
        floor,
        pos: { x: px, y: round2(isFan ? floorY : floorY + 2.35), z: pz },
        size: isFan ? { w: 0.45, h: 1.25, d: 0.45 } : { w: 0.95, h: 0.30, d: 0.24 },
        rotY: 0,
        color: isFan ? '#2dd4bf' : '#38bdf8',
        collider: false,
        range: round2(range),
        pitch
      };
      state.mep.airflows.push(item);
      this.cancelTool();
      this.onStateMutated(true);
      this.onStatus(`วาง ${item.name} แล้ว สามารถคลิกเลือกเพื่อหมุนทิศทางและปรับระยะเป่าลมได้`);
      return true;
    }

    if (this.activeTool === 'pipe') {
      this.draftPipePoints.push({ x: px, y: round2(planeY), z: pz });
      this._updatePipePreview();
      const len = this.computePipeLength({ points: this.draftPipePoints });
      this.onStatus(`เดินท่อจุดที่ ${this.draftPipePoints.length} (ความยาวสะสม ${len.toFixed(2)} m) — คลิกจุดต่อไป หรือกด "จบเส้นท่อ"`);
      return true;
    }

    return false;
  }

  _updatePipePreview() {
    this._clearGroup(this.previewGroup);
    if (this.draftPipePoints.length === 0) return;
    const kind = document.getElementById('mep-pipe-kind')?.value || 'water_in';
    const spec = PIPE_TYPES[kind] || PIPE_TYPES.water_in;
    const mat = new THREE.MeshBasicMaterial({ color: spec.hex });

    for (const p of this.draftPipePoints) {
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), mat);
      dot.position.set(p.x, p.y, p.z);
      this.previewGroup.add(dot);
    }
    if (this.draftPipePoints.length >= 2) {
      const geo = new THREE.BufferGeometry().setFromPoints(
        this.draftPipePoints.map(p => new THREE.Vector3(p.x, p.y, p.z))
      );
      const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: spec.hex }));
      this.previewGroup.add(line);
    }
  }

  finishDraftPipe() {
    if (this.draftPipePoints.length < 2) {
      this.onStatus('ต้องคลิกอย่างน้อย 2 จุดเพื่อสร้างเส้นท่อ');
      return;
    }
    const state = this.getState();
    const kind = document.getElementById('mep-pipe-kind')?.value || 'water_in';
    const spec = PIPE_TYPES[kind] || PIPE_TYPES.water_in;
    const floor = parseInt(document.getElementById('mep-floor')?.value || '1', 10);
    const pts = this.draftPipePoints.map(p => ({ ...p }));

    const pipe = {
      id: `pipe_${Date.now().toString(36)}`,
      name: `${spec.label} #${state.mep.pipes.length + 1}`,
      type: 'mep_pipe',
      pipeKind: kind,
      floor,
      pos: { ...pts[0] },
      size: { w: 0.1, h: 0.1, d: 0.1 },
      rotY: 0,
      color: spec.color,
      collider: false,
      points: pts
    };
    state.mep.pipes.push(pipe);
    const len = this.computePipeLength(pipe);
    this.cancelTool();
    this.onStateMutated(true);
    this.onStatus(`บันทึก "${pipe.name}" ความยาว ${len.toFixed(2)} m เรียบร้อย`);
  }

  getSelectableRoots() {
    return Array.from(this.entityMap.values()).filter(o => o.visible && o.parent && o.parent.visible);
  }

  _bindUI() {
    // Master MEP overlay toggle (strictly OFF by default until user enables)
    document.getElementById('mep-vis-all')?.addEventListener('change', (ev) => {
      const next = !!ev.target.checked;
      this.outletsGroup.visible = next;
      this.wifiGroup.visible = next;
      this.airflowGroup.visible = next;
      this.pipesGroup.visible = next;
      for (const id of ['mep-vis-outlets', 'mep-vis-wifi', 'mep-vis-airflow', 'mep-vis-pipes']) {
        const cb = document.getElementById(id);
        if (cb) cb.checked = next;
      }
      ev.target.indeterminate = false;
    });

    // Individual layer visibility toggles
    document.getElementById('mep-vis-outlets')?.addEventListener('change', (ev) => {
      this.outletsGroup.visible = ev.target.checked;
      this._syncMasterCheckbox();
    });
    document.getElementById('mep-vis-wifi')?.addEventListener('change', (ev) => {
      this.wifiGroup.visible = ev.target.checked;
      this._syncMasterCheckbox();
    });
    document.getElementById('mep-vis-airflow')?.addEventListener('change', (ev) => {
      this.airflowGroup.visible = ev.target.checked;
      this._syncMasterCheckbox();
    });
    document.getElementById('mep-vis-pipes')?.addEventListener('change', (ev) => {
      this.pipesGroup.visible = ev.target.checked;
      this._syncMasterCheckbox();
    });

    // Wall attenuation selector for Wi-Fi
    document.getElementById('mep-wall-type')?.addEventListener('change', (ev) => {
      const state = this.getState();
      state.mep.wallType = ev.target.value;
      this.onStateMutated(true);
      const info = WIFI_RADII[ev.target.value];
      this.onStatus(`ปรับชนิดผนังเป็น ${info.label} (แรง ${info.strong}m / กลาง ${info.medium}m / อ่อน ${info.weak}m)`);
    });

    // Placement buttons
    document.getElementById('btn-place-outlet')?.addEventListener('click', () => this.setActiveTool('outlet'));
    document.getElementById('btn-place-wifi')?.addEventListener('click', () => this.setActiveTool('wifi'));
    document.getElementById('btn-place-ac')?.addEventListener('click', () => this.setActiveTool('ac'));
    document.getElementById('btn-place-fan')?.addEventListener('click', () => this.setActiveTool('fan'));
    document.getElementById('btn-start-pipe')?.addEventListener('click', () => this.setActiveTool('pipe'));

    document.getElementById('btn-finish-pipe')?.addEventListener('click', () => this.finishDraftPipe());
    document.getElementById('btn-undo-pipe')?.addEventListener('click', () => {
      if (this.draftPipePoints.length > 0) {
        this.draftPipePoints.pop();
        this._updatePipePreview();
      }
    });
    document.getElementById('btn-clear-pipes')?.addEventListener('click', () => {
      const state = this.getState();
      if (!state.mep.pipes.length) return;
      if (!confirm('ยืนยันล้างเส้นท่อและสายทั้งหมดในแบบบ้านนี้หรือไม่?')) return;
      state.mep.pipes = [];
      this.onStateMutated(true);
    });
  }
}
