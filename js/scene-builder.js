import * as THREE from 'three';
import { ARCH, PRESET_META } from './house-presets.js';

/**
 * Procedural Canvas Textures for realistic architectural surfaces (Zero external assets)
 */
function createTileTexture(baseHex, lineHex, repeatCount = 4) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = lineHex;
  ctx.lineWidth = 2;
  const step = 256 / repeatCount;
  for (let i = 0; i <= repeatCount; i++) {
    ctx.beginPath();
    ctx.moveTo(i * step, 0);
    ctx.lineTo(i * step, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * step);
    ctx.lineTo(256, i * step);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWoodTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#c8aa86';
  ctx.fillRect(0, 0, 256, 256);
  const planks = 6;
  const ph = 256 / planks;
  for (let i = 0; i < planks; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130,95,60,0.08)' : 'rgba(255,240,220,0.06)';
    ctx.fillRect(0, i * ph, 256, ph);
    ctx.strokeStyle = 'rgba(90,62,38,0.28)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, i * ph);
    ctx.lineTo(256, i * ph);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCarportStripeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  // Dark grey tiled base with alternating beige-brown stripes
  ctx.fillStyle = '#555e6b';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#b49a7c';
  ctx.fillRect(0, 64, 256, 40);
  ctx.fillRect(0, 192, 256, 40);
  ctx.strokeStyle = 'rgba(30,41,59,0.38)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 4; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 64, 0);
    ctx.lineTo(i * 64, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * 64);
    ctx.lineTo(256, i * 64);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class HouseSceneBuilder {
  constructor(scene) {
    this.scene = scene;
    this.rootGroup = new THREE.Group();
    this.rootGroup.name = 'HousePlannerRoot';
    this.scene.add(this.rootGroup);

    this.landGroup = new THREE.Group();
    this.landGroup.name = 'LandAndFence';
    this.floor1Group = new THREE.Group();
    this.floor1Group.name = 'Floor1';
    this.floor2Group = new THREE.Group();
    this.floor2Group.name = 'Floor2';
    this.roofGroup = new THREE.Group();
    this.roofGroup.name = 'Roof';
    this.extensionsGroup = new THREE.Group();
    this.extensionsGroup.name = 'Extensions';
    this.furnitureGroup = new THREE.Group();
    this.furnitureGroup.name = 'Furniture';
    this.avatarGroup = new THREE.Group();
    this.avatarGroup.name = 'ReferenceAvatar';

    this.rootGroup.add(
      this.landGroup,
      this.floor1Group,
      this.floor2Group,
      this.roofGroup,
      this.extensionsGroup,
      this.furnitureGroup,
      this.avatarGroup
    );

    this.entityMap = new Map(); // id -> Object3D
    this.xrayTargets = [];      // { mat, origOpacity, origTransparent, origDepthWrite }
    this.viewMode = 'full';
    this.showAvatar = true;

    this._initMaterials();
    this._buildAvatar();
  }

  _initMaterials() {
    this.texTile1 = createTileTexture('#f1f4f8', '#d9e0ea', 2);
    this.texBath  = createTileTexture('#d4dce5', '#b4c0ce', 4);
    this.texKitchenGrey = createTileTexture('#d8dde4', '#bcc5d0', 3);
    this.texWashCream   = createTileTexture('#f3ead8', '#d6cbb6', 4);
    this.texWood  = createWoodTexture();
    this.texExt   = createTileTexture('#aeb6c0', '#8d96a2', 4);
    this.texCarportStripe = createCarportStripeTexture();

    this.mats = {
      extWall:    new THREE.MeshStandardMaterial({ color: 0xf0ebe1, roughness: 0.72, metalness: 0.03 }),
      extDark:    new THREE.MeshStandardMaterial({ color: 0x3f4959, roughness: 0.65, metalness: 0.08 }),
      intWall:    new THREE.MeshStandardMaterial({ color: 0xf7f8fa, roughness: 0.78, metalness: 0.02 }),
      trimWhite:  new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.38, metalness: 0.06 }),
      glass:      new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.42, roughness: 0.08, metalness: 0.22 }),
      doorWood:   new THREE.MeshStandardMaterial({ color: 0x9e7c5a, roughness: 0.52 }),
      doorAccent: new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.42 }),
      roofDark:   new THREE.MeshStandardMaterial({ color: 0x353e4d, roughness: 0.60, metalness: 0.14 }),
      roofRidge:  new THREE.MeshStandardMaterial({ color: 0x262d38, roughness: 0.55, metalness: 0.18 }),
      slabEdge:   new THREE.MeshStandardMaterial({ color: 0x526072, roughness: 0.72 }),
      carport:    new THREE.MeshStandardMaterial({ color: 0xb8c0ca, roughness: 0.82 }),
      grass:      new THREE.MeshStandardMaterial({ color: 0x6ea665, roughness: 0.92 }),
      hedgeGreen: new THREE.MeshStandardMaterial({ color: 0x3f7d44, roughness: 0.90 }),
      road:       new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.90 }),
      sidewalk:   new THREE.MeshStandardMaterial({ color: 0xd9dfe6, roughness: 0.85 }),
      fence:      new THREE.MeshStandardMaterial({ color: 0xe5e8ec, roughness: 0.80 }),
      partyWall:  new THREE.MeshStandardMaterial({ color: 0xd0d6de, roughness: 0.80 }),
      brownSteel: new THREE.MeshStandardMaterial({ color: 0x4a3728, roughness: 0.50, metalness: 0.35 }),
      blackSteel: new THREE.MeshStandardMaterial({ color: 0x1b2028, roughness: 0.45, metalness: 0.55 }),
      metalDark:  new THREE.MeshStandardMaterial({ color: 0x273244, roughness: 0.42, metalness: 0.50 }),
      stairWood:  new THREE.MeshStandardMaterial({ color: 0xc2976b, roughness: 0.50 })
    };
  }

  _clearGroup(group) {
    while (group.children.length > 0) {
      const child = group.children[0];
      group.remove(child);
    }
  }

  _registerXray(mat) {
    if (!mat || mat.userData?._xrayTracked) return;
    mat.userData = mat.userData || {};
    mat.userData._xrayTracked = true;
    this.xrayTargets.push({
      mat,
      origOpacity: mat.opacity,
      origTransparent: mat.transparent,
      origDepthWrite: mat.depthWrite
    });
  }

  _makeFloorMat(style, w, d) {
    if (style === 'tile1') {
      const t = this.texTile1.clone();
      t.needsUpdate = true;
      t.repeat.set(Math.max(1, w / 1.2), Math.max(1, d / 1.2));
      const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.22, metalness: 0.05 });
      this._registerXray(m);
      return m;
    }
    if (style === 'wood2') {
      const t = this.texWood.clone();
      t.needsUpdate = true;
      t.repeat.set(Math.max(1, w / 1.4), Math.max(1, d / 1.4));
      const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.46, metalness: 0.03 });
      this._registerXray(m);
      return m;
    }
    if (style === 'bath') {
      const t = this.texBath.clone();
      t.needsUpdate = true;
      t.repeat.set(Math.max(1, w / 1.2), Math.max(1, d / 1.2));
      const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.58 });
      this._registerXray(m);
      return m;
    }
    if (style === 'kitchen_grey') {
      const t = this.texKitchenGrey.clone();
      t.needsUpdate = true;
      t.repeat.set(Math.max(1, w / 1.2), Math.max(1, d / 1.2));
      const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.42, metalness: 0.04 });
      this._registerXray(m);
      return m;
    }
    if (style === 'wash_cream') {
      const t = this.texWashCream.clone();
      t.needsUpdate = true;
      t.repeat.set(Math.max(1, w / 1.2), Math.max(1, d / 1.2));
      return new THREE.MeshStandardMaterial({ map: t, roughness: 0.65 });
    }
    if (style === 'exterior') {
      const t = this.texExt.clone();
      t.needsUpdate = true;
      t.repeat.set(Math.max(1, w / 1.2), Math.max(1, d / 1.2));
      return new THREE.MeshStandardMaterial({ map: t, roughness: 0.78 });
    }
    if (style === 'carport_stripe') {
      const t = this.texCarportStripe.clone();
      t.needsUpdate = true;
      t.repeat.set(Math.max(1, w / 1.8), Math.max(1, d / 1.8));
      return new THREE.MeshStandardMaterial({ map: t, roughness: 0.72 });
    }
    return this.mats.carport;
  }

  /**
   * Full rebuild of house, land, extensions, and furniture from data state
   */
  rebuildAll(state) {
    this.entityMap.clear();
    this.xrayTargets = [];

    // Re-track shared architectural wall materials for X-Ray mode
    for (const key of ['extWall', 'extDark', 'intWall', 'roofDark', 'roofRidge', 'slabEdge']) {
      this.mats[key].userData = {};
      this._registerXray(this.mats[key]);
    }

    this._clearGroup(this.landGroup);
    this._clearGroup(this.floor1Group);
    this._clearGroup(this.floor2Group);
    this._clearGroup(this.roofGroup);
    this._clearGroup(this.extensionsGroup);
    this._clearGroup(this.furnitureGroup);

    this.buildLandAndFence(state);
    this.buildRooms(state);
    this.buildRoof(state);
    this.buildExtensions(state);
    this.buildFurniture(state);

    // Position 1.65m reference avatar cleanly in Living area
    const meta = PRESET_META[state.presetId] || PRESET_META.aspen;
    const dir = state.mirrored ? 1 : -1;
    if (meta.detached) {
      this.avatarGroup.position.set(-dir * 1.95, ARCH.FLOOR1_Y, 1.85);
    } else {
      this.avatarGroup.position.set(dir * 2.55, ARCH.FLOOR1_Y, 1.85);
    }
    this.avatarGroup.visible = this.showAvatar;

    this.applyViewMode(this.viewMode);
  }

  /**
   * Compute house bounding box and land plot bounds (in world X/Z)
   */
  computeLandBounds(state) {
    const meta = PRESET_META[state.presetId] || PRESET_META.aspen;
    const fp = meta.footprint;
    const houseMinX = state.mirrored ? -fp.maxX : fp.minX;
    const houseMaxX = state.mirrored ? -fp.minX : fp.maxX;
    const houseMinZ = fp.minZ;
    const houseMaxZ = fp.maxZ;

    const landW = state.land.width;
    const landD = state.land.depth;

    let landMinX, landMaxX;
    if (meta.detached) {
      // Detached house: open setbacks on both left & right
      if (!state.mirrored) {
        landMinX = houseMinX - (state.land.setbackLeft || 2.0);
        landMaxX = landMinX + landW;
      } else {
        landMaxX = houseMaxX + (state.land.setbackRight || 2.0);
        landMinX = landMaxX - landW;
      }
    } else if (!state.mirrored) {
      // Twin-house party wall on RIGHT (+X)
      landMaxX = houseMaxX + (state.land.setbackRight || 0);
      landMinX = landMaxX - landW;
    } else {
      // Twin-house party wall on LEFT (-X)
      landMinX = houseMinX - (state.land.setbackLeft || 0);
      landMaxX = landMinX + landW;
    }

    const landMaxZ = houseMaxZ + (state.land.setbackFront || 2.0);
    const landMinZ = landMaxZ - landD;

    return {
      detached: !!meta.detached,
      houseMinX, houseMaxX, houseMinZ, houseMaxZ,
      landMinX, landMaxX, landMinZ, landMaxZ,
      landCx: (landMinX + landMaxX) / 2,
      landCz: (landMinZ + landMaxZ) / 2,
      landW, landD
    };
  }

  buildLandAndFence(state) {
    const meta = PRESET_META[state.presetId] || PRESET_META.aspen;
    const b = this.computeLandBounds(state);
    const gY = ARCH.GROUND_Y;
    const isDetached = b.detached;

    // Bright Daylight Studio extended ground surround
    const surround = new THREE.Mesh(
      new THREE.PlaneGeometry(b.landW + 64, b.landD + 64),
      new THREE.MeshStandardMaterial({ color: 0xd6dde5, roughness: 0.94 })
    );
    surround.rotation.x = -Math.PI / 2;
    surround.position.set(b.landCx, gY - 0.04, b.landCz);
    surround.receiveShadow = true;
    this.landGroup.add(surround);

    // Grass plot inside fence
    const grass = new THREE.Mesh(
      new THREE.BoxGeometry(b.landW, 0.05, b.landD),
      this.mats.grass
    );
    grass.position.set(b.landCx, gY - 0.02, b.landCz);
    grass.receiveShadow = true;
    this.landGroup.add(grass);

    // Concrete sidewalk strip in front of front fence
    const sidewalk = new THREE.Mesh(
      new THREE.BoxGeometry(b.landW + 22, 0.05, 1.15),
      this.mats.sidewalk
    );
    sidewalk.position.set(b.landCx, gY - 0.015, b.landMaxZ + 0.62);
    sidewalk.receiveShadow = true;
    this.landGroup.add(sidewalk);

    // Asphalt village street in front of house
    const roadW = b.landW + 26;
    const road = new THREE.Mesh(
      new THREE.BoxGeometry(roadW, 0.04, 5.4),
      this.mats.road
    );
    road.position.set(b.landCx, gY - 0.025, b.landMaxZ + 3.88);
    road.receiveShadow = true;
    this.landGroup.add(road);

    // Subtle white dashed center road markings
    const dashMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
    for (let rx = b.landCx - roadW / 2 + 1.5; rx < b.landCx + roadW / 2 - 1.5; rx += 3.2) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.01, 0.12), dashMat);
      dash.position.set(rx, gY + 0.002, b.landMaxZ + 3.88);
      this.landGroup.add(dash);
    }

    // Concrete driveway apron from carport to street
    const carportRoom = state.rooms.find(r => r.roomRole === 'carport');
    if (carportRoom) {
      const apronEndZ = b.landMaxZ + 1.20;
      const apronStartZ = carportRoom.pos.z + carportRoom.size.d / 2 - 0.05;
      const apronD = Math.max(0.5, apronEndZ - apronStartZ);
      const apron = new THREE.Mesh(
        new THREE.BoxGeometry(carportRoom.size.w, 0.055, apronD),
        this.mats.carport
      );
      apron.position.set(
        carportRoom.pos.x,
        gY + 0.008,
        apronStartZ + apronD / 2
      );
      apron.receiveShadow = true;
      this.landGroup.add(apron);
    }

    // Solid Perimeter Walls: Back (-Z), Left (-X), Right (+X)
    const fenceH = 1.75;
    const partyH = isDetached ? fenceH : 2.15;
    const fenceT = 0.14;
    const partyIsRight = !state.mirrored;

    const addSolidWallWithCap = (w, h, d, x, z, mat) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      wall.position.set(x, gY + h / 2, z);
      wall.castShadow = true;
      wall.receiveShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.06, d + 0.04), this.mats.extDark);
      cap.position.set(x, gY + h + 0.03, z);
      this.landGroup.add(wall, cap);
    };

    // Back solid fence (-Z)
    addSolidWallWithCap(b.landW, fenceH, fenceT, b.landCx, b.landMinZ, this.mats.fence);

    // Left solid fence (-X)
    addSolidWallWithCap(
      fenceT,
      (!isDetached && !partyIsRight) ? partyH : fenceH,
      b.landD,
      b.landMinX,
      b.landCz,
      (!isDetached && !partyIsRight) ? this.mats.partyWall : this.mats.fence
    );

    // Right solid fence (+X)
    addSolidWallWithCap(
      fenceT,
      (!isDetached && partyIsRight) ? partyH : fenceH,
      b.landD,
      b.landMaxX,
      b.landCz,
      (!isDetached && partyIsRight) ? this.mats.partyWall : this.mats.fence
    );

    // Front Open Slatted Fence + Sliding Gate (+Z)
    // Aspen/Maple: White Slatted Fence | Supalai Detached: Dark-Brown Open Steel Fence + Green Hedges
    const slatMat = isDetached ? this.mats.brownSteel : this.mats.trimWhite;
    const gateW = isDetached ? 5.30 : 4.90;
    const gateCx = carportRoom ? carportRoom.pos.x : b.landCx + (partyIsRight ? 1.5 : -1.5);
    const gateMinX = Math.max(b.landMinX + 0.35, gateCx - gateW / 2);
    const gateMaxX = Math.min(b.landMaxX - 0.35, gateCx + gateW / 2);

    const addFencePier = (px, h = 1.58) => {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.24, h, 0.24), this.mats.fence);
      pier.position.set(px, gY + h / 2, b.landMaxZ);
      pier.castShadow = true;
      pier.receiveShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.28), this.mats.extDark);
      cap.position.set(px, gY + h + 0.03, b.landMaxZ);
      this.landGroup.add(pier, cap);
    };

    const addSlattedFenceSeg = (x1, x2) => {
      const segW = x2 - x1;
      if (segW < 0.22) return;
      const cx = (x1 + x2) / 2;
      const curbH = 0.34;
      const topY = 1.46;

      // Low concrete plinth base
      const curb = new THREE.Mesh(new THREE.BoxGeometry(segW, curbH, 0.14), this.mats.fence);
      curb.position.set(cx, gY + curbH / 2, b.landMaxZ);
      curb.castShadow = true;
      curb.receiveShadow = true;
      this.landGroup.add(curb);

      // Top & bottom horizontal rails
      const railTop = new THREE.Mesh(new THREE.BoxGeometry(segW, 0.045, 0.05), slatMat);
      railTop.position.set(cx, gY + topY, b.landMaxZ);
      const railBot = new THREE.Mesh(new THREE.BoxGeometry(segW, 0.045, 0.05), slatMat);
      railBot.position.set(cx, gY + curbH + 0.06, b.landMaxZ);
      this.landGroup.add(railTop, railBot);

      // Vertical slats with open air gaps
      const slatH = topY - curbH - 0.04;
      const slatCy = gY + curbH + 0.04 + slatH / 2;
      const spacing = 0.13;
      const count = Math.max(2, Math.floor((segW - 0.14) / spacing));
      for (let i = 0; i <= count; i++) {
        const sx = x1 + 0.08 + (i * (segW - 0.16)) / Math.max(1, count);
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.045, slatH, 0.028), slatMat);
        slat.position.set(sx, slatCy, b.landMaxZ);
        slat.castShadow = true;
        this.landGroup.add(slat);
      }
    };

    // Piers at corners and gate opening
    addFencePier(b.landMinX, 1.62);
    addFencePier(b.landMaxX, 1.62);
    if (gateMinX - b.landMinX > 0.35) addFencePier(gateMinX, 1.56);
    if (b.landMaxX - gateMaxX > 0.35) addFencePier(gateMaxX, 1.56);

    // Slatted fence segments beside gate
    addSlattedFenceSeg(b.landMinX + 0.12, gateMinX - 0.12);
    addSlattedFenceSeg(gateMaxX + 0.12, b.landMaxX - 0.12);

    // Open Slatted Sliding Gate across Carport Entrance
    const openingW = gateMaxX - gateMinX - 0.24;
    if (openingW > 1.0) {
      const gateTrack = new THREE.Mesh(new THREE.BoxGeometry(openingW + 0.4, 0.02, 0.06), this.mats.metalDark);
      gateTrack.position.set((gateMinX + gateMaxX) / 2, gY + 0.03, b.landMaxZ - 0.05);
      this.landGroup.add(gateTrack);

      const leafW = openingW * 0.72;
      const leafH = 1.38;
      const slideToRight = isDetached ? !state.mirrored : partyIsRight;
      const leafX = slideToRight
        ? (gateMinX + 0.12 + leafW / 2)
        : (gateMaxX - 0.12 - leafW / 2);
      const leafZ = b.landMaxZ - 0.06;

      const gTop = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.05, 0.05), slatMat);
      gTop.position.set(leafX, gY + leafH + 0.06, leafZ);
      const gBot = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.06, 0.05), slatMat);
      gBot.position.set(leafX, gY + 0.10, leafZ);
      const gLeft = new THREE.Mesh(new THREE.BoxGeometry(0.05, leafH, 0.05), slatMat);
      gLeft.position.set(leafX - leafW / 2 + 0.025, gY + 0.08 + leafH / 2, leafZ);
      const gRight = new THREE.Mesh(new THREE.BoxGeometry(0.05, leafH, 0.05), slatMat);
      gRight.position.set(leafX + leafW / 2 - 0.025, gY + 0.08 + leafH / 2, leafZ);
      this.landGroup.add(gTop, gBot, gLeft, gRight);

      const gCount = Math.max(4, Math.floor((leafW - 0.12) / 0.13));
      for (let i = 0; i <= gCount; i++) {
        const sx = (leafX - leafW / 2 + 0.08) + (i * (leafW - 0.16)) / gCount;
        const slat = new THREE.Mesh(new THREE.BoxGeometry(0.04, leafH - 0.08, 0.026), slatMat);
        slat.position.set(sx, gY + 0.09 + leafH / 2, leafZ);
        slat.castShadow = true;
        this.landGroup.add(slat);
      }
    }

    // Detached Supalai Landscaping: Green privacy hedges + right-lawn stepping stones
    if (isDetached) {
      const flip = state.mirrored ? -1 : 1;
      // 1. Green hedge line along carport side wall
      const hedgeSideX = state.mirrored ? (b.landMaxX - 0.35) : (b.landMinX + 0.35);
      const sideHedge = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.45, 7.6), this.mats.hedgeGreen);
      sideHedge.position.set(hedgeSideX, gY + 0.725, 5.20);
      sideHedge.castShadow = true;
      sideHedge.receiveShadow = true;
      this.landGroup.add(sideHedge);

      // 2. Green hedges behind front garden fence (lawn side)
      const gardenStartX = state.mirrored ? (b.landMinX + 0.4) : (gateMaxX + 0.35);
      const gardenEndX = state.mirrored ? (gateMinX - 0.35) : (b.landMaxX - 0.4);
      const gHedgeW = gardenEndX - gardenStartX;
      if (gHedgeW > 0.8) {
        const frontHedge = new THREE.Mesh(new THREE.BoxGeometry(gHedgeW, 1.20, 0.55), this.mats.hedgeGreen);
        frontHedge.position.set((gardenStartX + gardenEndX) / 2, gY + 0.60, b.landMaxZ - 0.42);
        frontHedge.castShadow = true;
        this.landGroup.add(frontHedge);
      }

      // 3. Parallel concrete stepping stones connecting carport to Front Living Veranda + side lawn path
      const stoneMat = new THREE.MeshStandardMaterial({ color: 0xdbe0e6, roughness: 0.84 });
      const frontPaverGeo = new THREE.BoxGeometry(0.46, 0.045, 0.92);
      // Parallel pavers from carport right edge across front lawn toward Living veranda
      for (let i = 0; i < 4; i++) {
        const st = new THREE.Mesh(frontPaverGeo, stoneMat);
        st.position.set(flip * (0.25 + i * 0.68), gY + 0.025, 6.25);
        st.receiveShadow = true;
        this.landGroup.add(st);
      }
      // Connecting approach pavers leading straight up to Veranda step
      const stepPaverGeo = new THREE.BoxGeometry(0.95, 0.045, 0.42);
      for (let k = 0; k < 2; k++) {
        const st = new THREE.Mesh(stepPaverGeo, stoneMat);
        st.position.set(flip * 2.10, gY + 0.025, 5.75 - k * 0.52);
        st.receiveShadow = true;
        this.landGroup.add(st);
      }
      // Path along wide right side lawn beside Living & Dining sliding glass doors
      for (let j = 0; j < 7; j++) {
        const st = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.045, 0.68), stoneMat);
        st.position.set(flip * 4.75, gY + 0.025, 3.80 - j * 1.15);
        st.receiveShadow = true;
        this.landGroup.add(st);
      }

      // 4. Real-Site Survey Exterior Details (Preset #4: Supalai 58.2 หน้างานจริง)
      if (meta.realSite) {
        const whiteGravelMat = new THREE.MeshStandardMaterial({ color: 0xedeff2, roughness: 0.94 });
        const blackGravelMat = new THREE.MeshStandardMaterial({ color: 0x2b3038, roughness: 0.96 });
        const beigeTankMat   = new THREE.MeshStandardMaterial({ color: 0xd8c7a9, roughness: 0.55 });
        const pitCoverMat    = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.72, metalness: 0.15 });
        const cduMat         = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.45, metalness: 0.12 });
        const conduitMat     = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.45, metalness: 0.35 });

        // 4a. White gravel strip under front-right stepping stones connecting veranda to right lawn
        const whiteGravelFront = new THREE.Mesh(new THREE.BoxGeometry(3.40, 0.024, 1.35), whiteGravelMat);
        whiteGravelFront.position.set(flip * 1.45, gY + 0.012, 6.22);
        whiteGravelFront.receiveShadow = true;
        const whiteGravelSide = new THREE.Mesh(new THREE.BoxGeometry(1.10, 0.024, 8.20), whiteGravelMat);
        whiteGravelSide.position.set(flip * 4.75, gY + 0.012, 0.35);
        whiteGravelSide.receiveShadow = true;
        this.landGroup.add(whiteGravelFront, whiteGravelSide);

        // 4b. Black gravel strip along back fence behind wash pad & house
        const blackGravelBack = new THREE.Mesh(new THREE.BoxGeometry(b.landW - 0.36, 0.026, 0.85), blackGravelMat);
        blackGravelBack.position.set(b.landCx, gY + 0.013, b.landMinZ + 0.52);
        blackGravelBack.receiveShadow = true;
        this.landGroup.add(blackGravelBack);

        // 4c. Garden water faucet (ก๊อกน้ำสนาม) at back wash pad beside kitchen wall
        const faucetPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 10), conduitMat);
        faucetPipe.position.set(flip * -0.22, gY + 0.31, -4.42);
        const faucetSpout = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.14), this.mats.metalDark);
        faucetSpout.position.set(flip * -0.22, gY + 0.58, -4.50);
        const faucetKnob = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.025, 0.03), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.4 }));
        faucetKnob.position.set(flip * -0.22, gY + 0.63, -4.46);
        this.landGroup.add(faucetPipe, faucetSpout, faucetKnob);

        // 4d. AC Outdoor Condenser Unit (CDU) flush against back-right exterior wall behind Dining
        const cduGroup = new THREE.Group();
        cduGroup.position.set(flip * 2.25, gY, -4.58);
        const cduPad = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.08, 0.50), this.mats.carport);
        cduPad.position.set(0, 0.04, 0);
        const cduBox = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.66, 0.34), cduMat);
        cduBox.position.set(0, 0.41, 0);
        cduBox.castShadow = true;
        cduBox.receiveShadow = true;
        const cduFan = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 18), this.mats.blackSteel);
        cduFan.rotation.x = Math.PI / 2;
        cduFan.position.set(-0.14, 0.42, -0.18);
        cduGroup.add(cduPad, cduBox, cduFan);
        this.landGroup.add(cduGroup);

        // 4e. Beige Water Tank (ถังเก็บน้ำสีเบจ) at back-left corner
        const tankGroup = new THREE.Group();
        tankGroup.position.set(flip * -4.25, gY, -5.35);
        const tankBase = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.10, 1.18), this.mats.carport);
        tankBase.position.set(0, 0.05, 0);
        const tankBody = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.52, 1.55, 22), beigeTankMat);
        tankBody.position.set(0, 0.88, 0);
        tankBody.castShadow = true;
        tankBody.receiveShadow = true;
        const tankTop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.50, 0.22, 22), beigeTankMat);
        tankTop.position.set(0, 1.76, 0);
        const tankLid = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 16), this.mats.extDark);
        tankLid.position.set(0, 1.89, 0);
        tankGroup.add(tankBase, tankBody, tankTop, tankLid);
        this.landGroup.add(tankGroup);

        // 4f. 3 Septic / Inspection Pit Covers (ฝาบ่อพัก/ถังบำบัด 3 ฝา) on back & left grass
        const pitCoords = [
          [flip * -4.35, -3.55],
          [flip * -4.35, -2.05],
          [flip * -3.85, -5.85]
        ];
        const pitGeo = new THREE.CylinderGeometry(0.28, 0.30, 0.045, 20);
        const pitRimGeo = new THREE.CylinderGeometry(0.32, 0.33, 0.03, 20);
        for (const [px, pz] of pitCoords) {
          const rim = new THREE.Mesh(pitRimGeo, this.mats.carport);
          rim.position.set(px, gY + 0.015, pz);
          const lid = new THREE.Mesh(pitGeo, pitCoverMat);
          lid.position.set(px, gY + 0.025, pz);
          lid.receiveShadow = true;
          this.landGroup.add(rim, lid);
        }

        // 4g. Exterior Electrical Box & Conduit Pipes on front-left exterior corner beside carport
        const elecX = flip * -3.56;
        const elecBox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.32), this.mats.trimWhite);
        elecBox.position.set(elecX, 1.48, 4.18);
        elecBox.castShadow = true;
        const elecDoor = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.34, 0.24), this.mats.carport);
        elecDoor.position.set(elecX - flip * 0.065, 1.48, 4.18);
        const conduit1 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 2.55, 8), conduitMat);
        conduit1.position.set(elecX - flip * 0.02, 1.25, 4.08);
        const conduit2 = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.65, 8), conduitMat);
        conduit2.position.set(elecX - flip * 0.02, 0.80, 4.26);
        this.landGroup.add(elecBox, elecDoor, conduit1, conduit2);
      }
    } else {
      // Twin-House Shared Party Wall Line (dashed sky-blue line along attached boundary for Aspen/Maple)
      const partyX = partyIsRight ? b.landMaxX : b.landMinX;
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(partyX, gY + 0.06, b.landMinZ - 0.4),
        new THREE.Vector3(partyX, gY + 0.06, b.landMaxZ + 0.4)
      ]);
      const partyLine = new THREE.Line(
        lineGeo,
        new THREE.LineDashedMaterial({ color: 0x0284c7, dashSize: 0.45, gapSize: 0.22 })
      );
      partyLine.computeLineDistances();
      this.landGroup.add(partyLine);
    }

    // Subtle 1m engineering grid over plot
    const grid = new THREE.GridHelper(Math.max(b.landW, b.landD) + 4, Math.round(Math.max(b.landW, b.landD) + 4), 0x94a3b8, 0xb8c4d0);
    grid.position.set(b.landCx, gY - 0.015, b.landCz);
    grid.material.transparent = true;
    grid.material.opacity = 0.22;
    this.landGroup.add(grid);
  }

  buildRooms(state) {
    for (const room of state.rooms) {
      const group = this.createRoomGroup(room, state);
      const targetParent = room.floor === 2 ? this.floor2Group : this.floor1Group;
      targetParent.add(group);
      this.entityMap.set(room.id, group);
    }

    // Supalai Floor 1 Front Facade Center Dark-Grey Decorative Strip + Wall Sconce Light
    if (state.presetId === 'supalai' || state.presetId === 'supalai_real') {
      const flip = state.mirrored ? -1 : 1;
      const accentGroup = new THREE.Group();
      accentGroup.name = 'SupalaiFrontAccent';
      const panel = new THREE.Mesh(new THREE.BoxGeometry(0.92, ARCH.FLOOR1_CEIL, 0.14), this.mats.extDark);
      panel.position.set(flip * 0.24, ARCH.FLOOR1_CEIL / 2, 4.28);
      panel.castShadow = true;
      panel.receiveShadow = true;
      // Modern up-down architectural wall sconce light on dark grey accent panel
      const sconceBody = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.28, 0.10), this.mats.blackSteel);
      sconceBody.position.set(flip * 0.24, 1.92, 4.38);
      const sconceGlowMat = new THREE.MeshStandardMaterial({
        color: 0xfef3c7,
        emissive: 0xfbbf24,
        emissiveIntensity: 0.9,
        roughness: 0.2
      });
      const glowTop = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.04, 0.08), sconceGlowMat);
      glowTop.position.set(flip * 0.24, 2.07, 4.38);
      const glowBot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.04, 0.08), sconceGlowMat);
      glowBot.position.set(flip * 0.24, 1.77, 4.38);
      accentGroup.add(panel, sconceBody, glowTop, glowBot);
      this.floor1Group.add(accentGroup);
    }
  }

  createRoomGroup(room, state) {
    const group = new THREE.Group();
    group.name = room.id;
    group.position.set(room.pos.x, room.pos.y, room.pos.z);
    group.rotation.y = THREE.MathUtils.degToRad(room.rotY || 0);
    group.userData = {
      selectable: true,
      entityId: room.id,
      entityType: 'room',
      collider: !!room.collider,
      floor: room.floor
    };

    const { w, h, d } = room.size;

    // 1. Floor Slab (skip solid floor over stairwell openings on Floor 2)
    if (
      room.roomRole !== 'stairs_top' &&
      room.roomRole !== 'stairs_straight_top' &&
      room.roomRole !== 'stairs_supalai_top'
    ) {
      const isExtSlab = room.roomRole === 'carport' || room.roomRole === 'veranda' || room.roomRole === 'supalai_veranda' || room.roomRole === 'wash';
      const slabH = room.floor === 2 ? ARCH.SLAB_THICKNESS : (isExtSlab ? 0.10 : 0.14);
      const floorMat = this._makeFloorMat(room.floorStyle, w, d);
      const slab = new THREE.Mesh(new THREE.BoxGeometry(w, slabH, d), floorMat);
      slab.position.set(0, -slabH / 2, 0);
      slab.receiveShadow = true;
      slab.castShadow = room.floor === 2;
      group.add(slab);
    } else if (room.roomRole === 'stairs_top') {
      // Floor 2 U-stairwell perimeter safety railing
      this._buildStairwellRailing(group, w, d, state.mirrored);
    } else if (room.roomRole === 'stairs_straight_top') {
      this._buildStraightStairwellRailing(group, w, d);
    } else if (room.roomRole === 'stairs_supalai_top') {
      this._buildSupalaiStairwellRailing(group, w, d, state.mirrored);
    }

    // 2. Stairs (U-Shaped, Supalai Bump-out L/U, or Straight Wooden Stairs)
    if (room.roomRole === 'stairs') {
      this._buildUStairs(group, w, d, state.mirrored);
    } else if (room.roomRole === 'stairs_supalai') {
      this._buildSupalaiStairs(group, w, d, state.mirrored);
    } else if (room.roomRole === 'stairs_straight') {
      this._buildStraightStairs(group, w, d);
    }

    // 2b. Floor 2 Balcony Railing (Supalai balcony with dark-grey vertical slats + optional grey side privacy screen)
    if (room.roomRole === 'balcony') {
      this._buildBalconyRailing(group, w, d);
      if (room.hasPrivacyScreen) {
        const flip = state.mirrored ? -1 : 1;
        const screenH = 2.45;
        const screenWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, screenH, d), this.mats.extDark);
        screenWall.position.set(flip * (-w / 2 + 0.06), screenH / 2, 0);
        screenWall.castShadow = true;
        screenWall.receiveShadow = true;
        group.add(screenWall);
      }
    }

    // 2c. Raised grey water-retaining curb around cream-tiled wash pad (Real-Site Supalai)
    if (room.roomRole === 'wash' && room.hasCurb) {
      const curbH = 0.09;
      const curbT = 0.08;
      const curbMat = this.mats.slabEdge;
      const backCurb = new THREE.Mesh(new THREE.BoxGeometry(w, curbH, curbT), curbMat);
      backCurb.position.set(0, curbH / 2, -d / 2 + curbT / 2);
      const leftCurb = new THREE.Mesh(new THREE.BoxGeometry(curbT, curbH, d), curbMat);
      leftCurb.position.set(-w / 2 + curbT / 2, curbH / 2, 0);
      const rightCurb = new THREE.Mesh(new THREE.BoxGeometry(curbT, curbH, d), curbMat);
      rightCurb.position.set(w / 2 - curbT / 2, curbH / 2, 0);
      group.add(backCurb, leftCurb, rightCurb);
    }

    // 3. Veranda Columns + Horizontal White Pergola (Aspen/Maple)
    if (room.roomRole === 'veranda') {
      const colH = ARCH.FLOOR1_CEIL - ARCH.VERANDA_Y;
      const postGeo = new THREE.BoxGeometry(0.14, colH, 0.14);
      const p1 = new THREE.Mesh(postGeo, this.mats.extDark);
      p1.position.set(-w / 2 + 0.10, colH / 2, d / 2 - 0.10);
      p1.castShadow = true;
      const p2 = new THREE.Mesh(postGeo, this.mats.extDark);
      p2.position.set(w / 2 - 0.10, colH / 2, d / 2 - 0.10);
      p2.castShadow = true;
      group.add(p1, p2);

      this._buildHorizontalWhitePergola(group, w, d, colH);
    }

    // 4. Walls (North -Z, South +Z, West -X, East +X)
    if (
      room.walls &&
      room.roomRole !== 'carport' &&
      room.roomRole !== 'veranda' &&
      room.roomRole !== 'supalai_veranda' &&
      room.roomRole !== 'wash' &&
      room.roomRole !== 'balcony'
    ) {
      const wallDefs = [
        { side: 'north', len: w, pos: [0, 0, -d / 2], rotY: 0 },
        { side: 'south', len: w, pos: [0, 0,  d / 2], rotY: 0 },
        { side: 'west',  len: d, pos: [-w / 2, 0, 0], rotY: Math.PI / 2 },
        { side: 'east',  len: d, pos: [ w / 2, 0, 0], rotY: Math.PI / 2 }
      ];

      for (const wd of wallDefs) {
        const def = room.walls[wd.side];
        if (!def || def === 'none') continue;
        const kind = typeof def === 'string' ? def : (def.kind || 'int');
        const openings = (typeof def === 'object' && Array.isArray(def.openings)) ? def.openings : [];
        const wallMesh = this._buildWallWithOpenings(wd.len, h, kind, openings, room);
        wallMesh.position.set(wd.pos[0], wd.pos[1], wd.pos[2]);
        wallMesh.rotation.y = wd.rotY;
        group.add(wallMesh);
      }
    }

    // 5. Crisp modern dark facade band along Floor 2 slab edge below Master Bay Window
    if (room.floor === 2 && room.hasBayWindow) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.18, 0.22, 0.18), this.mats.extDark);
      band.position.set(0, -0.10, d / 2 + 0.04);
      group.add(band);
    }

    return group;
  }

  _buildWallWithOpenings(wallLen, wallH, kind, openings, room) {
    const wallGroup = new THREE.Group();
    const thickness = kind === 'ext' ? ARCH.EXT_WALL_T : ARCH.INT_WALL_T;
    const mat = kind === 'ext' ? this.mats.extWall : this.mats.intWall;

    if (!openings || openings.length === 0) {
      const solid = new THREE.Mesh(new THREE.BoxGeometry(wallLen, wallH, thickness), mat);
      solid.position.set(0, wallH / 2, 0);
      solid.castShadow = true;
      solid.receiveShadow = true;
      wallGroup.add(solid);
      return wallGroup;
    }

    // Sort openings left-to-right along local X [-wallLen/2, +wallLen/2]
    const sorted = [...openings].sort((a, b) => (a.offset || 0) - (b.offset || 0));
    let cursor = -wallLen / 2;

    for (const op of sorted) {
      const opW = Math.min(op.width || 0.9, wallLen - 0.16);
      const opH = Math.min(op.height || ARCH.DOOR_HEIGHT, wallH - 0.1);
      const sill = op.sill || 0;
      const cx = THREE.MathUtils.clamp(op.offset || 0, -wallLen / 2 + opW / 2 + 0.04, wallLen / 2 - opW / 2 - 0.04);
      const left = cx - opW / 2;
      const right = cx + opW / 2;

      // Left solid segment before opening
      if (left - cursor > 0.02) {
        const segW = left - cursor;
        const seg = new THREE.Mesh(new THREE.BoxGeometry(segW, wallH, thickness), mat);
        seg.position.set(cursor + segW / 2, wallH / 2, 0);
        seg.castShadow = true;
        seg.receiveShadow = true;
        wallGroup.add(seg);
      }

      // Sill wall below opening
      if (sill > 0.02) {
        const sillMesh = new THREE.Mesh(new THREE.BoxGeometry(opW, sill, thickness), mat);
        sillMesh.position.set(cx, sill / 2, 0);
        sillMesh.castShadow = true;
        sillMesh.receiveShadow = true;
        wallGroup.add(sillMesh);
      }

      // Lintel wall above opening
      const topY = sill + opH;
      if (wallH - topY > 0.02) {
        const lintelH = wallH - topY;
        const lintel = new THREE.Mesh(new THREE.BoxGeometry(opW, lintelH, thickness), mat);
        lintel.position.set(cx, topY + lintelH / 2, 0);
        lintel.castShadow = true;
        lintel.receiveShadow = true;
        wallGroup.add(lintel);
      }

      // Build architectural joinery inside opening
      this._buildOpeningJoinery(wallGroup, op, cx, sill, opW, opH, thickness, room);

      cursor = Math.max(cursor, right);
    }

    // Remaining right solid segment
    if (wallLen / 2 - cursor > 0.02) {
      const segW = wallLen / 2 - cursor;
      const seg = new THREE.Mesh(new THREE.BoxGeometry(segW, wallH, thickness), mat);
      seg.position.set(cursor + segW / 2, wallH / 2, 0);
      seg.castShadow = true;
      seg.receiveShadow = true;
      wallGroup.add(seg);
    }

    return wallGroup;
  }

  _buildOpeningJoinery(parent, op, cx, sill, w, h, thickness, room) {
    const frameT = 0.05;
    const frameD = thickness + 0.03;

    // Frame perimeter (left, right, top, optional bottom)
    const fLeft = new THREE.Mesh(new THREE.BoxGeometry(frameT, h, frameD), this.mats.trimWhite);
    fLeft.position.set(cx - w / 2 + frameT / 2, sill + h / 2, 0);
    const fRight = new THREE.Mesh(new THREE.BoxGeometry(frameT, h, frameD), this.mats.trimWhite);
    fRight.position.set(cx + w / 2 - frameT / 2, sill + h / 2, 0);
    const fTop = new THREE.Mesh(new THREE.BoxGeometry(w, frameT, frameD), this.mats.trimWhite);
    fTop.position.set(cx, sill + h - frameT / 2, 0);
    parent.add(fLeft, fRight, fTop);

    if (op.type === 'window' || op.type === 'sliding') {
      const fBot = new THREE.Mesh(new THREE.BoxGeometry(w, frameT, frameD), this.mats.trimWhite);
      fBot.position.set(cx, sill + frameT / 2, 0);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(w - frameT * 2, h - frameT * 2, 0.02), this.mats.glass);
      glass.position.set(cx, sill + h / 2, 0);
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.035, h - frameT * 2, 0.045), this.mats.trimWhite);
      mullion.position.set(cx, sill + h / 2, 0);
      parent.add(fBot, glass, mullion);

      // Optional real-site curtains / roman blinds
      if (op.curtain) {
        const railY = sill + h + 0.08;
        const rail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.24, 0.03, 0.04), this.mats.metalDark);
        rail.position.set(cx, railY, 0);
        parent.add(rail);

        if (op.curtain === 'pleated_beige_sheer' || op.curtain === 'stair_sheer_beige') {
          const drapeMat = new THREE.MeshStandardMaterial({ color: 0xbcb3a6, roughness: 0.88 });
          const sheerMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.48, roughness: 0.90 });
          const drapeH = op.curtain === 'stair_sheer_beige' ? h + 0.14 : (sill < 0.2 ? h + 0.08 : h + 0.24);
          const drapeCy = railY - drapeH / 2 - 0.02;
          const sideW = Math.min(0.42, w * 0.24);
          const leftDrape = new THREE.Mesh(new THREE.BoxGeometry(sideW, drapeH, 0.07), drapeMat);
          leftDrape.position.set(cx - w / 2 + sideW / 2 - 0.04, drapeCy, 0);
          const rightDrape = new THREE.Mesh(new THREE.BoxGeometry(sideW, drapeH, 0.07), drapeMat);
          rightDrape.position.set(cx + w / 2 - sideW / 2 + 0.04, drapeCy, 0);
          const sheer = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, drapeH - 0.04, 0.02), sheerMat);
          sheer.position.set(cx, drapeCy, 0);
          parent.add(leftDrape, rightDrape, sheer);
        } else if (op.curtain === 'roman_beige' || op.curtain === 'roman_darkgrey') {
          const blindColor = op.curtain === 'roman_darkgrey' ? 0x4b5563 : 0xd6cab8;
          const blindMat = new THREE.MeshStandardMaterial({ color: blindColor, roughness: 0.86 });
          const blindH = Math.min(h * 0.42, 0.58);
          const blind = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, blindH, 0.055), blindMat);
          blind.position.set(cx, sill + h - blindH / 2 + 0.04, 0);
          parent.add(blind);
        }
      }
    } else if (op.type === 'bay') {
      // Projecting Bay Window Box (+Z outward on south wall)
      const proj = 0.42;
      const base = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.12, proj), this.mats.extDark);
      base.position.set(cx, sill - 0.04, proj / 2);
      const roofCap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.12, proj + 0.08), this.mats.extDark);
      roofCap.position.set(cx, sill + h + 0.04, proj / 2);
      const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, h - 0.08, 0.025), this.mats.glass);
      frontGlass.position.set(cx, sill + h / 2, proj - 0.03);
      const sideGlassL = new THREE.Mesh(new THREE.BoxGeometry(0.025, h - 0.08, proj), this.mats.glass);
      sideGlassL.position.set(cx - w / 2 + 0.02, sill + h / 2, proj / 2);
      const sideGlassR = new THREE.Mesh(new THREE.BoxGeometry(0.025, h - 0.08, proj), this.mats.glass);
      sideGlassR.position.set(cx + w / 2 - 0.02, sill + h / 2, proj / 2);
      const postL = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, 0.06), this.mats.trimWhite);
      postL.position.set(cx - w / 2 + 0.03, sill + h / 2, proj - 0.03);
      const postR = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, 0.06), this.mats.trimWhite);
      postR.position.set(cx + w / 2 - 0.03, sill + h / 2, proj - 0.03);
      parent.add(base, roofCap, frontGlass, sideGlassL, sideGlassR, postL, postR);

      if (room && room.hasBaySeat) {
        const cushion = new THREE.Mesh(
          new THREE.BoxGeometry(w - 0.12, 0.10, proj + 0.15),
          new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.85 })
        );
        cushion.position.set(cx, sill + 0.05, proj / 2 - 0.05);
        parent.add(cushion);
      }
    } else if (op.type === 'door') {
      const isCarportDoor = op.label && op.label.includes('โรงรถ');
      const leafMat = op.leafColor === 'white'
        ? this.mats.trimWhite
        : (isCarportDoor ? this.mats.doorAccent : this.mats.doorWood);
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(w - frameT * 2 - 0.02, h - frameT, 0.045), leafMat);
      leaf.position.set(cx, sill + (h - frameT) / 2, 0);
      leaf.castShadow = true;
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.09), this.mats.metalDark);
      handle.position.set(cx + w / 2 - 0.14, sill + 1.0, 0);
      parent.add(leaf, handle);
    } else if (op.type === 'louver') {
      // White louvered Storage 1 door facing Carport
      const back = new THREE.Mesh(new THREE.BoxGeometry(w - 0.08, h - 0.06, 0.04), this.mats.trimWhite);
      back.position.set(cx, sill + h / 2, 0);
      parent.add(back);
      for (let ly = 0.25; ly < h - 0.20; ly += 0.14) {
        const slat = new THREE.Mesh(new THREE.BoxGeometry(w - 0.18, 0.03, 0.06), this.mats.slabEdge);
        slat.position.set(cx, sill + ly, 0.015);
        parent.add(slat);
      }
    }
  }

  _buildHorizontalWhitePergola(group, w, d, colH) {
    // Horizontal white cantilevered pergola at Floor 1 / Floor 2 junction (above Living sliding door, below Master Bay Window)
    const frameW = w + 0.24;
    const frameD = d + 0.14;
    const yMid = colH + 0.08;
    const zCenter = 0.06;

    // Perimeter white beam frame (front, back ledger, left, right)
    const frontBeam = new THREE.Mesh(new THREE.BoxGeometry(frameW, 0.16, 0.09), this.mats.trimWhite);
    frontBeam.position.set(0, yMid, zCenter + frameD / 2 - 0.045);
    frontBeam.castShadow = true;

    const backBeam = new THREE.Mesh(new THREE.BoxGeometry(frameW, 0.16, 0.08), this.mats.trimWhite);
    backBeam.position.set(0, yMid, zCenter - frameD / 2 + 0.04);

    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.16, frameD), this.mats.trimWhite);
    sideL.position.set(-frameW / 2 + 0.045, yMid, zCenter);
    sideL.castShadow = true;

    const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.16, frameD), this.mats.trimWhite);
    sideR.position.set(frameW / 2 - 0.045, yMid, zCenter);
    sideR.castShadow = true;

    group.add(frontBeam, backBeam, sideL, sideR);

    // Evenly spaced horizontal white pergola slats running front-to-back
    const slats = 11;
    const slatGeo = new THREE.BoxGeometry(0.055, 0.10, frameD - 0.14);
    for (let i = 0; i < slats; i++) {
      const sx = -frameW / 2 + 0.20 + (i * (frameW - 0.40)) / (slats - 1);
      const slat = new THREE.Mesh(slatGeo, this.mats.trimWhite);
      slat.position.set(sx, yMid + 0.01, zCenter);
      slat.castShadow = true;
      group.add(slat);
    }

    // Subtle translucent polycarbonate rain cover sheet atop the pergola slats
    const cover = new THREE.Mesh(
      new THREE.BoxGeometry(frameW - 0.06, 0.02, frameD - 0.06),
      new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.26, roughness: 0.15 })
    );
    cover.position.set(0, yMid + 0.085, zCenter);
    group.add(cover);
  }

  _buildUStairs(group, w, d, mirrored) {
    const totalRise = ARCH.FLOOR2_Y; // 2.90m
    const halfRise = totalRise / 2;  // 1.45m
    const stepsPerFlight = 8;
    const stepH = halfRise / stepsPerFlight;
    const flightW = w * 0.46;
    const runLen = d * 0.56;
    const stepD = runLen / stepsPerFlight;
    const dirX = mirrored ? -1 : 1;

    // Lower flight (rises toward +Z or -Z; goes up along +Z on inner side, lands at mid-landing at back/front)
    // Put mid-landing at +X (outer stairwell wall) and flights running along X or Z:
    // Cleanest U-Stair inside 2.05m x 2.00m:
    // Mid-landing along +X side (depth = d, width = 0.85m) at y = 1.45m;
    // Lower flight climbs from -X to landing along +X on -Z half; Upper flight climbs from landing back to -X on +Z half!
    const landW = 0.78;
    const flightRun = w - landW;
    const treadD = flightRun / stepsPerFlight;
    const flightWidthZ = (d - 0.12) / 2;

    // Mid-landing at y = halfRise
    const landing = new THREE.Mesh(new THREE.BoxGeometry(landW, 0.14, d - 0.08), this.mats.stairWood);
    landing.position.set(dirX * (w / 2 - landW / 2), halfRise - 0.07, 0);
    landing.castShadow = true;
    landing.receiveShadow = true;
    group.add(landing);

    // Lower flight (on -Z half, ascending from -dirX toward +dirX)
    for (let i = 0; i < stepsPerFlight; i++) {
      const yTop = (i + 1) * stepH;
      const sx = dirX * (-w / 2 + (i + 0.5) * treadD);
      const step = new THREE.Mesh(new THREE.BoxGeometry(treadD + 0.01, stepH, flightWidthZ), this.mats.stairWood);
      step.position.set(sx, yTop - stepH / 2, -flightWidthZ / 2 - 0.02);
      step.castShadow = true;
      step.receiveShadow = true;
      group.add(step);
    }

    // Upper flight (on +Z half, ascending from landing back toward -dirX to Floor 2)
    for (let i = 0; i < stepsPerFlight; i++) {
      const yTop = halfRise + (i + 1) * stepH;
      const sx = dirX * (w / 2 - landW - (i + 0.5) * treadD);
      const step = new THREE.Mesh(new THREE.BoxGeometry(treadD + 0.01, stepH, flightWidthZ), this.mats.stairWood);
      step.position.set(sx, yTop - stepH / 2, flightWidthZ / 2 + 0.02);
      step.castShadow = true;
      step.receiveShadow = true;
      group.add(step);
    }

    // Storage 2 cabinet enclosure under upper flight & landing
    const storageBox = new THREE.Mesh(new THREE.BoxGeometry(flightRun * 0.75, halfRise - 0.10, flightWidthZ * 0.92), this.mats.intWall);
    storageBox.position.set(dirX * (-w / 2 + flightRun * 0.42), (halfRise - 0.10) / 2, flightWidthZ / 2 + 0.02);
    group.add(storageBox);

    // Modern center steel balustrade rail
    const railPost = new THREE.Mesh(new THREE.BoxGeometry(0.05, totalRise, 0.05), this.mats.metalDark);
    railPost.position.set(dirX * (w / 2 - landW), totalRise / 2, 0);
    group.add(railPost);
  }

  _buildStairwellRailing(group, w, d, mirrored) {
    const railH = 0.95;
    const dirX = mirrored ? -1 : 1;
    // Safety handrail along open stairwell edges on Floor 2
    const bar1 = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.05), this.mats.metalDark);
    bar1.position.set(0, railH, -d / 2 + 0.05);
    const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, d / 2), this.mats.metalDark);
    bar2.position.set(-dirX * (w / 2 - 0.05), railH, -d / 4);
    const glassPanel = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, railH - 0.15, 0.02), this.mats.glass);
    glassPanel.position.set(0, railH / 2, -d / 2 + 0.05);
    group.add(bar1, bar2, glassPanel);
  }

  _buildStraightStairs(group, w, d) {
    // 16-step straight wooden flight climbing from +d/2 (y=0) toward -d/2 (y=2.90m)
    const steps = 16;
    const totalRise = ARCH.FLOOR2_Y;
    const stepH = totalRise / steps;
    const treadD = d / steps;

    for (let i = 0; i < steps; i++) {
      const yTop = (i + 1) * stepH;
      const sz = d / 2 - (i + 0.5) * treadD;
      const step = new THREE.Mesh(new THREE.BoxGeometry(w - 0.06, stepH, treadD + 0.015), this.mats.stairWood);
      step.position.set(0, yTop - stepH / 2, sz);
      step.castShadow = true;
      step.receiveShadow = true;
      group.add(step);
    }

    // Enclosed under-stair storage cabinet tucked under the upper half of the straight flight
    const storD = d * 0.48;
    const storH = totalRise * 0.58;
    const storBox = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, storH, storD), this.mats.intWall);
    storBox.position.set(0, storH / 2, -d / 2 + storD / 2);
    const storDoor = new THREE.Mesh(new THREE.BoxGeometry(0.04, Math.min(1.65, storH - 0.1), 0.72), this.mats.trimWhite);
    storDoor.position.set(-w / 2 + 0.01, Math.min(1.65, storH - 0.1) / 2, -d / 2 + storD * 0.45);
    group.add(storBox, storDoor);

    // Modern dark steel side handrails rising along flight
    const railLen = Math.hypot(d, totalRise);
    const railPitch = Math.atan2(totalRise, d);
    for (const sx of [-w / 2 + 0.04, w / 2 - 0.04]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, railLen), this.mats.metalDark);
      rail.position.set(sx, totalRise / 2 + 0.88, 0);
      rail.rotation.x = railPitch;
      group.add(rail);
    }
  }

  _buildStraightStairwellRailing(group, w, d) {
    const railH = 0.95;
    for (const sx of [-w / 2 + 0.03, w / 2 - 0.03]) {
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.045, d), this.mats.metalDark);
      topBar.position.set(sx, railH, 0);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(0.02, railH - 0.14, d - 0.08), this.mats.glass);
      glass.position.set(sx, railH / 2, 0);
      group.add(topBar, glass);
    }
  }

  _buildSupalaiStairs(group, w, d, mirrored) {
    // Supalai L/U stairs: lower flight climbs westward (-X) on back half (-Z) toward left bump-out,
    // upper flight climbs back eastward (+X) on front half (+Z) to Floor 2 hall,
    // leaving open headroom underneath the upper flight to walk into WC 1.
    const totalRise = ARCH.FLOOR2_Y; // 2.90m
    const lowerSteps = 9;
    const upperSteps = 7;
    const stepH = totalRise / (lowerSteps + upperSteps);
    const midY = lowerSteps * stepH; // ~1.63m
    const dirX = mirrored ? -1 : 1; // +1 = standard (bump-out is on -X), -1 = mirrored (bump-out is on +X)
    const flightW = (d - 0.14) / 2;

    // Lower flight: starts at east (+dirX * w/2) on back half (-Z), climbs westward toward bump-out (-dirX * w/2)
    const lowerRun = w - 0.12;
    const lowerTread = lowerRun / lowerSteps;
    for (let i = 0; i < lowerSteps; i++) {
      const yTop = (i + 1) * stepH;
      const sx = dirX * (w / 2 - 0.06 - (i + 0.5) * lowerTread);
      const step = new THREE.Mesh(new THREE.BoxGeometry(lowerTread + 0.015, stepH, flightW), this.mats.stairWood);
      step.position.set(sx, yTop - stepH / 2, -flightW / 2 - 0.03);
      step.castShadow = true;
      step.receiveShadow = true;
      group.add(step);
    }

    // Small turn landing edge connecting flights at bump-out border (y = midY)
    const turnDeck = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.12, d - 0.08), this.mats.stairWood);
    turnDeck.position.set(dirX * (-w / 2 + 0.22), midY - 0.06, 0);
    turnDeck.castShadow = true;
    turnDeck.receiveShadow = true;
    group.add(turnDeck);

    // Upper flight: climbs eastward from bump-out edge back toward Floor 2 hall on front half (+Z)
    // Open underside provides walking access into WC 1 door!
    const upperRun = w - 0.55;
    const upperTread = upperRun / upperSteps;
    for (let i = 0; i < upperSteps; i++) {
      const yTop = midY + (i + 1) * stepH;
      const sx = dirX * (-w / 2 + 0.45 + (i + 0.5) * upperTread);
      const step = new THREE.Mesh(new THREE.BoxGeometry(upperTread + 0.015, 0.14, flightW), this.mats.stairWood);
      step.position.set(sx, yTop - 0.07, flightW / 2 + 0.03);
      step.castShadow = true;
      step.receiveShadow = true;
      group.add(step);
    }

    // Center dark steel handrail divider between lower and upper flights
    const railPost = new THREE.Mesh(new THREE.BoxGeometry(0.05, totalRise, 0.05), this.mats.metalDark);
    railPost.position.set(dirX * (-w / 2 + 0.48), totalRise / 2, 0);
    const centerBar = new THREE.Mesh(new THREE.BoxGeometry(w - 0.55, 0.045, 0.045), this.mats.metalDark);
    centerBar.position.set(dirX * 0.20, totalRise * 0.65, 0);
    group.add(railPost, centerBar);
  }

  _buildSupalaiStairwellRailing(group, w, d, mirrored) {
    const railH = 0.95;
    const dirX = mirrored ? -1 : 1;
    // Safety handrail along back (-Z) and hall side (+dirX * w/2 on back half)
    const barBack = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.05), this.mats.extDark);
    barBack.position.set(0, railH, -d / 2 + 0.05);
    const barEast = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, d * 0.52), this.mats.extDark);
    barEast.position.set(dirX * (w / 2 - 0.05), railH, -d * 0.24);
    const glassPanel = new THREE.Mesh(new THREE.BoxGeometry(w - 0.1, railH - 0.14, 0.02), this.mats.glass);
    glassPanel.position.set(0, railH / 2, -d / 2 + 0.05);
    group.add(barBack, barEast, glassPanel);
  }

  _buildBalconyRailing(group, w, d) {
    // Dark-grey vertical slatted steel balustrade (ราวกันตกซี่แนวตั้งสีเทาเข้ม) on front, left, and right edges
    const railH = 1.02;
    const addSlattedEdge = (len, x, z, rotY) => {
      const edgeGroup = new THREE.Group();
      edgeGroup.position.set(x, 0, z);
      edgeGroup.rotation.y = rotY;
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.055, 0.055), this.mats.extDark);
      topRail.position.set(0, railH, 0);
      const botRail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.04, 0.04), this.mats.extDark);
      botRail.position.set(0, 0.10, 0);
      edgeGroup.add(topRail, botRail);

      // Corner & structural posts
      const postL = new THREE.Mesh(new THREE.BoxGeometry(0.05, railH, 0.05), this.mats.extDark);
      postL.position.set(-len / 2 + 0.025, railH / 2, 0);
      const postR = new THREE.Mesh(new THREE.BoxGeometry(0.05, railH, 0.05), this.mats.extDark);
      postR.position.set(len / 2 - 0.025, railH / 2, 0);
      edgeGroup.add(postL, postR);

      // Closely-spaced vertical dark-grey balusters
      const slatCount = Math.max(3, Math.floor((len - 0.12) / 0.12));
      const slatH = railH - 0.12;
      const slatCy = 0.10 + slatH / 2;
      const slatGeo = new THREE.BoxGeometry(0.024, slatH, 0.024);
      for (let i = 1; i < slatCount; i++) {
        const sx = -len / 2 + 0.06 + (i * (len - 0.12)) / slatCount;
        const slat = new THREE.Mesh(slatGeo, this.mats.extDark);
        slat.position.set(sx, slatCy, 0);
        slat.castShadow = true;
        edgeGroup.add(slat);
      }
      group.add(edgeGroup);
    };

    addSlattedEdge(w, 0, d / 2 - 0.04, 0);
    addSlattedEdge(d, -w / 2 + 0.04, 0, Math.PI / 2);
    addSlattedEdge(d,  w / 2 - 0.04, 0, Math.PI / 2);
  }

  buildRoof(state) {
    const meta = PRESET_META[state.presetId] || PRESET_META.aspen;
    const rb = meta.roofBox;
    const cr = meta.carportRoof;
    const b = this.computeLandBounds(state);
    const flip = state.mirrored ? -1 : 1;

    // 1. Main House Dark Grey Hip Roof (หลังคาปั้นหยาสีเทาเข้ม มีชายคายื่นรอบด้าน ไม่ลอย/ไม่เกิดช่องว่าง)
    const eave = 0.68;
    const rw = rb.w + eave * 2;
    const rd = rb.d + eave * 2;
    const rh = rb.ridgeH;
    const roofCx = rb.cx * flip;
    const roofCz = rb.cz;
    // Sit baseY 0.04m below Floor 2 ceiling top so roof overlaps wall tops cleanly with zero light gap
    const baseY = ARCH.FLOOR2_CEIL - 0.04;

    // Under-eave soffit & ceiling closure slab (flush inside eaves, below roof slope)
    const soffit = new THREE.Mesh(new THREE.BoxGeometry(rw - 0.04, 0.12, rd - 0.04), this.mats.trimWhite);
    soffit.position.set(roofCx, baseY - 0.06, roofCz);
    soffit.receiveShadow = true;
    this.roofGroup.add(soffit);

    // Crisp slim dark-slate fascia gutter perimeter right below roof slope edge
    const fasciaT = 0.08;
    const fasciaH = 0.15;
    const fasciaY = baseY - 0.06;
    const fFront = new THREE.Mesh(new THREE.BoxGeometry(rw + 0.04, fasciaH, fasciaT), this.mats.extDark);
    fFront.position.set(roofCx, fasciaY, roofCz + rd / 2);
    const fBack = new THREE.Mesh(new THREE.BoxGeometry(rw + 0.04, fasciaH, fasciaT), this.mats.extDark);
    fBack.position.set(roofCx, fasciaY, roofCz - rd / 2);
    const fLeft = new THREE.Mesh(new THREE.BoxGeometry(fasciaT, fasciaH, rd + 0.04), this.mats.extDark);
    fLeft.position.set(roofCx - rw / 2, fasciaY, roofCz);
    const fRight = new THREE.Mesh(new THREE.BoxGeometry(fasciaT, fasciaH, rd + 0.04), this.mats.extDark);
    fRight.position.set(roofCx + rw / 2, fasciaY, roofCz);
    this.roofGroup.add(fFront, fBack, fLeft, fRight);

    // Main Hip Roof Mesh
    const hipGeo = this._createHipRoofGeometry(rw, rd, rh);
    const hipMesh = new THREE.Mesh(hipGeo, this.mats.roofDark);
    hipMesh.position.set(roofCx, baseY, roofCz);
    hipMesh.castShadow = true;
    hipMesh.receiveShadow = true;
    this.roofGroup.add(hipMesh);

    // Crisp Ridge & 4 Diagonal Hip Caps so roof planes stand out sharply in daylight
    const ridgeHalf = Math.max(0.2, Math.abs(rd - rw) / 2);
    const alongZ = rd >= rw;
    const pA = new THREE.Vector3(
      roofCx + (alongZ ? 0 : -ridgeHalf),
      baseY + rh + 0.03,
      roofCz + (alongZ ? -ridgeHalf : 0)
    );
    const pB = new THREE.Vector3(
      roofCx + (alongZ ? 0 : ridgeHalf),
      baseY + rh + 0.03,
      roofCz + (alongZ ? ridgeHalf : 0)
    );
    const addRoofCapBar = (start, end, thickness = 0.09) => {
      const len = start.distanceTo(end);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(thickness, thickness * 0.75, len), this.mats.roofRidge);
      bar.position.copy(start).add(end).multiplyScalar(0.5);
      bar.lookAt(end);
      this.roofGroup.add(bar);
    };
    addRoofCapBar(pA, pB, 0.12);
    const corners = [
      new THREE.Vector3(roofCx - rw / 2, baseY + 0.02, roofCz - rd / 2),
      new THREE.Vector3(roofCx + rw / 2, baseY + 0.02, roofCz - rd / 2),
      new THREE.Vector3(roofCx + rw / 2, baseY + 0.02, roofCz + rd / 2),
      new THREE.Vector3(roofCx - rw / 2, baseY + 0.02, roofCz + rd / 2)
    ];
    if (alongZ) {
      addRoofCapBar(corners[0], pA);
      addRoofCapBar(corners[1], pA);
      addRoofCapBar(corners[2], pB);
      addRoofCapBar(corners[3], pB);
    } else {
      addRoofCapBar(corners[0], pA);
      addRoofCapBar(corners[3], pA);
      addRoofCapBar(corners[1], pB);
      addRoofCapBar(corners[2], pB);
    }

    // 2. Carport Structure: Detached Freestanding Black Steel 4-Post Canopy (Supalai) OR Twin-House Attached Canopy (Aspen/Maple)
    if (meta.freestandingCarport) {
      const fc = meta.freestandingCarport;
      const cpCx = fc.cx * flip;
      const cpCz = fc.cz;
      const cpY = fc.y;
      const colH = cpY - ARCH.CARPORT_Y;
      const colY = ARCH.CARPORT_Y + colH / 2;

      // Perimeter black steel roof beams
      const frameFront = new THREE.Mesh(new THREE.BoxGeometry(fc.w, 0.16, 0.12), this.mats.blackSteel);
      frameFront.position.set(cpCx, cpY, cpCz + fc.d / 2);
      const frameBack = new THREE.Mesh(new THREE.BoxGeometry(fc.w, 0.16, 0.12), this.mats.blackSteel);
      frameBack.position.set(cpCx, cpY, cpCz - fc.d / 2);
      const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, fc.d), this.mats.blackSteel);
      frameL.position.set(cpCx - fc.w / 2, cpY, cpCz);
      const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, fc.d), this.mats.blackSteel);
      frameR.position.set(cpCx + fc.w / 2, cpY, cpCz);
      this.roofGroup.add(frameFront, frameBack, frameL, frameR);

      // Transverse black steel rafters
      const rafters = 6;
      for (let i = 0; i < rafters; i++) {
        const rx = cpCx - fc.w / 2 + 0.35 + (i * (fc.w - 0.70)) / (rafters - 1);
        const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, fc.d - 0.12), this.mats.blackSteel);
        rafter.position.set(rx, cpY + 0.02, cpCz);
        rafter.castShadow = true;
        this.roofGroup.add(rafter);
      }

      // Roof sheet atop black steel frame (white sheet for Real-Site Supalai, smoked dark for Preset #3)
      const sheetMat = fc.roofColor === 'white'
        ? new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.36, metalness: 0.08 })
        : new THREE.MeshStandardMaterial({ color: 0x262d38, roughness: 0.48, metalness: 0.25 });
      const sheet = new THREE.Mesh(
        new THREE.BoxGeometry(fc.w + 0.16, 0.05, fc.d + 0.16),
        sheetMat
      );
      sheet.position.set(cpCx, cpY + 0.10, cpCz);
      sheet.castShadow = true;
      sheet.receiveShadow = true;
      this.roofGroup.add(sheet);

      // 4 Freestanding Matte-Black Steel Columns anchored to tiled carport pad
      const postGeo = new THREE.BoxGeometry(0.14, colH, 0.14);
      const basePlateGeo = new THREE.BoxGeometry(0.24, 0.06, 0.24);
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const px = cpCx + sx * (fc.w / 2 - 0.14);
          const pz = cpCz + sz * (fc.d / 2 - 0.22);
          const post = new THREE.Mesh(postGeo, this.mats.blackSteel);
          post.position.set(px, colY, pz);
          post.castShadow = true;
          const plate = new THREE.Mesh(basePlateGeo, this.mats.blackSteel);
          plate.position.set(px, ARCH.CARPORT_Y + 0.03, pz);
          this.roofGroup.add(post, plate);
        }
      }

      // Middle-Left Bump-out Roof Cap (above WC 1 & F2 Stair Landing bay)
      if (meta.bumpoutRoof) {
        const br = meta.bumpoutRoof;
        const bCx = br.cx * flip;
        const bw = br.w + 0.55;
        const bd = br.d + 0.70;
        const bSoffit = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.12, bd), this.mats.trimWhite);
        bSoffit.position.set(bCx, baseY - 0.06, br.cz);
        const bRoofGeo = this._createHipRoofGeometry(bw + 0.06, bd + 0.06, 0.85);
        const bRoof = new THREE.Mesh(bRoofGeo, this.mats.roofDark);
        bRoof.position.set(bCx, baseY, br.cz);
        bRoof.castShadow = true;
        bRoof.receiveShadow = true;
        this.roofGroup.add(bSoffit, bRoof);
      }

      // Subtle modern Supalai dark-grey horizontal decorative trim band between Floor 1 and Floor 2 on front facade
      const decoBand = new THREE.Mesh(new THREE.BoxGeometry(rb.w + 0.14, 0.24, 0.12), this.mats.extDark);
      decoBand.position.set(roofCx, ARCH.FLOOR2_Y - 0.10, rb.cz + rb.d / 2 + 0.04);
      this.roofGroup.add(decoBand);
      return;
    }

    if (!cr) return;

    // 2. Twin-House Carport Canopy + WC 1 Roof + Structural Beams & Columns tied to Twin-House Party Wall
    const partyX = state.mirrored ? b.landMinX : b.landMaxX;
    const xInner = cr.minX * flip;      // Living/Carport wall edge
    const xF2Edge = cr.f2EdgeX * flip;  // Outer side wall of Floor 2 Walk-in / Bed 2
    const xOuter = partyX;              // Tied directly to twin-house party wall!

    const spanFullMinX = Math.min(xInner, xOuter);
    const spanFullMaxX = Math.max(xInner, xOuter);
    const fullW = spanFullMaxX - spanFullMinX;
    const fullCx = (spanFullMinX + spanFullMaxX) / 2;

    const wingMinX = Math.min(xF2Edge, xOuter);
    const wingMaxX = Math.max(xF2Edge, xOuter);
    const wingW = wingMaxX - wingMinX;
    const wingCx = (wingMinX + wingMaxX) / 2;

    const f2FrontZ = rb.cz + rb.d / 2 - 0.15; // Where Floor 2 front overhang meets carport canopy
    const roofY = cr.y;

    // 2a. Right-wing lower roof slab covering WC 1 + open side bay of Carport (from WC1 back to Carport front)
    const wingD = cr.maxZ - cr.minZ;
    const wingCz = (cr.minZ + cr.maxZ) / 2;
    const wingCanopy = new THREE.Mesh(new THREE.BoxGeometry(wingW + 0.12, 0.16, wingD), this.mats.roofDark);
    wingCanopy.position.set(wingCx, roofY, wingCz);
    wingCanopy.castShadow = true;
    wingCanopy.receiveShadow = true;
    this.roofGroup.add(wingCanopy);

    // 2b. Front Carport Canopy extension ahead of Floor 2 Walk-in/Bed 2 covering both parking bays fully
    const frontApronD = Math.max(0.6, cr.maxZ - f2FrontZ);
    const frontApronCz = f2FrontZ + frontApronD / 2;
    const frontCanopy = new THREE.Mesh(new THREE.BoxGeometry(fullW + 0.10, 0.16, frontApronD), this.mats.roofDark);
    frontCanopy.position.set(fullCx, roofY, frontApronCz);
    frontCanopy.castShadow = true;
    frontCanopy.receiveShadow = true;
    this.roofGroup.add(frontCanopy);

    // Crisp white under-soffit on front carport canopy so carport interior stays bright
    const cpSoffit = new THREE.Mesh(new THREE.BoxGeometry(fullW - 0.08, 0.04, frontApronD - 0.12), this.mats.trimWhite);
    cpSoffit.position.set(fullCx, roofY - 0.09, frontApronCz);
    this.roofGroup.add(cpSoffit);

    // 2c. Full-width Front Structural Fascia Beam tying Living side across Carport into the Party Wall
    const frontBeam = new THREE.Mesh(new THREE.BoxGeometry(fullW + 0.14, 0.24, 0.16), this.mats.extDark);
    frontBeam.position.set(fullCx, roofY - 0.02, cr.maxZ);
    frontBeam.castShadow = true;
    this.roofGroup.add(frontBeam);

    // Subtle white trim accent stripe along front carport beam
    const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(fullW + 0.16, 0.05, 0.18), this.mats.trimWhite);
    frontTrim.position.set(fullCx, roofY + 0.08, cr.maxZ);
    this.roofGroup.add(frontTrim);

    // 2d. Transverse Tie Beams & Longitudinal Party-Wall Beam connecting house cleanly to the party wall
    const tieZs = [cr.maxZ - 0.14, 3.30, 0.75];
    for (const tz of tieZs) {
      const tieBeam = new THREE.Mesh(new THREE.BoxGeometry(fullW, 0.20, 0.14), this.mats.extDark);
      tieBeam.position.set(fullCx, roofY - 0.14, tz);
      tieBeam.castShadow = true;
      this.roofGroup.add(tieBeam);
    }

    // Longitudinal side beam running along the twin-house party wall edge
    const partyBeam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, wingD + 0.10), this.mats.extDark);
    partyBeam.position.set(xOuter - flip * 0.12, roofY - 0.08, wingCz);
    partyBeam.castShadow = true;
    this.roofGroup.add(partyBeam);

    // 2e. Solid Architectural Carport Columns along Twin-House Party Wall + Front-Inner Corner
    const colH = roofY - 0.12 - ARCH.CARPORT_Y;
    const colY = ARCH.CARPORT_Y + colH / 2;
    const colGeo = new THREE.BoxGeometry(0.18, colH, 0.18);
    const plinthGeo = new THREE.BoxGeometry(0.24, 0.22, 0.24);

    const addColumn = (cx, cz) => {
      const col = new THREE.Mesh(colGeo, this.mats.extDark);
      col.position.set(cx, colY, cz);
      col.castShadow = true;
      col.receiveShadow = true;
      const plinth = new THREE.Mesh(plinthGeo, this.mats.trimWhite);
      plinth.position.set(cx, ARCH.CARPORT_Y + 0.11, cz);
      this.roofGroup.add(col, plinth);
    };

    // 3 structural columns anchored along the party-wall side
    for (const cz of [cr.maxZ - 0.14, 3.30, 0.75]) {
      addColumn(xOuter - flip * 0.14, cz);
    }
    // 1 front-inner carport corner column supporting the wide front beam
    addColumn(xInner + flip * 0.10, cr.maxZ - 0.14);

    // 3. Maple Living front projection closure slab between Living (+4.30) and Master (+3.75)
    if (state.presetId === 'maple') {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(3.25, 0.16, 0.65), this.mats.extDark);
      cap.position.set(-2.60 * flip, ARCH.FLOOR1_CEIL + 0.08, 4.02);
      cap.castShadow = true;
      cap.receiveShadow = true;
      this.roofGroup.add(cap);
    }
  }

  _createHipRoofGeometry(w, d, h) {
    const hw = w / 2;
    const hd = d / 2;
    const ridgeHalf = Math.max(0.2, Math.abs(d - w) / 2);
    const alongZ = d >= w;

    // 4 base corners + 2 ridge endpoints
    const v = [
      [-hw, 0, -hd], // 0: back-left
      [ hw, 0, -hd], // 1: back-right
      [ hw, 0,  hd], // 2: front-right
      [-hw, 0,  hd], // 3: front-left
      alongZ ? [0, h, -ridgeHalf] : [-ridgeHalf, h, 0], // 4: ridge A
      alongZ ? [0, h,  ridgeHalf] : [ ridgeHalf, h, 0]  // 5: ridge B
    ];

    const tris = alongZ
      ? [
          0, 4, 1,       // back hip
          1, 4, 5, 1, 5, 2, // right slope
          2, 5, 3,       // front hip
          3, 5, 4, 3, 4, 0, // left slope
          0, 1, 2, 0, 2, 3  // bottom soffit
        ]
      : [
          0, 4, 3,
          0, 1, 5, 0, 5, 4,
          1, 2, 5,
          3, 4, 5, 3, 5, 2,
          0, 1, 2, 0, 2, 3
        ];

    const positions = [];
    for (const idx of tris) {
      positions.push(v[idx][0], v[idx][1], v[idx][2]);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.computeVertexNormals();
    return geo;
  }

  buildExtensions(state) {
    for (const ext of state.extensions) {
      const group = this.createExtensionGroup(ext);
      this.extensionsGroup.add(group);
      this.entityMap.set(ext.id, group);
    }
  }

  createExtensionGroup(ext) {
    const group = new THREE.Group();
    group.name = ext.id;
    group.position.set(ext.pos.x, ext.pos.y, ext.pos.z);
    group.rotation.y = THREE.MathUtils.degToRad(ext.rotY || 0);
    group.userData = {
      selectable: true,
      entityId: ext.id,
      entityType: 'extension',
      collider: !!ext.collider,
      floor: ext.floor
    };

    const { w, h, d } = ext.size;
    const mat = new THREE.MeshStandardMaterial({ color: ext.color || '#e2dfd7', roughness: 0.72 });
    this._registerXray(mat);

    if (ext.subtype === 'ext_roof') {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      slab.position.set(0, h / 2, 0);
      slab.castShadow = true;
      slab.receiveShadow = true;
      group.add(slab);

      const postH = Math.max(0.5, ext.pos.y - ARCH.GROUND_Y);
      const postGeo = new THREE.BoxGeometry(0.12, postH, 0.12);
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const p = new THREE.Mesh(postGeo, this.mats.metalDark);
          p.position.set(sx * (w / 2 - 0.12), -postH / 2, sz * (d / 2 - 0.12));
          group.add(p);
        }
      }
    } else if (ext.subtype === 'ext_wall') {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      wall.position.set(0, h / 2, 0);
      wall.castShadow = true;
      wall.receiveShadow = true;
      group.add(wall);
    } else {
      // Extension Room (floor + 3.5 walls + roof + front glass window)
      const t = 0.12;
      const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), this.mats.carport);
      floor.position.set(0, 0.06, 0);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.12, d + 0.16), this.mats.roofDark);
      roof.position.set(0, h - 0.06, 0);
      const backW = new THREE.Mesh(new THREE.BoxGeometry(w, h, t), mat);
      backW.position.set(0, h / 2, -d / 2 + t / 2);
      const leftW = new THREE.Mesh(new THREE.BoxGeometry(t, h, d), mat);
      leftW.position.set(-w / 2 + t / 2, h / 2, 0);
      const rightW = new THREE.Mesh(new THREE.BoxGeometry(t, h, d), mat);
      rightW.position.set(w / 2 - t / 2, h / 2, 0);
      const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, h * 0.78, 0.04), this.mats.glass);
      frontGlass.position.set(0, h * 0.45, d / 2 - 0.04);
      group.add(floor, roof, backW, leftW, rightW, frontGlass);
    }

    return group;
  }

  buildFurniture(state) {
    for (const item of state.furniture) {
      const group = this.createFurnitureGroup(item);
      this.furnitureGroup.add(group);
      this.entityMap.set(item.id, group);
    }
  }

  createFurnitureGroup(item) {
    const group = new THREE.Group();
    group.name = item.id;
    group.position.set(item.pos.x, item.pos.y, item.pos.z);
    group.rotation.y = THREE.MathUtils.degToRad(item.rotY || 0);
    group.userData = {
      selectable: true,
      entityId: item.id,
      entityType: 'furniture',
      collider: !!item.collider,
      floor: item.floor
    };

    const { w, h, d } = item.size;
    const baseMat = new THREE.MeshStandardMaterial({ color: item.color || '#64748b', roughness: 0.65 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55 });
    const lightMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.7 });

    const addBox = (bw, bh, bd, x, y, z, mat = baseMat) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), mat);
      m.position.set(x, y, z);
      m.castShadow = true;
      m.receiveShadow = true;
      group.add(m);
      return m;
    };

    switch (item.subtype) {
      case 'bed': {
        const frameMat = item.frameColor
          ? new THREE.MeshStandardMaterial({ color: item.frameColor, roughness: 0.55 })
          : darkMat;
        const headMat = item.headboardColor
          ? new THREE.MeshStandardMaterial({ color: item.headboardColor, roughness: 0.72 })
          : darkMat;
        addBox(w, h * 0.30, d, 0, h * 0.15, 0, frameMat); // frame
        addBox(w * 0.96, h * 0.28, d * 0.94, 0, h * 0.42, 0.02, lightMat); // mattress
        addBox(w * 0.96, h * 0.22, d * 0.62, 0, h * 0.48, d * 0.14, baseMat); // duvet
        addBox(w, h, 0.12, 0, h / 2, -d / 2 + 0.06, headMat); // headboard
        addBox(w * 0.38, 0.14, 0.38, -w * 0.23, h * 0.62, -d / 2 + 0.34, lightMat); // pillow L
        addBox(w * 0.38, 0.14, 0.38,  w * 0.23, h * 0.62, -d / 2 + 0.34, lightMat); // pillow R
        break;
      }
      case 'sofa_l': {
        const seatH = h * 0.48;
        addBox(w, seatH, d * 0.54, 0, seatH / 2, -d / 2 + d * 0.27, baseMat);
        addBox(w, h * 0.55, 0.20, 0, seatH + h * 0.22, -d / 2 + 0.10, baseMat); // backrest
        addBox(w * 0.38, seatH, d * 0.46, -w / 2 + w * 0.19, seatH / 2, d / 2 - d * 0.23, baseMat); // L chaise
        addBox(0.16, h * 0.68, d, -w / 2 + 0.08, h * 0.34, 0, darkMat);
        addBox(0.16, h * 0.68, d * 0.54, w / 2 - 0.08, h * 0.34, -d / 2 + d * 0.27, darkMat);
        break;
      }
      case 'sofa': {
        const seatH = h * 0.48;
        addBox(w, seatH, d, 0, seatH / 2, 0, baseMat);
        addBox(w, h * 0.55, 0.20, 0, seatH + h * 0.22, -d / 2 + 0.10, baseMat);
        addBox(0.16, h * 0.68, d, -w / 2 + 0.08, h * 0.34, 0, darkMat);
        addBox(0.16, h * 0.68, d,  w / 2 - 0.08, h * 0.34, 0, darkMat);
        break;
      }
      case 'tv_console': {
        addBox(w, h * 0.34, d, 0, h * 0.17, 0, baseMat); // cabinet
        addBox(w * 0.82, h * 0.56, 0.05, 0, h * 0.68, 0, new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.4 })); // TV screen
        addBox(w * 0.26, 0.06, 0.20, 0, h * 0.37, 0, darkMat); // stand
        break;
      }
      case 'desk':
      case 'dining': {
        addBox(w, 0.06, d, 0, h - 0.03, 0, baseMat); // top
        for (const sx of [-1, 1]) {
          for (const sz of [-1, 1]) {
            addBox(0.06, h - 0.06, 0.06, sx * (w / 2 - 0.08), (h - 0.06) / 2, sz * (d / 2 - 0.08), darkMat);
          }
        }
        if (item.subtype === 'desk') {
          addBox(0.62, 0.38, 0.04, 0, h + 0.26, -d * 0.26, darkMat); // monitor
          addBox(0.46, 0.44, 0.46, 0, 0.22, d * 0.62, darkMat); // chair
        } else {
          // 4 or 6 dining chairs depending on table length
          const chairOffsets = w >= 1.75 ? [-w * 0.34, 0, w * 0.34] : [-w * 0.26, w * 0.26];
          for (const cx of chairOffsets) {
            addBox(0.42, 0.44, 0.40, cx, 0.22, -d / 2 - 0.18, darkMat);
            addBox(0.42, 0.44, 0.40, cx, 0.22,  d / 2 + 0.18, darkMat);
          }
        }
        break;
      }
      case 'kitchen_counter': {
        addBox(w, h - 0.05, d, 0, (h - 0.05) / 2, 0, baseMat);
        addBox(w + 0.02, 0.05, d + 0.02, 0, h - 0.025, 0, darkMat); // stone countertop
        addBox(0.55, 0.03, 0.42, -w * 0.24, h + 0.015, 0, new THREE.MeshStandardMaterial({ color: 0x0f172a })); // stove
        addBox(0.52, 0.03, 0.40,  w * 0.24, h + 0.015, 0, new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6 })); // sink
        addBox(w, 0.65, 0.34, 0, h + 1.05, -d / 2 + 0.17, baseMat); // overhead cabinets
        break;
      }
      case 'fridge': {
        addBox(w, h, d, 0, h / 2, 0, baseMat);
        addBox(w + 0.01, 0.02, 0.02, 0, h * 0.62, d / 2, darkMat);
        addBox(0.03, 0.38, 0.04, w * 0.36, h * 0.78, d / 2 + 0.02, darkMat);
        addBox(0.03, 0.48, 0.04, w * 0.36, h * 0.36, d / 2 + 0.02, darkMat);
        break;
      }
      case 'washer': {
        addBox(w, h, d, 0, h / 2, 0, baseMat);
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.30, w * 0.30, 0.05, 20), darkMat);
        drum.rotation.x = Math.PI / 2;
        drum.position.set(0, h * 0.48, d / 2 + 0.01);
        group.add(drum);
        break;
      }
      case 'toilet': {
        addBox(w * 0.85, h, d * 0.32, 0, h / 2, -d * 0.34, lightMat); // cistern
        addBox(w * 0.78, h * 0.52, d * 0.68, 0, h * 0.26, d * 0.14, lightMat); // bowl
        break;
      }
      case 'sink_vanity': {
        addBox(w, h * 0.92, d, 0, h * 0.46, 0, baseMat);
        addBox(w * 0.84, 0.65, 0.03, 0, h + 0.55, -d / 2 + 0.03, this.mats.glass); // mirror
        break;
      }
      case 'shower': {
        const glassWall = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.03), this.mats.glass);
        glassWall.position.set(0, h / 2, d / 2);
        const tray = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, d), lightMat);
        tray.position.set(0, 0.025, 0);
        group.add(glassWall, tray);
        break;
      }
      case 'wardrobe': {
        addBox(w, h, d, 0, h / 2, 0, baseMat);
        addBox(0.02, h - 0.1, 0.02, 0, h / 2, d / 2 + 0.01, darkMat);
        break;
      }
      case 'wardrobe_sliding': {
        const woodAccent = new THREE.MeshStandardMaterial({ color: 0xb9946e, roughness: 0.55 });
        addBox(w, h, d * 0.92, 0, h / 2, -d * 0.04, baseMat); // main carcass
        addBox(w * 0.49, h - 0.06, 0.03, -w * 0.245, h / 2, d / 2 - 0.02, lightMat); // white sliding door
        addBox(w * 0.49, h - 0.06, 0.03,  w * 0.245, h / 2, d / 2 - 0.04, woodAccent); // warm wood sliding door
        addBox(0.025, h - 0.08, 0.04, 0, h / 2, d / 2, darkMat); // center track line
        break;
      }
      case 'drawer_console': {
        addBox(w, h, d, 0, h / 2, 0, baseMat);
        for (const frac of [0.28, 0.54, 0.80]) {
          addBox(w * 0.88, 0.02, 0.02, 0, h * frac, d / 2 + 0.01, darkMat);
          addBox(0.18, 0.025, 0.03, 0, h * (frac - 0.08), d / 2 + 0.015, darkMat);
        }
        break;
      }
      case 'pendant_lights': {
        // Ceiling canopy bar + 3 suspension cords + 3 warm glowing dining pendant shades
        const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 0.65, roughness: 0.25 });
        addBox(w * 0.92, 0.04, 0.08, 0, h - 0.02, 0, darkMat);
        for (const ox of [-w * 0.34, 0, w * 0.34]) {
          const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, h - 0.22, 6), darkMat);
          cord.position.set(ox, h * 0.55, 0);
          const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, 0.16, 14), darkMat);
          shade.position.set(ox, 0.14, 0);
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), bulbMat);
          bulb.position.set(ox, 0.06, 0);
          group.add(cord, shade, bulb);
        }
        break;
      }
      case 'ac': {
        addBox(w, h, d, 0, h / 2, 0, lightMat);
        addBox(w * 0.88, 0.045, 0.03, 0, h * 0.25, d / 2 + 0.005, darkMat); // air vent bar
        break;
      }
      case 'vanity': {
        addBox(w, 0.74, d, 0, 0.37, 0, baseMat);
        addBox(w * 0.72, 0.65, 0.04, 0, 1.12, -d / 2 + 0.04, this.mats.glass);
        break;
      }
      case 'car': {
        const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85 });
        const bodyH = h * 0.46;
        addBox(w, bodyH, d, 0, 0.24 + bodyH / 2, 0, baseMat); // lower body
        addBox(w * 0.84, h * 0.38, d * 0.52, 0, 0.24 + bodyH + h * 0.17, -d * 0.05, baseMat); // cabin
        addBox(w * 0.85, h * 0.30, d * 0.46, 0, 0.24 + bodyH + h * 0.17, -d * 0.05, this.mats.glass); // windows
        const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 16);
        for (const wx of [-w / 2 + 0.06, w / 2 - 0.06]) {
          for (const wz of [-d * 0.31, d * 0.31]) {
            const wh = new THREE.Mesh(wheelGeo, wheelMat);
            wh.rotation.z = Math.PI / 2;
            wh.position.set(wx, 0.32, wz);
            group.add(wh);
          }
        }
        break;
      }
      case 'fan': {
        const base = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.45, w * 0.48, 0.06, 16), darkMat);
        base.position.set(0, 0.03, 0);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, h * 0.72, 10), darkMat);
        pole.position.set(0, h * 0.38, 0);
        const head = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.45, w * 0.45, 0.12, 18), baseMat);
        head.rotation.x = Math.PI / 2;
        head.position.set(0, h * 0.80, 0);
        group.add(base, pole, head);
        break;
      }
      case 'kitchen_counter_real': {
        const blackStone = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.28, metalness: 0.15 });
        const greyWood   = new THREE.MeshStandardMaterial({ color: 0x8f9499, roughness: 0.60 });
        const chromeMat  = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.72 });
        addBox(w, h - 0.05, d, 0, (h - 0.05) / 2, 0, greyWood); // grey wood-grain base cabinets
        addBox(w + 0.02, 0.05, d + 0.02, 0, h - 0.025, 0, blackStone); // black stone countertop
        // Cabinet door seam grooves
        const doors = Math.max(3, Math.round(w / 0.52));
        for (let i = 1; i < doors; i++) {
          const dx = -w / 2 + (i * w) / doors;
          addBox(0.015, h - 0.12, 0.02, dx, (h - 0.05) / 2, d / 2 + 0.005, darkMat);
        }
        if (item.hasAppliances) {
          // Built-in 2-burner gas stove + stainless sink
          addBox(0.62, 0.03, 0.42, -w * 0.24, h + 0.015, 0, blackStone);
          addBox(0.56, 0.03, 0.42,  w * 0.24, h + 0.015, 0, chromeMat);
          const tap = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.26, 8), chromeMat);
          tap.position.set(w * 0.24, h + 0.14, -d * 0.28);
          group.add(tap);
        }
        if (item.hasHood) {
          // Range hood above built-in gas stove
          addBox(0.68, 0.16, 0.46, -w * 0.24, h + 0.80, -d / 2 + 0.24, chromeMat);
          addBox(0.24, 0.76, 0.24, -w * 0.24, h + 1.24, -d / 2 + 0.14, chromeMat);
        }
        if (item.hasOverhead) {
          if (item.hasHood) {
            // Overhead cabinets beside range hood
            const sideW = w * 0.46;
            addBox(sideW, 0.68, 0.34, w * 0.25, h + 1.12, -d / 2 + 0.17, greyWood);
          } else {
            addBox(w, 0.68, 0.34, 0, h + 1.12, -d / 2 + 0.17, greyWood);
          }
        }
        break;
      }
      case 'shower_open_dark': {
        // Dark brown wet-zone floor + mosaic accent wall (no glass partition — WC 1 real site)
        const darkBrown = new THREE.MeshStandardMaterial({ color: 0x4a3528, roughness: 0.62 });
        const mosaicMat = new THREE.MeshStandardMaterial({ color: 0x7c6a5c, roughness: 0.55 });
        const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdbe4ee, roughness: 0.22, metalness: 0.78 });
        addBox(w, 0.04, d, 0, 0.02, 0, darkBrown);
        addBox(w, h, 0.03, 0, h / 2, -d / 2 + 0.02, mosaicMat);
        const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.05, 8), chromeMat);
        riser.position.set(0, 1.48, -d / 2 + 0.08);
        const head = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.025, 14), chromeMat);
        head.position.set(0, 1.98, -d / 2 + 0.24);
        group.add(riser, head);
        break;
      }
      case 'shower_sliding': {
        // Dark-grey wet-zone floor + 2-panel sliding glass shower partition with dark-grey frame (WC 2 & WC 3)
        const wetGrey   = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.60 });
        const chromeMat = new THREE.MeshStandardMaterial({ color: 0xdbe4ee, roughness: 0.22, metalness: 0.78 });
        addBox(w, 0.05, d, 0, 0.025, 0, wetGrey);
        // Sliding glass panels + top/bottom aluminum track + vertical mullions
        const glass1 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.52, h - 0.08, 0.025), this.mats.glass);
        glass1.position.set(-w * 0.24, h / 2, d / 2 - 0.02);
        const glass2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.52, h - 0.08, 0.025), this.mats.glass);
        glass2.position.set( w * 0.24, h / 2, d / 2 + 0.015);
        addBox(w, 0.045, 0.05, 0, h - 0.02, d / 2, this.mats.extDark);
        addBox(w, 0.04,  0.05, 0, 0.06,     d / 2, this.mats.extDark);
        addBox(0.04, h,  0.05, -w / 2 + 0.02, h / 2, d / 2, this.mats.extDark);
        addBox(0.04, h,  0.05,  w / 2 - 0.02, h / 2, d / 2, this.mats.extDark);
        const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.05, 8), chromeMat);
        riser.position.set(0, 1.48, -d / 2 + 0.08);
        group.add(glass1, glass2, riser);
        break;
      }
      case 'breaker_box': {
        addBox(w, h, d, 0, h / 2, 0, lightMat);
        addBox(w * 0.86, h * 0.78, 0.02, 0, h / 2, d / 2 + 0.006, this.mats.carport);
        addBox(w * 0.65, 0.035, 0.025, 0, h * 0.72, d / 2 + 0.012, darkMat);
        break;
      }
      case 'outlet_panel_4': {
        addBox(w, h, d, 0, h / 2, 0, lightMat);
        for (let i = 0; i < 4; i++) {
          const sx = -w * 0.34 + (i * w * 0.68) / 3;
          addBox(0.045, h * 0.48, 0.015, sx, h / 2, d / 2 + 0.008, darkMat);
        }
        break;
      }
      default: {
        addBox(w, h, d, 0, h / 2, 0, baseMat);
      }
    }

    return group;
  }

  _buildAvatar() {
    // 1.65m Reference Human Scale Mannequin
    const matBody = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.45, transparent: true, opacity: 0.86 });
    const matHead = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.4 });
    const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.82, 12), matBody);
    legs.position.set(0, 0.41, 0);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.56, 12), matBody);
    torso.position.set(0, 1.10, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 14), matHead);
    head.position.set(0, 1.53, 0); // top of head = 1.53 + 0.12 = 1.65m!
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.20, 0.24, 24),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.02;
    this.avatarGroup.add(legs, torso, head, ring);
  }

  setAvatarVisible(visible) {
    this.showAvatar = visible;
    this.avatarGroup.visible = visible && this.viewMode !== 'walk';
  }

  /**
   * Switch View Mode: full | no-roof | floor1 | floor2 | xray | walk
   */
  applyViewMode(mode) {
    this.viewMode = mode;

    // Reset X-Ray materials first
    for (const t of this.xrayTargets) {
      t.mat.opacity = t.origOpacity;
      t.mat.transparent = t.origTransparent;
      t.mat.depthWrite = t.origDepthWrite;
      t.mat.needsUpdate = true;
    }

    this.floor1Group.visible = true;
    this.floor2Group.visible = true;
    this.roofGroup.visible = true;
    this.avatarGroup.visible = this.showAvatar && mode !== 'walk';

    // Filter furniture & extensions visibility by floor mode
    const filterByFloor = (grp, maxFloor, minFloor = 0) => {
      for (const child of grp.children) {
        const fl = child.userData.floor ?? 1;
        child.visible = fl >= minFloor && fl <= maxFloor;
      }
    };

    filterByFloor(this.furnitureGroup, 2, 0);
    filterByFloor(this.extensionsGroup, 2, 0);

    if (mode === 'no-roof') {
      this.roofGroup.visible = false;
    } else if (mode === 'floor1') {
      this.roofGroup.visible = false;
      this.floor2Group.visible = false;
      filterByFloor(this.furnitureGroup, 1, 0);
      filterByFloor(this.extensionsGroup, 1, 0);
    } else if (mode === 'floor2') {
      this.roofGroup.visible = false;
      this.floor1Group.visible = true;
      filterByFloor(this.furnitureGroup, 2, 2);
      filterByFloor(this.extensionsGroup, 2, 2);
    } else if (mode === 'xray') {
      this.roofGroup.visible = false;
      for (const t of this.xrayTargets) {
        t.mat.transparent = true;
        t.mat.opacity = 0.16;
        t.mat.depthWrite = false;
        t.mat.needsUpdate = true;
      }
    }
  }

  /**
   * Collect all selectable meshes for Raycasting
   */
  getSelectableRoots() {
    return Array.from(this.entityMap.values()).filter(obj => obj.visible && obj.parent && obj.parent.visible);
  }
}
