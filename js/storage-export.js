import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { createHousePreset } from './house-presets.js';

const KEY_PREFIX = 'house_planner_3d_v1_';
const ACTIVE_KEY = `${KEY_PREFIX}active_preset`;

function presetKey(presetId) {
  return `${KEY_PREFIX}${presetId}`;
}

const VALID_PRESETS = ['aspen', 'maple', 'supalai', 'supalai_real'];

export function getLastActivePreset() {
  try {
    const val = localStorage.getItem(ACTIVE_KEY);
    return VALID_PRESETS.includes(val) ? val : 'aspen';
  } catch {
    return 'aspen';
  }
}

export function setLastActivePreset(presetId) {
  try {
    localStorage.setItem(ACTIVE_KEY, presetId);
  } catch {
    // Ignore storage quota / private mode errors
  }
}

export function loadPresetState(presetId) {
  try {
    const raw = localStorage.getItem(presetKey(presetId));
    if (raw) {
      const parsed = JSON.parse(raw);
      return normalizeStateSchema(parsed, presetId);
    }
  } catch (err) {
    console.warn('Failed to load saved state, using default preset:', err);
  }
  return createHousePreset(presetId);
}

export function savePresetState(state) {
  if (!state || !state.presetId) return false;
  try {
    // Persist only house/furniture/MEP device data — NEVER persist MEP overlay visibility flags
    const sanitized = normalizeStateSchema(state, state.presetId);
    localStorage.setItem(presetKey(sanitized.presetId), JSON.stringify(sanitized));
    setLastActivePreset(sanitized.presetId);
    return true;
  } catch (err) {
    console.warn('Failed to save state to localStorage:', err);
    return false;
  }
}

export function resetPresetState(presetId) {
  try {
    localStorage.removeItem(presetKey(presetId));
  } catch {
    // ignore
  }
  const fresh = createHousePreset(presetId);
  savePresetState(fresh);
  return fresh;
}

export function normalizeStateSchema(data, fallbackPresetId = 'aspen') {
  const presetId = VALID_PRESETS.includes(data?.presetId) ? data.presetId : fallbackPresetId;
  const base = createHousePreset(presetId);

  // Auto-upgrade old cached Supalai v1 draft layouts to the official v2 floorplan
  if (presetId === 'supalai' && (data?.layoutRev || 1) < (base.layoutRev || 2)) {
    return base;
  }

  return {
    version: 1,
    ...(base.layoutRev ? { layoutRev: base.layoutRev } : {}),
    presetId,
    mirrored: !!data.mirrored,
    land: { ...base.land, ...(data.land || {}) },
    rooms: Array.isArray(data.rooms) ? data.rooms : base.rooms,
    extensions: Array.isArray(data.extensions) ? data.extensions : [],
    furniture: Array.isArray(data.furniture) ? data.furniture : base.furniture,
    // Strictly keep only MEP device/pipe coordinates & wallType (never visibility toggles)
    mep: {
      wallType: data.mep?.wallType === 'precast' ? 'precast' : 'aac',
      outlets: Array.isArray(data.mep?.outlets) ? data.mep.outlets : [],
      wifis: Array.isArray(data.mep?.wifis) ? data.mep.wifis : [],
      airflows: Array.isArray(data.mep?.airflows) ? data.mep.airflows : [],
      pipes: Array.isArray(data.mep?.pipes) ? data.mep.pipes : []
    }
  };
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function exportStateToJSON(state) {
  const stamp = new Date().toISOString().slice(0, 10);
  const suffix = state.mirrored ? '-mirrored' : '';
  const filename = `house-planner-${state.presetId}${suffix}-${stamp}.json`;
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  triggerDownload(blob, filename);
}

export function importStateFromJSONFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.rooms)) {
          throw new Error('โครงสร้างไฟล์ JSON ไม่ถูกต้อง (ไม่พบข้อมูลห้อง)');
        }
        resolve(normalizeStateSchema(parsed));
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์ JSON ได้'));
    reader.readAsText(file);
  });
}

/**
 * Export 1:1 Scale House (+ optional MEP) to Binary .GLB via Three.js GLTFExporter
 * Preserves userData.collider and entity metadata in glTF node extras for 3D character apps.
 */
export function exportSceneToGLB({ sceneBuilder, mepLayer, state, includeMep = false }) {
  return new Promise((resolve, reject) => {
    const prevMode = sceneBuilder.viewMode;
    // Temporarily switch to 'full' solid mode so exported GLB has all floors, roof, and opaque walls
    sceneBuilder.applyViewMode('full');

    const exportGroup = new THREE.Group();
    exportGroup.name = `House_${state.presetId}_1to1_Meter`;
    exportGroup.userData = {
      scale: '1_unit_equals_1_meter',
      presetId: state.presetId,
      mirrored: !!state.mirrored
    };

    const groupsToClone = [
      sceneBuilder.landGroup,
      sceneBuilder.floor1Group,
      sceneBuilder.floor2Group,
      sceneBuilder.roofGroup,
      sceneBuilder.extensionsGroup,
      sceneBuilder.furnitureGroup
    ];

    if (includeMep && mepLayer) {
      groupsToClone.push(mepLayer.outletsGroup, mepLayer.pipesGroup);
    }

    for (const grp of groupsToClone) {
      const cloned = grp.clone(true);
      cloned.visible = true;
      // Remove non-mesh helper lines/grids for a clean game-ready GLB
      const toRemove = [];
      cloned.traverse(node => {
        if (node.isGridHelper || node.isLine) {
          toRemove.push(node);
        }
      });
      for (const rem of toRemove) rem.parent?.remove(rem);
      exportGroup.add(cloned);
    }

    // Restore user's active view mode immediately after cloning
    sceneBuilder.applyViewMode(prevMode);

    const exporter = new GLTFExporter();
    exporter.parse(
      exportGroup,
      (result) => {
        const suffix = state.mirrored ? '-mirrored' : '';
        const filename = `house-planner-${state.presetId}${suffix}-1to1.glb`;
        const blob = new Blob([result], { type: 'model/gltf-binary' });
        triggerDownload(blob, filename);
        resolve(filename);
      },
      (err) => {
        reject(err || new Error('GLB export failed'));
      },
      { binary: true, onlyVisible: true }
    );
  });
}
