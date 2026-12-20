import * as THREE from 'three';
import { TransformControls } from 'three/addons/controls/TransformControls.js';
import { ARCH, FURNITURE_CATALOG, EXTENSION_CATALOG, round2, normalizeDeg } from './house-presets.js';

/**
 * Computes axis-aligned horizontal half-extents (halfW, halfD) taking rotY into account
 */
function getRotatedHalfExtents(item) {
  const rad = THREE.MathUtils.degToRad(item.rotY || 0);
  const c = Math.abs(Math.cos(rad));
  const s = Math.abs(Math.sin(rad));
  const hw = (item.size.w * c + item.size.d * s) / 2;
  const hd = (item.size.w * s + item.size.d * c) / 2;
  return { hw, hd };
}

export class EditorController {
  constructor({ scene, camera, renderer, orbitControls, sceneBuilder, mepLayer, getState, onStateMutated, onStatus }) {
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.orbitControls = orbitControls;
    this.sceneBuilder = sceneBuilder;
    this.mepLayer = mepLayer;
    this.getState = getState;
    this.onStateMutated = onStateMutated;
    this.onStatus = onStatus;

    this.selectedId = null;
    this.selectedEntity = null;
    this.selectedObject3D = null;
    this.gizmoMode = 'translate'; // 'translate' | 'rotate' | 'none'
    this.gridSnap = 0.05;
    this.jointMode = 'outside';   // 'outside' | 'inside'
    this.pickJointMode = false;

    // Selection highlight wireframe
    this.selectionHelper = new THREE.BoxHelper(new THREE.Object3D(), 0x38bdf8);
    this.selectionHelper.visible = false;
    this.scene.add(this.selectionHelper);

    // TransformControls (compatible with Three r160..r169+)
    this.transformControls = new TransformControls(this.camera, this.renderer.domElement);
    this.transformControls.setTranslationSnap(this.gridSnap);
    this.transformControls.setRotationSnap(THREE.MathUtils.degToRad(15));
    this.transformControls.setSize(0.75);
    const helperObj = typeof this.transformControls.getHelper === 'function'
      ? this.transformControls.getHelper()
      : this.transformControls;
    this.scene.add(helperObj);

    this.transformControls.addEventListener('dragging-changed', (ev) => {
      this.orbitControls.enabled = !ev.value;
      if (!ev.value && this.selectedEntity) {
        this.onStateMutated(false); // persist after drag completes
      }
    });

    this.transformControls.addEventListener('objectChange', () => {
      if (!this.selectedEntity || !this.selectedObject3D) return;
      const obj = this.selectedObject3D;
      this.selectedEntity.pos.x = round2(obj.position.x);
      this.selectedEntity.pos.y = round2(obj.position.y);
      this.selectedEntity.pos.z = round2(obj.position.z);
      this.selectedEntity.rotY = normalizeDeg(THREE.MathUtils.radToDeg(obj.rotation.y));
      if (this.selectedEntity.type === 'mep_outlet') {
        const baseFloorY = this.selectedEntity.floor === 2 ? ARCH.FLOOR2_Y : ARCH.FLOOR1_Y;
        this.selectedEntity.heightFromFloor = round2(Math.max(0.05, this.selectedEntity.pos.y - baseFloorY));
      }
      this.selectionHelper.update();
      this._syncInspectorFromEntity();
    });

    this._bindInspectorUI();
  }

  /**
   * Look up entity data object by ID across rooms, extensions, furniture, and MEP items
   */
  findEntityById(id) {
    const state = this.getState();
    if (!state || !id) return null;
    for (const list of [
      state.rooms,
      state.extensions,
      state.furniture,
      state.mep.outlets,
      state.mep.wifis,
      state.mep.airflows
    ]) {
      const found = list.find(item => item.id === id);
      if (found) return found;
    }
    return null;
  }

  findObject3DById(id) {
    return this.sceneBuilder.entityMap.get(id) || this.mepLayer.entityMap.get(id) || null;
  }

