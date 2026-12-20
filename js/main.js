import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ARCH, PRESET_META, mirrorHouseStateX, round2 } from './house-presets.js';
import { HouseSceneBuilder } from './scene-builder.js';
import { EditorController } from './editor-controls.js';
import { MepLayerManager } from './mep-layer.js';
import {
  getLastActivePreset,
  loadPresetState,
  savePresetState,
  resetPresetState,
  exportStateToJSON,
  importStateFromJSONFile,
  exportSceneToGLB
} from './storage-export.js';

class HousePlannerApp {
  constructor() {
    this.canvas = document.getElementById('three-canvas');
    this.labelsLayer = document.getElementById('labels-layer');

    this.state = loadPresetState(getLastActivePreset());
    this.viewMode = 'full';
    this.showLabels = false;
    this.saveTimer = null;

    // Walk-through state (1.65m eye height)
    this.walkFloor = 1;
    this.walkYaw = Math.PI; // looking toward -Z (into the house from front)
    this.walkPitch = -0.04;
    this.walkKeys = { forward: false, back: false, left: false, right: false };
    this.walkLooking = false;
    this.walkLastPointer = { x: 0, y: 0 };

    // Pointer click vs orbit drag tracking
    this.pointerDownPos = { x: 0, y: 0 };

    this._initThree();
    this._initModules();
    this._bindGlobalUI();
    this._bindWalkThroughControls();
    this._bindViewportEvents();
    this._isolateUIEvents();

    // Collapse sidebar automatically on mobile (< 900px) so 3D viewport starts full-screen
    this.setSidebarOpen(window.innerWidth >= 900);
    this._syncDesktopTopbarHeight();

    // Strictly force all MEP overlays OFF on initial load (including bfcache restores)
    this.mepLayer.resetOverlayVisibility();
    window.addEventListener('pageshow', (ev) => {
      if (ev.persisted) this.mepLayer.resetOverlayVisibility();
    });

    this._syncPresetUI();
    this._rebuildScene();
    this.setCameraPreset('iso');
    this._animate();
  }

  _isMobileViewport() {
    return window.innerWidth < 900;
  }

  setSidebarOpen(open) {
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (sidebar) sidebar.classList.toggle('collapsed', !open);
    if (backdrop) {
      backdrop.classList.toggle('hidden', !(open && this._isMobileViewport()));
    }
  }

  _syncDesktopTopbarHeight() {
    if (this._isMobileViewport()) {
      document.documentElement.style.removeProperty('--topbar-h');
      return;
    }
    const tb = document.getElementById('topbar');
    if (tb && tb.offsetHeight > 0) {
      document.documentElement.style.setProperty('--topbar-h', `${tb.offsetHeight}px`);
    }
  }

  _isolateUIEvents() {
    const uiSelectors = ['#topbar', '#mobile-dock', '#sidebar', '#sidebar-backdrop', '#mode-banner', '.walk-hud'];
    const stopOnly = (ev) => ev.stopPropagation();
    for (const sel of uiSelectors) {
      const el = document.querySelector(sel);
      if (!el) continue;
      for (const evtName of ['pointerdown', 'pointermove', 'pointerup', 'touchstart', 'touchmove', 'wheel']) {
        el.addEventListener(evtName, stopOnly, { passive: true });
      }
    }
  }