  selectById(id) {
    if (!id) {
      this.deselect();
      return;
    }
    const entity = this.findEntityById(id);
    const obj3d = this.findObject3DById(id);
    if (!entity || !obj3d) {
      this.deselect();
      return;
    }

    // If waiting to pick a Joint target B
    if (this.pickJointMode && this.selectedId && id !== this.selectedId) {
      this.pickJointMode = false;
      this._setPickJointBanner(false);
      const sel = document.getElementById('joint-target-select');
      if (sel) sel.value = id;
      if (entity.type === 'room') {
        this.setJointMode('inside');
      } else {
        this.setJointMode('outside');
      }
      this.onStatus(`เลือกเป้าหมาย Joint: "${entity.name}" แล้ว กดปุ่มชิดขอบด้านซ้ายเพื่อจัดชิด`);
      return;
    }

    this.selectedId = id;
    this.selectedEntity = entity;
    this.selectedObject3D = obj3d;

    this.selectionHelper.setFromObject(obj3d);
    this.selectionHelper.visible = true;

    if (this.gizmoMode !== 'none') {
      this.transformControls.attach(obj3d);
      this.transformControls.setMode(this.gizmoMode);
      this._configureGizmoAxes();
    } else {
      this.transformControls.detach();
    }

    this._refreshJointTargetOptions();
    this._syncInspectorFromEntity();
    this.onStatus(`เลือก: ${entity.name} (${entity.size.w} × ${entity.size.d} × ${entity.size.h} m)`);
  }

  deselect() {
    this.selectedId = null;
    this.selectedEntity = null;
    this.selectedObject3D = null;
    this.pickJointMode = false;
    this._setPickJointBanner(false);
    this.selectionHelper.visible = false;
    this.transformControls.detach();
    this._syncInspectorFromEntity();
  }

  refreshSelectionAfterRebuild() {
    if (!this.selectedId) {
      this._refreshJointTargetOptions();
      return;
    }
    const entity = this.findEntityById(this.selectedId);
    const obj3d = this.findObject3DById(this.selectedId);
    if (entity && obj3d) {
      this.selectedEntity = entity;
      this.selectedObject3D = obj3d;
      this.selectionHelper.setFromObject(obj3d);
      this.selectionHelper.visible = true;
      if (this.gizmoMode !== 'none') {
        this.transformControls.attach(obj3d);
        this.transformControls.setMode(this.gizmoMode);
        this._configureGizmoAxes();
      }
      this._refreshJointTargetOptions();
      this._syncInspectorFromEntity();
    } else {
      this.deselect();
    }
  }

  _configureGizmoAxes() {
    if (this.gizmoMode === 'rotate') {
      this.transformControls.showX = false;
      this.transformControls.showY = true;
      this.transformControls.showZ = false;
    } else {
      this.transformControls.showX = true;
      this.transformControls.showY = true;
      this.transformControls.showZ = true;
    }
  }

  setGizmoMode(mode) {
    this.gizmoMode = mode;
    document.getElementById('btn-gizmo-translate')?.classList.toggle('active', mode === 'translate');
    document.getElementById('btn-gizmo-rotate')?.classList.toggle('active', mode === 'rotate');
    document.getElementById('btn-gizmo-none')?.classList.toggle('active', mode === 'none');

    if (mode === 'none') {
      this.transformControls.detach();
    } else if (this.selectedObject3D) {
      this.transformControls.attach(this.selectedObject3D);
      this.transformControls.setMode(mode);
      this._configureGizmoAxes();
    }
  }

  setGridSnap(step) {
    this.gridSnap = step;
    this.transformControls.setTranslationSnap(step > 0 ? step : null);
    document.querySelectorAll('#grid-snap-bar .seg-btn-sm').forEach(btn => {
      btn.classList.toggle('active', parseFloat(btn.dataset.grid) === step);
    });
  }