  _initThree() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xd7e6f5);
    this.scene.fog = new THREE.FogExp2(0xe2ecf6, 0.0055);

    this.camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.08, 220);
    this.camera.position.set(-16.5, 12.2, 19.5);

    this.renderer = new THREE.WebGLRenderer({ canvas: this.canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    // Daylight Architectural Studio Lighting Rig
    const ambient = new THREE.AmbientLight(0xffffff, 0.45);
    this.scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0xf8fbff, 0xc8c4b8, 1.20);
    hemi.position.set(0, 30, 0);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfffaf0, 1.75);
    sun.position.set(14, 26, 18);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 75;
    const d = 19;
    sun.shadow.camera.left = -d;
    sun.shadow.camera.right = d;
    sun.shadow.camera.top = d;
    sun.shadow.camera.bottom = -d;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.02;
    this.scene.add(sun);

    const fill = new THREE.DirectionalLight(0xdbeafe, 0.65);
    fill.position.set(-16, 12, -14);
    this.scene.add(fill);

    this.orbitControls = new OrbitControls(this.camera, this.renderer.domElement);
    this.orbitControls.enableDamping = true;
    this.orbitControls.dampingFactor = 0.07;
    this.orbitControls.maxPolarAngle = Math.PI / 2 - 0.03;
    this.orbitControls.minDistance = 2.0;
    this.orbitControls.maxDistance = 52.0;
    this.orbitControls.target.set(0, 2.5, 0.6);

    window.addEventListener('resize', () => {
      this.camera.aspect = window.innerWidth / window.innerHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this._syncDesktopTopbarHeight();
      const sidebar = document.getElementById('sidebar');
      const isOpen = sidebar ? !sidebar.classList.contains('collapsed') : false;
      const backdrop = document.getElementById('sidebar-backdrop');
      if (backdrop) {
        backdrop.classList.toggle('hidden', !(isOpen && this._isMobileViewport()));
      }
    });
  }

  _initModules() {
    this.sceneBuilder = new HouseSceneBuilder(this.scene);

    this.mepLayer = new MepLayerManager({
      scene: this.scene,
      getState: () => this.state,
      onStateMutated: (needsRebuild) => this._handleStateMutated(needsRebuild),
      onStatus: (msg) => this.setStatus(msg)
    });

    this.editor = new EditorController({
      scene: this.scene,
      camera: this.camera,
      renderer: this.renderer,
      orbitControls: this.orbitControls,
      sceneBuilder: this.sceneBuilder,
      mepLayer: this.mepLayer,
      getState: () => this.state,
      onStateMutated: (needsRebuild) => this._handleStateMutated(needsRebuild),
      onStatus: (msg) => this.setStatus(msg)
    });
  }

  _handleStateMutated(needsRebuild = true) {
    if (needsRebuild) {
      this._rebuildScene();
    }
    this._scheduleAutoSave();
  }

  _scheduleAutoSave() {
    clearTimeout(this.saveTimer);
    const pill = document.getElementById('autosave-status');
    if (pill) pill.textContent = 'กำลังบันทึก...';
    this.saveTimer = setTimeout(() => {
      const ok = savePresetState(this.state);
      if (pill) {
        const t = new Date().toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        pill.textContent = ok ? `บันทึกอัตโนมัติแล้ว (${t})` : 'ไม่สามารถบันทึก localStorage ได้';
      }
    }, 300);
  }

  _rebuildScene() {
    this.sceneBuilder.rebuildAll(this.state);
    this.mepLayer.rebuild(this.state);
    this.sceneBuilder.applyViewMode(this.viewMode);
    this.editor.refreshSelectionAfterRebuild();
    this._syncLandUI();
    this._rebuildRoomLabelElements();
    this._updateStatusLeft();
  }

  setStatus(msg) {
    const el = document.getElementById('status-right');
    if (el) el.textContent = msg;
  }

  _updateStatusLeft() {
    const meta = PRESET_META[this.state.presetId] || PRESET_META.aspen;
    const sqm = this.state.land.width * this.state.land.depth;
    const sqwah = sqm / 4;
    const mirrorTag = this.state.mirrored ? ' • Mirrored (Flip X)' : '';
    const el = document.getElementById('status-left');
    if (el) {
      el.textContent = `${meta.title}${mirrorTag} • ที่ดิน ${sqwah.toFixed(1)} ตร.ว. (${sqm.toFixed(1)} ตร.ม.) • สเกล 1:1`;
    }
  }

  switchPreset(presetId) {
    if (this.state.presetId === presetId) return;
    savePresetState(this.state);
    this.editor.deselect();
    this.mepLayer.cancelTool();
    this.mepLayer.resetOverlayVisibility();
    this.state = loadPresetState(presetId);
    this._syncPresetUI();
    this._rebuildScene();
    if (this.viewMode !== 'walk') {
      this.setCameraPreset('iso');
    }
    this.setStatus(`สลับเป็นแบบบ้าน ${PRESET_META[presetId].title} แล้ว`);
  }

  _syncPresetUI() {
    const pid = this.state.presetId;
    document.querySelectorAll('.model-switcher .seg-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.preset === pid);
    });
    document.querySelectorAll('.compare-col[data-compare]').forEach(card => {
      card.classList.toggle('active-model', card.dataset.compare === pid);
    });
    document.querySelectorAll('[data-quick="mirror"]').forEach(btn => {
      btn.classList.toggle('active', !!this.state.mirrored);
    });

    const meta = PRESET_META[pid] || PRESET_META.aspen;
    const isDetached = !!meta.detached;
    const box = document.getElementById('house-summary-box');
    if (box) {
      box.innerHTML = `<strong>${meta.title}</strong> — ${meta.subtitle}<br><span class="muted">${meta.summary}</span>`;
    }

    const landTitle = document.getElementById('land-card-title');
    if (landTitle) {
      landTitle.textContent = isDetached
        ? 'ขนาดที่ดิน & ระยะร่น (บ้านเดี่ยว 50–65 ตร.ว.)'
        : 'ขนาดที่ดิน & ระยะร่น (35–40 ตร.ว.)';
    }
    document.getElementById('land-chips-twin')?.classList.toggle('hidden', isDetached);
    document.getElementById('land-chips-detached')?.classList.toggle('hidden', !isDetached);

    const lblOpen = document.getElementById('label-side-open');
    const lblParty = document.getElementById('label-side-party');
    if (lblOpen) lblOpen.textContent = isDetached ? 'ร่นข้างซ้าย (m)' : 'ร่นข้างเปิด (m)';
    if (lblParty) lblParty.textContent = isDetached ? 'ร่นข้างขวา (m)' : 'ฝั่งติดบ้านแฝด (m)';
  }

  _syncLandUI() {
    const l = this.state.land;
    const sqm = l.width * l.depth;
    const sqwah = sqm / 4;
    const elSqwah = document.getElementById('land-sqwah');
    const elSqm = document.getElementById('land-sqm');
    if (elSqwah) elSqwah.textContent = `${sqwah.toFixed(1)} ตร.ว.`;
    if (elSqm) elSqm.textContent = sqm.toFixed(1);

    const setIn = (id, val) => {
      const el = document.getElementById(id);
      if (el && document.activeElement !== el) el.value = Number(val).toFixed(2);
    };

    const b = this.sceneBuilder.computeLandBounds(this.state);
    const actualBack = Math.max(0, b.houseMinZ - b.landMinZ);
    const actualLeft = Math.max(0, b.houseMinX - b.landMinX);
    const actualRight = Math.max(0, b.landMaxX - b.houseMaxX);

    setIn('land-width', l.width);
    setIn('land-depth', l.depth);
    setIn('land-front', l.setbackFront);
    setIn('land-back', actualBack);

    if (b.detached) {
      setIn('land-side-open', actualLeft);
      setIn('land-side-party', actualRight);
    } else {
      const actualOpenSide = this.state.mirrored ? actualRight : actualLeft;
      const actualPartySide = this.state.mirrored ? l.setbackLeft : l.setbackRight;
      setIn('land-side-open', actualOpenSide);
      setIn('land-side-party', actualPartySide);
    }

    const hint = document.getElementById('party-wall-hint');
    if (hint) {
      if (b.detached) {
        hint.textContent = 'บ้านเดี่ยว 4 ด้านโปร่ง — ไม่มีผนังติดเพื่อนบ้าน (ปรับระยะร่นซ้าย-ขวาได้อิสระ)';
      } else {
        hint.textContent = this.state.mirrored
          ? 'เส้นสีฟ้าประด้านซ้าย = แนวผนังติดบ้านแฝด (สถานะ Mirror กลับด้านแล้ว)'
          : 'เส้นสีฟ้าประด้านขวา = แนวผนังติดบ้านแฝด (กด Mirror เพื่อสลับฝั่งซ้าย-ขวา)';
      }
    }
  }

  setViewMode(mode) {
    const leavingWalk = this.viewMode === 'walk' && mode !== 'walk';
    this.viewMode = mode;

    document.querySelectorAll('[data-view]').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === mode);
    });

    this.sceneBuilder.applyViewMode(mode);

    const b = this.sceneBuilder.computeLandBounds(this.state);
    const walkOverlay = document.getElementById('walk-overlay');
    if (mode === 'walk') {
      this.editor.deselect();
      this.mepLayer.cancelTool();
      this.orbitControls.enabled = false;
      walkOverlay?.classList.remove('hidden');
      this._enterWalkMode(1);
    } else {
      walkOverlay?.classList.add('hidden');
      this.orbitControls.enabled = true;
      if (leavingWalk) {
        this.setCameraPreset('iso');
      } else if (mode === 'floor1') {
        this.camera.position.set(b.landCx, b.detached ? 19.5 : 16.2, b.landCz + 5.2);
        this.orbitControls.target.set(b.landCx, 0.4, b.landCz + 0.2);
      } else if (mode === 'floor2') {
        this.camera.position.set(b.landCx, b.detached ? 20.0 : 17.0, b.landCz + 5.2);
        this.orbitControls.target.set(b.landCx, ARCH.FLOOR2_Y + 0.4, b.landCz - 0.2);
      }
    }

    this._rebuildRoomLabelElements();
  }

  setCameraPreset(preset) {
    if (this.viewMode === 'walk') this.setViewMode('full');
    const b = this.sceneBuilder.computeLandBounds(this.state);
    const flip = this.state.mirrored ? 1 : -1;
    const scale = b.detached ? 1.18 : 1.0;
    if (preset === 'iso') {
      this.camera.position.set(b.landCx + flip * 16.0 * scale, 12.2 * scale, b.landCz + 19.2 * scale);
      this.orbitControls.target.set(b.landCx, 2.7, b.landCz + 0.3);
    } else if (preset === 'front') {
      this.camera.position.set(b.landCx, 5.2, b.landCz + 21.0 * scale);
      this.orbitControls.target.set(b.landCx, 2.8, b.landCz);
    } else if (preset === 'back') {
      this.camera.position.set(b.landCx, 6.0, b.landCz - 21.0 * scale);
      this.orbitControls.target.set(b.landCx, 2.6, b.landCz);
    } else if (preset === 'side') {
      this.camera.position.set(b.landCx + flip * 21.0 * scale, 6.4, b.landCz + 0.5);
      this.orbitControls.target.set(b.landCx, 2.6, b.landCz + 0.5);
    } else if (preset === 'top') {
      this.camera.position.set(b.landCx, 24.0 * scale, b.landCz + 0.01);
      this.orbitControls.target.set(b.landCx, 0, b.landCz);
    }
    this.orbitControls.update();
  }

  /* ==========================================================================
   * WALK-THROUGH MODE (1.65m Eye Height, WASD + Mouse/Touch Look)
   * ======================================================================== */
  _enterWalkMode(floor = 1) {
    this.walkFloor = floor;
    const eyeY = (floor === 2 ? ARCH.FLOOR2_Y : ARCH.FLOOR1_Y) + ARCH.EYE_HEIGHT;
    const dir = this.state.mirrored ? 1 : -1;
    const meta = PRESET_META[this.state.presetId] || PRESET_META.aspen;
    if (meta.detached) {
      if (floor === 1) {
        this.camera.position.set(-dir * 1.70, eyeY, 3.60);
      } else {
        this.camera.position.set(-dir * 0.30, eyeY, -0.10);
      }
    } else if (floor === 1) {
      this.camera.position.set(dir * 2.55, eyeY, 4.30);
    } else {
      this.camera.position.set(dir * 1.45, eyeY, -0.20);
    }
    this.walkYaw = Math.PI; // looking toward -Z
    this.walkPitch = -0.05;
    this._updateWalkCameraLook();

    document.getElementById('walk-f1')?.classList.toggle('active', floor === 1);
    document.getElementById('walk-f2')?.classList.toggle('active', floor === 2);
    this.setStatus(`โหมดเดินชั้น ${floor} ระดับสายตา ${eyeY.toFixed(2)} m (ใช้ WASD เดิน / ลากเมาส์หันมอง)`);
  }

  _updateWalkCameraLook() {
    const euler = new THREE.Euler(this.walkPitch, this.walkYaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(euler);
  }

  _stepWalkMovement(dt) {
    if (this.viewMode !== 'walk') return;
    const speed = 3.2 * dt;
    const forward = new THREE.Vector3(0, 0, -1).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.walkYaw);
    const right = new THREE.Vector3(1, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), this.walkYaw);

    if (this.walkKeys.forward) this.camera.position.addScaledVector(forward, speed);
    if (this.walkKeys.back)    this.camera.position.addScaledVector(forward, -speed);
    if (this.walkKeys.right)   this.camera.position.addScaledVector(right, speed);
    if (this.walkKeys.left)    this.camera.position.addScaledVector(right, -speed);
  }

  _bindWalkThroughControls() {
    document.getElementById('walk-f1')?.addEventListener('click', () => this._enterWalkMode(1));
    document.getElementById('walk-f2')?.addEventListener('click', () => this._enterWalkMode(2));
    document.getElementById('walk-exit')?.addEventListener('click', () => this.setViewMode('full'));

    const mapKey = (code, down) => {
      if (code === 'KeyW' || code === 'ArrowUp') this.walkKeys.forward = down;
      if (code === 'KeyS' || code === 'ArrowDown') this.walkKeys.back = down;
      if (code === 'KeyA' || code === 'ArrowLeft') this.walkKeys.left = down;
      if (code === 'KeyD' || code === 'ArrowRight') this.walkKeys.right = down;
    };

    window.addEventListener('keydown', (ev) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
      if (this.viewMode === 'walk') {
        mapKey(ev.code, true);
        if (ev.code === 'Escape') this.setViewMode('full');
        return;
      }
      if (ev.code === 'KeyG') this.editor.setGizmoMode('translate');
      else if (ev.code === 'KeyR') this.editor.setGizmoMode('rotate');
      else if (ev.code === 'Delete' || ev.code === 'Backspace') this.editor.deleteSelected();
      else if ((ev.ctrlKey || ev.metaKey) && ev.code === 'KeyD') {
        ev.preventDefault();
        this.editor.duplicateSelected();
      } else if (ev.code === 'Escape') {
        this.mepLayer.cancelTool();
        this.editor.deselect();
      }
    });

    window.addEventListener('keyup', (ev) => {
      if (this.viewMode === 'walk') mapKey(ev.code, false);
    });

    // Touch D-Pad for mobile walk-through
    document.querySelectorAll('.dpad-btn').forEach(btn => {
      const dir = btn.dataset.move;
      const start = (e) => { e.preventDefault(); this.walkKeys[dir] = true; };
      const end = (e) => { e.preventDefault(); this.walkKeys[dir] = false; };
      btn.addEventListener('pointerdown', start);
      btn.addEventListener('pointerup', end);
      btn.addEventListener('pointerleave', end);
      btn.addEventListener('pointercancel', end);
    });
  }

  /* ==========================================================================
   * 2D PROJECTED ROOM LABELS OVERLAY
   * ======================================================================== */
  _rebuildRoomLabelElements() {
    this.labelsLayer.innerHTML = '';
    this.labelItems = [];
    if (!this.showLabels) return;

    for (const r of this.state.rooms) {
      if (r.showLabel === false) continue;
      if (this.viewMode === 'floor1' && r.floor !== 1) continue;
      if (this.viewMode === 'floor2' && r.floor !== 2) continue;

      const el = document.createElement('div');
      el.className = 'room-label';
      const area = (r.size.w * r.size.d).toFixed(1);
      const flTag = (this.viewMode === 'full' || this.viewMode === 'no-roof' || this.viewMode === 'xray')
        ? `F${r.floor} `
        : '';
      el.innerHTML = `${flTag}${r.name}<span class="dim">${r.size.w.toFixed(2)}×${r.size.d.toFixed(2)}m (${area} ตร.ม.)</span>`;
      this.labelsLayer.appendChild(el);
      this.labelItems.push({
        el,
        pos3: new THREE.Vector3(r.pos.x, r.pos.y + 0.9, r.pos.z)
      });
    }

    // Highlight Maple's Direct Carport-to-House Entry Door
    if (this.state.presetId === 'maple' && this.viewMode !== 'floor2') {
      const el = document.createElement('div');
      el.className = 'room-label highlight-tag';
      el.innerHTML = `ประตูเข้าบ้านจากโรงรถ<span class="dim">จุดเด่น Maple</span>`;
      this.labelsLayer.appendChild(el);
      const x = this.state.mirrored ? 1.05 : -1.05;
      this.labelItems.push({
        el,
        pos3: new THREE.Vector3(x, 1.75, 1.55)
      });
    }
  }

  _updateRoomLabelsProjection() {
    if (!this.showLabels || !this.labelItems) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const v = new THREE.Vector3();

    for (const item of this.labelItems) {
      v.copy(item.pos3).project(this.camera);
      if (v.z > 1) {
        item.el.style.display = 'none';
        continue;
      }
      const sx = (v.x * 0.5 + 0.5) * w;
      const sy = (-v.y * 0.5 + 0.5) * h;
      item.el.style.display = 'block';
      item.el.style.left = `${sx}px`;
      item.el.style.top = `${sy}px`;
    }
  }

  /* ==========================================================================
   * UI & VIEWPORT EVENT BINDING
   * ======================================================================== */
  _bindViewportEvents() {
    const dom = this.renderer.domElement;

    dom.addEventListener('pointerdown', (ev) => {
      this.pointerDownPos = { x: ev.clientX, y: ev.clientY };
      if (this.viewMode === 'walk') {
        this.walkLooking = true;
        this.walkLastPointer = { x: ev.clientX, y: ev.clientY };
      }
    });

    dom.addEventListener('pointermove', (ev) => {
      if (this.viewMode === 'walk' && this.walkLooking) {
        const dx = ev.clientX - this.walkLastPointer.x;
        const dy = ev.clientY - this.walkLastPointer.y;
        this.walkLastPointer = { x: ev.clientX, y: ev.clientY };
        this.walkYaw -= dx * 0.0045;
        this.walkPitch = THREE.MathUtils.clamp(this.walkPitch - dy * 0.004, -1.1, 1.1);
        this._updateWalkCameraLook();
      }
    });

    dom.addEventListener('pointerup', (ev) => {
      if (this.viewMode === 'walk') {
        this.walkLooking = false;
        return;
      }
      // Only treat as click if pointer moved < 5px and left click
      if (ev.button !== 0) return;
      const dist = Math.hypot(ev.clientX - this.pointerDownPos.x, ev.clientY - this.pointerDownPos.y);
      if (dist > 5) return;
      if (this.editor.transformControls.dragging) return;

      const rect = dom.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((ev.clientX - rect.left) / rect.width) * 2 - 1,
        -((ev.clientY - rect.top) / rect.height) * 2 + 1
      );

      // 1. If MEP placement/pipe tool is active, handle placement first
      if (this.mepLayer.activeTool) {
        this.mepLayer.handleSceneClick(ndc, this.camera);
        return;
      }

      // 2. Otherwise select object for inspection / transform
      this.editor.handlePointerPick(ndc);
    });
  }

  _bindGlobalUI() {
    // Collapsible Sidebar & Mobile Slide-Over Drawer + Backdrop
    document.getElementById('btn-toggle-sidebar')?.addEventListener('click', () => {
      const sidebar = document.getElementById('sidebar');
      const currentlyClosed = sidebar ? sidebar.classList.contains('collapsed') : true;
      this.setSidebarOpen(currentlyClosed);
    });
    document.getElementById('btn-close-sidebar')?.addEventListener('click', () => {
      this.setSidebarOpen(false);
    });
    document.getElementById('sidebar-backdrop')?.addEventListener('click', () => {
      this.setSidebarOpen(false);
    });

    // Sidebar Tabs
    document.querySelectorAll('.sidebar-tabs .tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        document.querySelectorAll('.sidebar-tabs .tab-btn').forEach(b => b.classList.toggle('active', b === btn));
        document.querySelectorAll('.tab-pane').forEach(p => p.classList.toggle('active', p.id === `tab-${target}`));
      });
    });

    // House Preset Switcher
    document.querySelectorAll('.model-switcher .seg-btn').forEach(btn => {
      btn.addEventListener('click', () => this.switchPreset(btn.dataset.preset));
    });

    // Mirror (Flip X) — synced across Desktop Topbar & Mobile Bottom Dock
    document.querySelectorAll('[data-quick="mirror"]').forEach(btn => {
      btn.addEventListener('click', () => {
        mirrorHouseStateX(this.state);
        this._syncPresetUI();
        this._handleStateMutated(true);
        this.setStatus(this.state.mirrored ? 'กลับด้านบ้านเป็นฝั่งซ้าย-ขวา (Mirrored) แล้ว' : 'กลับสู่ทิศทางมาตรฐานแล้ว');
      });
    });

    // View Modes — synced across Desktop Topbar & Mobile Bottom Dock
    document.querySelectorAll('[data-view]').forEach(btn => {
      btn.addEventListener('click', () => this.setViewMode(btn.dataset.view));
    });

    // Camera Presets
    document.querySelectorAll('[data-cam]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.setCameraPreset(btn.dataset.cam);
        if (this._isMobileViewport()) this.setSidebarOpen(false);
      });
    });

    // Labels & Avatar Toggles — synced across Desktop Topbar & Mobile Bottom Dock
    document.querySelectorAll('[data-quick="labels"]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.showLabels = !this.showLabels;
        document.querySelectorAll('[data-quick="labels"]').forEach(b => {
          b.classList.toggle('active', this.showLabels);
        });
        this._rebuildRoomLabelElements();
      });
    });

    document.querySelectorAll('[data-quick="avatar"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const next = !this.sceneBuilder.showAvatar;
        this.sceneBuilder.setAvatarVisible(next);
        document.querySelectorAll('[data-quick="avatar"]').forEach(b => {
          b.classList.toggle('active', next);
        });
      });
    });

    // Cancel active mode banner
    document.getElementById('btn-cancel-mode')?.addEventListener('click', () => {
      this.mepLayer.cancelTool();
      this.editor.pickJointMode = false;
      document.getElementById('mode-banner')?.classList.add('hidden');
    });

    // Land Quick Presets (Twin: 35 / 37.5 / 40 sq.wah | Detached: 50 / 58.2 / 65 sq.wah)
    document.querySelectorAll('[data-land]').forEach(btn => {
      btn.addEventListener('click', () => {
        const [w, d] = btn.dataset.land.split(',').map(Number);
        this.state.land.width = round2(w);
        this.state.land.depth = round2(d);
        this._handleStateMutated(true);
      });
    });

    // Click comparison cards in Sidebar to switch presets quickly
    document.querySelectorAll('.compare-col[data-compare]').forEach(card => {
      card.style.cursor = 'pointer';
      card.addEventListener('click', () => {
        this.switchPreset(card.dataset.compare);
        if (this._isMobileViewport()) this.setSidebarOpen(false);
      });
    });

    // Land Dimension & Front Setback Inputs
    const onLandChange = () => {
      const l = this.state.land;
      l.width = THREE.MathUtils.clamp(round2(parseFloat(document.getElementById('land-width').value) || l.width), 8.0, 22.0);
      l.depth = THREE.MathUtils.clamp(round2(parseFloat(document.getElementById('land-depth').value) || l.depth), 11.5, 24.0);
      l.setbackFront = THREE.MathUtils.clamp(round2(parseFloat(document.getElementById('land-front').value) || 0), 0.2, 10.0);
      this._handleStateMutated(true);
    };
    for (const id of ['land-width', 'land-depth', 'land-front']) {
      document.getElementById(id)?.addEventListener('change', onLandChange);
    }

    // Party-Side (Twin) or Right-Side (Detached) setback input
    document.getElementById('land-side-party')?.addEventListener('change', (ev) => {
      const l = this.state.land;
      const b = this.sceneBuilder.computeLandBounds(this.state);
      if (b.detached) {
        const rightVal = THREE.MathUtils.clamp(round2(parseFloat(ev.target.value) || 0), 0.0, 10.0);
        const houseW = b.houseMaxX - b.houseMinX;
        l.setbackRight = rightVal;
        if (!this.state.mirrored) {
          l.width = round2(Math.max(houseW + l.setbackLeft + rightVal, houseW + 1.0));
        }
      } else {
        const partyVal = THREE.MathUtils.clamp(round2(parseFloat(ev.target.value) || 0), 0.0, 3.0);
        if (this.state.mirrored) l.setbackLeft = partyVal;
        else l.setbackRight = partyVal;
      }
      this._handleStateMutated(true);
    });

    // Adjusting Back setback shifts front setback / depth cleanly
    document.getElementById('land-back')?.addEventListener('change', (ev) => {
      const desiredBack = Math.max(0.3, round2(parseFloat(ev.target.value) || 2.0));
      const b = this.sceneBuilder.computeLandBounds(this.state);
      const houseD = b.houseMaxZ - b.houseMinZ;
      const neededDepth = houseD + desiredBack + this.state.land.setbackFront;
      if (neededDepth > this.state.land.depth) {
        this.state.land.depth = round2(neededDepth);
      } else {
        this.state.land.setbackFront = round2(Math.max(0.5, this.state.land.depth - houseD - desiredBack));
      }
      this._handleStateMutated(true);
    });

    // Adjusting Open-Side (or Left-Side for detached) setback
    document.getElementById('land-side-open')?.addEventListener('change', (ev) => {
      const desired = Math.max(0.0, round2(parseFloat(ev.target.value) || 1.2));
      const b = this.sceneBuilder.computeLandBounds(this.state);
      const houseW = b.houseMaxX - b.houseMinX;
      if (b.detached) {
        this.state.land.setbackLeft = desired;
        const rightGap = Math.max(0.5, parseFloat(document.getElementById('land-side-party')?.value) || 2.0);
        this.state.land.width = round2(Math.max(houseW + desired + rightGap, houseW + 1.0));
      } else {
        const party = this.state.mirrored ? this.state.land.setbackLeft : this.state.land.setbackRight;
        this.state.land.width = round2(Math.max(8.1, houseW + desired + party));
      }
      this._handleStateMutated(true);
    });

    // Save / Reset / JSON / GLB Export
    document.getElementById('btn-reset-default')?.addEventListener('click', () => {
      const title = PRESET_META[this.state.presetId]?.title || this.state.presetId;
      if (!confirm(`ยืนยันรีเซ็ตแบบบ้าน ${title} กลับเป็นค่าเริ่มต้นทั้งหมดหรือไม่?`)) return;
      this.editor.deselect();
      this.mepLayer.cancelTool();
      this.mepLayer.resetOverlayVisibility();
      this.state = resetPresetState(this.state.presetId);
      this._syncPresetUI();
      this._rebuildScene();
      this.setStatus(`รีเซ็ตแบบบ้าน ${title} กลับค่าเริ่มต้นแล้ว`);
    });

    document.getElementById('btn-export-json')?.addEventListener('click', () => {
      exportStateToJSON(this.state);
      this.setStatus('ส่งออกไฟล์ .JSON เรียบร้อย');
    });

    const fileInput = document.getElementById('file-import-json');
    document.getElementById('btn-import-json')?.addEventListener('click', () => fileInput?.click());
    fileInput?.addEventListener('change', async (ev) => {
      const file = ev.target.files?.[0];
      if (!file) return;
      try {
        const imported = await importStateFromJSONFile(file);
        this.editor.deselect();
        this.mepLayer.cancelTool();
        this.mepLayer.resetOverlayVisibility();
        this.state = imported;
        savePresetState(this.state);
        this._syncPresetUI();
        this._rebuildScene();
        this.setStatus(`นำเข้าไฟล์ "${file.name}" เรียบร้อย`);
      } catch (err) {
        alert(`นำเข้าไม่สำเร็จ: ${err.message}`);
      } finally {
        fileInput.value = '';
      }
    });

    const doExportGlb = async () => {
      const includeMep = !!document.getElementById('glb-include-mep')?.checked;
      this.setStatus('กำลังสร้างไฟล์ .GLB สเกล 1:1...');
      try {
        const fname = await exportSceneToGLB({
          sceneBuilder: this.sceneBuilder,
          mepLayer: this.mepLayer,
          state: this.state,
          includeMep
        });
        this.setStatus(`ส่งออก ${fname} (สเกล 1:1 เมตร) สำเร็จ`);
      } catch (err) {
        console.error(err);
        alert(`ส่งออก .GLB ไม่สำเร็จ: ${err.message}`);
      }
    };

    document.getElementById('btn-export-glb')?.addEventListener('click', doExportGlb);
    document.getElementById('btn-quick-glb')?.addEventListener('click', doExportGlb);
  }

  _animate() {
    let lastTime = performance.now();
    const loop = (now) => {
      requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (this.viewMode === 'walk') {
        this._stepWalkMovement(dt);
      } else {
        this.orbitControls.update();
      }

      if (this.editor.selectionHelper.visible) {
        this.editor.selectionHelper.update();
      }

      this.renderer.render(this.scene, this.camera);
      this._updateRoomLabelsProjection();
    };
    requestAnimationFrame(loop);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.__housePlannerApp = new HousePlannerApp();
});