  setJointMode(mode) {
    this.jointMode = mode;
    document.querySelectorAll('#joint-mode-bar .seg-btn-sm').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.jmode === mode);
    });
  }

  /**
   * Perform raycast selection from normalized pointer coords
   */
  handlePointerPick(ndc) {
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(ndc, this.camera);

    const roots = [
      ...this.mepLayer.getSelectableRoots(),
      ...this.sceneBuilder.getSelectableRoots()
    ];

    const hits = raycaster.intersectObjects(roots, true);
    if (hits.length === 0) {
      if (!this.pickJointMode) this.deselect();
      return false;
    }

    // Walk up hierarchy to find nearest selectable entity root (prefer furniture/mep/extension over room if overlapping)
    const candidates = [];
    for (const hit of hits) {
      let curr = hit.object;
      while (curr) {
        if (curr.userData && curr.userData.selectable && curr.userData.entityId) {
          if (!candidates.some(c => c.id === curr.userData.entityId)) {
            candidates.push({ id: curr.userData.entityId, type: curr.userData.entityType, dist: hit.distance });
          }
          break;
        }
        curr = curr.parent;
      }
    }

    if (candidates.length === 0) return false;
    // Prefer non-room item if hit within 0.4m of first hit (so furniture inside room is easy to select!)
    const first = candidates[0];
    const nonRoom = candidates.find(c => c.type !== 'room' && c.dist <= first.dist + 0.6);
    const chosen = (this.pickJointMode ? first : (nonRoom || first));
    this.selectById(chosen.id);
    return true;
  }

  /**
   * Snap selected object cleanly to its floor level
   */
  snapSelectedToFloor() {
    if (!this.selectedEntity) return;
    const e = this.selectedEntity;
    let baseY = e.floor === 2 ? ARCH.FLOOR2_Y : (e.floor === 0 ? ARCH.CARPORT_Y : ARCH.FLOOR1_Y);
    if (e.type === 'mep_outlet') {
      baseY += (e.heightFromFloor || 0.30);
    } else if (e.type === 'mep_ac') {
      baseY += 2.35;
    }
    e.pos.y = round2(baseY);
    if (this.gridSnap > 0) {
      e.pos.x = round2(Math.round(e.pos.x / this.gridSnap) * this.gridSnap);
      e.pos.z = round2(Math.round(e.pos.z / this.gridSnap) * this.gridSnap);
    }
    this.onStateMutated(true);
    this.onStatus(`วาง "${e.name}" ชิดพื้นระดับ ${e.pos.y.toFixed(2)} m แล้ว`);
  }

  /**
   * Joint Selected Object A flush against Target Object B / Room along given direction
   */
  jointSelectedToTarget(direction) {
    const a = this.selectedEntity;
    if (!a) return;
    const targetId = document.getElementById('joint-target-select')?.value;
    const b = this.findEntityById(targetId);
    if (!b || a.id === b.id) {
      this.onStatus('กรุณาเลือกวัตถุหรือห้องเป้าหมายสำหรับ Joint ก่อน');
      return;
    }

    const extA = getRotatedHalfExtents(a);
    const extB = getRotatedHalfExtents(b);
    const inside = this.jointMode === 'inside';
    const wallInset = (inside && b.type === 'room') ? 0.08 : 0.0;

    if (direction === 'left') {
      a.pos.x = round2(inside
        ? (b.pos.x - extB.hw + wallInset + extA.hw)
        : (b.pos.x - extB.hw - extA.hw));
    } else if (direction === 'right') {
      a.pos.x = round2(inside
        ? (b.pos.x + extB.hw - wallInset - extA.hw)
        : (b.pos.x + extB.hw + extA.hw));
    } else if (direction === 'back') {
      a.pos.z = round2(inside
        ? (b.pos.z - extB.hd + wallInset + extA.hd)
        : (b.pos.z - extB.hd - extA.hd));
    } else if (direction === 'front') {
      a.pos.z = round2(inside
        ? (b.pos.z + extB.hd - wallInset - extA.hd)
        : (b.pos.z + extB.hd + extA.hd));
    } else if (direction === 'top') {
      a.pos.x = round2(b.pos.x);
      a.pos.z = round2(b.pos.z);
      a.pos.y = round2(b.pos.y + b.size.h);
    }

    this.onStateMutated(true);
    this.onStatus(`Joint "${a.name}" ชิดขอบ ${direction.toUpperCase()} ของ "${b.name}" สนิทแล้ว`);
  }

  addExtension(kind) {
    const tpl = EXTENSION_CATALOG[kind];
    if (!tpl) return;
    const state = this.getState();
    const id = `ext_${Date.now().toString(36)}`;
    const isRoof = tpl.subtype === 'ext_roof';
    const pos = kind === 'kitchen_ext'
      ? { x: 0.2, y: ARCH.GROUND_Y, z: -5.4 }
      : kind === 'carport_roof'
        ? { x: state.mirrored ? -1.5 : 1.5, y: 2.75, z: 6.0 }
        : { x: -1.0, y: ARCH.FLOOR1_Y, z: 0.0 };

    const item = {
      id,
      name: tpl.name,
      type: 'extension',
      subtype: tpl.subtype,
      floor: isRoof ? 1 : 1,
      pos: { x: round2(pos.x), y: round2(pos.y), z: round2(pos.z) },
      size: { ...tpl.size },
      rotY: 0,
      color: tpl.color,
      collider: tpl.collider
    };
    state.extensions.push(item);
    this.onStateMutated(true);
    this.selectById(id);
    this.onStatus(`เพิ่ม "${item.name}" แล้ว ลากหรือใช้ Joint เพื่อจัดตำแหน่ง`);
  }

  addFurniture(kind) {
    const tpl = FURNITURE_CATALOG[kind];
    if (!tpl) return;
    const state = this.getState();
    const targetFloor = parseInt(document.getElementById('add-target-floor')?.value || '1', 10);
    const baseY = targetFloor === 2 ? ARCH.FLOOR2_Y : (targetFloor === 0 ? ARCH.CARPORT_Y : ARCH.FLOOR1_Y);
    const y = kind === 'ac_unit' ? baseY + 2.35 : baseY;
    const id = `furn_${Date.now().toString(36)}`;

    const item = {
      id,
      name: tpl.name,
      type: 'furniture',
      subtype: tpl.subtype,
      floor: targetFloor,
      pos: { x: targetFloor === 0 ? 1.5 : -1.5, y: round2(y), z: targetFloor === 0 ? 3.5 : 0.2 },
      size: { ...tpl.size },
      rotY: 0,
      color: tpl.color,
      collider: tpl.collider
    };

    state.furniture.push(item);
    this.onStateMutated(true);
    this.selectById(id);
    this.onStatus(`เพิ่ม "${item.name}" ที่ชั้น ${targetFloor === 0 ? 'นอกบ้าน' : targetFloor} แล้ว`);
  }

  duplicateSelected() {
    const e = this.selectedEntity;
    if (!e || e.type === 'room') {
      this.onStatus('สามารถทำซ้ำได้เฉพาะเฟอร์นิเจอร์ กล่องต่อเติม และอุปกรณ์ MEP');
      return;
    }
    const state = this.getState();
    const copy = JSON.parse(JSON.stringify(e));
    copy.id = `${e.type}_${Date.now().toString(36)}`;
    copy.name = `${e.name} (สำเนา)`;
    copy.pos.x = round2(copy.pos.x + 0.35);
    copy.pos.z = round2(copy.pos.z + 0.35);

    if (e.type === 'extension') state.extensions.push(copy);
    else if (e.type === 'furniture') state.furniture.push(copy);
    else if (e.type === 'mep_outlet') state.mep.outlets.push(copy);
    else if (e.type === 'mep_wifi') state.mep.wifis.push(copy);
    else if (e.type === 'mep_ac' || e.type === 'mep_fan') state.mep.airflows.push(copy);

    this.onStateMutated(true);
    this.selectById(copy.id);
    this.onStatus(`ทำซ้ำ "${copy.name}" แล้ว`);
  }

  deleteSelected() {
    const e = this.selectedEntity;
    if (!e) return;
    if (e.type === 'room') {
      if (!confirm(`ยืนยันลบห้องโครงสร้างหลัก "${e.name}" ออกจากแปลนหรือไม่?`)) return;
    }
    const state = this.getState();
    const removeFrom = (arr) => {
      const idx = arr.findIndex(x => x.id === e.id);
      if (idx >= 0) arr.splice(idx, 1);
    };
    removeFrom(state.rooms);
    removeFrom(state.extensions);
    removeFrom(state.furniture);
    removeFrom(state.mep.outlets);
    removeFrom(state.mep.wifis);
    removeFrom(state.mep.airflows);

    const deletedName = e.name;
    this.deselect();
    this.onStateMutated(true);
    this.onStatus(`ลบ "${deletedName}" เรียบร้อย`);
  }

  _setPickJointBanner(active) {
    const banner = document.getElementById('mode-banner');
    const text = document.getElementById('mode-banner-text');
    if (!banner || !text) return;
    if (active) {
      text.textContent = 'โหมดเลือกเป้าหมาย Joint: คลิกที่ห้องหรือวัตถุ B ที่ต้องการนำไปชิด';
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }

  _refreshJointTargetOptions() {
    const sel = document.getElementById('joint-target-select');
    if (!sel) return;
    const prev = sel.value;
    const state = this.getState();
    sel.innerHTML = '<option value="">-- เลือกวัตถุหรือห้องเป้าหมาย --</option>';

    const addGroup = (label, items) => {
      if (!items.length) return;
      const og = document.createElement('optgroup');
      og.label = label;
      for (const it of items) {
        if (it.id === this.selectedId) continue;
        const opt = document.createElement('option');
        opt.value = it.id;
        opt.textContent = `[ชั้น ${it.floor}] ${it.name}`;
        og.appendChild(opt);
      }
      sel.appendChild(og);
    };

    addGroup('ห้องหลัก (Rooms)', state.rooms);
    addGroup('ส่วนต่อเติม (Extensions)', state.extensions);
    addGroup('เฟอร์นิเจอร์ (Furniture)', state.furniture);
    sel.value = prev;
  }

  _syncInspectorFromEntity() {
    const emptyEl = document.getElementById('inspector-empty');
    const formEl = document.getElementById('inspector-form');
    const badgeEl = document.getElementById('selected-type-badge');
    const airflowBox = document.getElementById('airflow-edit-box');
    const e = this.selectedEntity;

    if (!e) {
      emptyEl?.classList.remove('hidden');
      formEl?.classList.add('hidden');
      airflowBox?.classList.add('hidden');
      if (badgeEl) badgeEl.textContent = 'ยังไม่ได้เลือก';
      return;
    }

    emptyEl?.classList.add('hidden');
    formEl?.classList.remove('hidden');
    if (badgeEl) badgeEl.textContent = e.type;

    const setVal = (id, v) => {
      const el = document.getElementById(id);
      if (el && document.activeElement !== el) el.value = v;
    };

    setVal('prop-name', e.name);
    setVal('prop-w', e.size.w.toFixed(2));
    setVal('prop-d', e.size.d.toFixed(2));
    setVal('prop-h', e.size.h.toFixed(2));
    setVal('prop-x', e.pos.x.toFixed(2));
    setVal('prop-y', e.pos.y.toFixed(2));
    setVal('prop-z', e.pos.z.toFixed(2));
    setVal('prop-rot', (e.rotY || 0).toFixed(0));
    setVal('prop-floor', String(e.floor ?? 1));
    setVal('prop-color', e.color || '#64748b');

    const colEl = document.getElementById('prop-collider');
    if (colEl) colEl.checked = !!e.collider;

    // Airflow-specific editor inside MEP tab
    if (e.type === 'mep_ac' || e.type === 'mep_fan') {
      airflowBox?.classList.remove('hidden');
      setVal('sel-air-range', (e.range || 4.0).toFixed(2));
      setVal('sel-air-pitch', (e.pitch || 15).toFixed(0));
    } else {
      airflowBox?.classList.add('hidden');
    }
  }

  _bindInspectorUI() {
    // Gizmo mode buttons
    document.getElementById('btn-gizmo-translate')?.addEventListener('click', () => this.setGizmoMode('translate'));
    document.getElementById('btn-gizmo-rotate')?.addEventListener('click', () => this.setGizmoMode('rotate'));
    document.getElementById('btn-gizmo-none')?.addEventListener('click', () => this.setGizmoMode('none'));

    // Grid snap buttons
    document.querySelectorAll('#grid-snap-bar .seg-btn-sm').forEach(btn => {
      btn.addEventListener('click', () => this.setGridSnap(parseFloat(btn.dataset.grid)));
    });

    // Joint mode buttons
    document.querySelectorAll('#joint-mode-bar .seg-btn-sm').forEach(btn => {
      btn.addEventListener('click', () => this.setJointMode(btn.dataset.jmode));
    });

    document.getElementById('joint-target-select')?.addEventListener('change', (ev) => {
      const target = this.findEntityById(ev.target.value);
      if (target) this.setJointMode(target.type === 'room' ? 'inside' : 'outside');
    });

    // Inspector inputs -> live state update
    const applyInspector = () => {
      const e = this.selectedEntity;
      if (!e) return;
      e.name = document.getElementById('prop-name').value || e.name;
      e.size.w = Math.max(0.05, round2(parseFloat(document.getElementById('prop-w').value) || e.size.w));
      e.size.d = Math.max(0.05, round2(parseFloat(document.getElementById('prop-d').value) || e.size.d));
      e.size.h = Math.max(0.05, round2(parseFloat(document.getElementById('prop-h').value) || e.size.h));
      e.pos.x = round2(parseFloat(document.getElementById('prop-x').value) || 0);
      e.pos.y = round2(parseFloat(document.getElementById('prop-y').value) || 0);
      e.pos.z = round2(parseFloat(document.getElementById('prop-z').value) || 0);
      e.rotY = normalizeDeg(parseFloat(document.getElementById('prop-rot').value) || 0);
      e.floor = parseInt(document.getElementById('prop-floor').value, 10);
      e.color = document.getElementById('prop-color').value;
      e.collider = document.getElementById('prop-collider').checked;
      this.onStateMutated(true);
    };

    for (const id of ['prop-name', 'prop-w', 'prop-d', 'prop-h', 'prop-x', 'prop-y', 'prop-z', 'prop-rot', 'prop-floor', 'prop-color', 'prop-collider']) {
      document.getElementById(id)?.addEventListener('change', applyInspector);
    }

    // Airflow range/pitch edit
    const applyAirflow = () => {
      const e = this.selectedEntity;
      if (!e || (e.type !== 'mep_ac' && e.type !== 'mep_fan')) return;
      e.range = Math.max(1.0, round2(parseFloat(document.getElementById('sel-air-range').value) || 4.0));
      e.pitch = parseFloat(document.getElementById('sel-air-pitch').value) || 0;
      this.onStateMutated(true);
    };
    document.getElementById('sel-air-range')?.addEventListener('change', applyAirflow);
    document.getElementById('sel-air-pitch')?.addEventListener('change', applyAirflow);

    // Quick rotate ±90°
    document.getElementById('btn-rot-m90')?.addEventListener('click', () => {
      if (!this.selectedEntity) return;
      this.selectedEntity.rotY = normalizeDeg((this.selectedEntity.rotY || 0) - 90);
      this.onStateMutated(true);
    });
    document.getElementById('btn-rot-p90')?.addEventListener('click', () => {
      if (!this.selectedEntity) return;
      this.selectedEntity.rotY = normalizeDeg((this.selectedEntity.rotY || 0) + 90);
      this.onStateMutated(true);
    });

    // Snap & Joint buttons
    document.getElementById('btn-snap-floor')?.addEventListener('click', () => this.snapSelectedToFloor());
    document.getElementById('btn-pick-joint')?.addEventListener('click', () => {
      if (!this.selectedEntity) return;
      this.pickJointMode = true;
      this._setPickJointBanner(true);
    });

    document.querySelectorAll('[data-joint]').forEach(btn => {
      btn.addEventListener('click', () => this.jointSelectedToTarget(btn.dataset.joint));
    });

    document.getElementById('btn-duplicate')?.addEventListener('click', () => this.duplicateSelected());
    document.getElementById('btn-delete')?.addEventListener('click', () => this.deleteSelected());

    // Add Extension catalog
    document.querySelectorAll('[data-add-ext]').forEach(btn => {
      btn.addEventListener('click', () => this.addExtension(btn.dataset.addExt));
    });

    // Add Furniture catalog
    document.querySelectorAll('[data-add-furn]').forEach(btn => {
      btn.addEventListener('click', () => this.addFurniture(btn.dataset.addFurn));
    });
  }
}
