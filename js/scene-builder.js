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
    this.texWood  = createWoodTexture();
    this.texExt   = createTileTexture('#aeb6c0', '#8d96a2', 4);

    this.mats = {
      extWall:    new THREE.MeshStandardMaterial({ color: 0xe9e4da, roughness: 0.78, metalness: 0.04 }),
      extDark:    new THREE.MeshStandardMaterial({ color: 0x3b4252, roughness: 0.72, metalness: 0.08 }),
      intWall:    new THREE.MeshStandardMaterial({ color: 0xf4f5f7, roughness: 0.82, metalness: 0.02 }),
      trimWhite:  new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45, metalness: 0.08 }),
      glass:      new THREE.MeshPhysicalMaterial({ color: 0x93c5fd, transparent: true, opacity: 0.34, roughness: 0.12, metalness: 0.1 }),
      doorWood:   new THREE.MeshStandardMaterial({ color: 0x9a7b5c, roughness: 0.55 }),
      doorAccent: new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45 }),
      roofDark:   new THREE.MeshStandardMaterial({ color: 0x2c3442, roughness: 0.65, metalness: 0.15 }),
      slabEdge:   new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.75 }),
      carport:    new THREE.MeshStandardMaterial({ color: 0x8e97a4, roughness: 0.88 }),
      grass:      new THREE.MeshStandardMaterial({ color: 0x3d6347, roughness: 0.95 }),
      road:       new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.92 }),
      fence:      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85 }),
      partyWall:  new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.82 }),
      metalDark:  new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.55 }),
      stairWood:  new THREE.MeshStandardMaterial({ color: 0xb99166, roughness: 0.52 })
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
    if (style === 'exterior') {
      const t = this.texExt.clone();
      t.needsUpdate = true;
      t.repeat.set(Math.max(1, w / 1.2), Math.max(1, d / 1.2));
      return new THREE.MeshStandardMaterial({ map: t, roughness: 0.78 });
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
    for (const key of ['extWall', 'extDark', 'intWall', 'roofDark', 'slabEdge']) {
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

    // Position 1.65m reference avatar cleanly in front of Living / Veranda
    const dir = state.mirrored ? 1 : -1;
    this.avatarGroup.position.set(dir * 2.55, ARCH.FLOOR1_Y, 1.85);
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
    if (!state.mirrored) {
      // Party wall on RIGHT (+X)
      landMaxX = houseMaxX + (state.land.setbackRight || 0);
      landMinX = landMaxX - landW;
    } else {
      // Party wall on LEFT (-X)
      landMinX = houseMinX - (state.land.setbackLeft || 0);
      landMaxX = landMinX + landW;
    }

    const landMaxZ = houseMaxZ + (state.land.setbackFront || 2.0);
    const landMinZ = landMaxZ - landD;

    return {
      houseMinX, houseMaxX, houseMinZ, houseMaxZ,
      landMinX, landMaxX, landMinZ, landMaxZ,
      landCx: (landMinX + landMaxX) / 2,
      landCz: (landMinZ + landMaxZ) / 2,
      landW, landD
    };
  }

  buildLandAndFence(state) {
    const b = this.computeLandBounds(state);
    const gY = ARCH.GROUND_Y;

    // Subtle extended ground surround (dark slate road & neighborhood context)
    const surround = new THREE.Mesh(
      new THREE.PlaneGeometry(b.landW + 24, b.landD + 24),
      new THREE.MeshStandardMaterial({ color: 0x162032, roughness: 0.96 })
    );
    surround.rotation.x = -Math.PI / 2;
    surround.position.set(b.landCx, gY - 0.03, b.landCz);
    surround.receiveShadow = true;
    this.landGroup.add(surround);

    // Grass plot inside fence
    const grass = new THREE.Mesh(
      new THREE.BoxGeometry(b.landW, 0.04, b.landD),
      this.mats.grass
    );
    grass.position.set(b.landCx, gY - 0.02, b.landCz);
    grass.receiveShadow = true;
    this.landGroup.add(grass);

    // Front village street strip
    const road = new THREE.Mesh(
      new THREE.BoxGeometry(b.landW + 12, 0.03, 4.5),
      this.mats.road
    );
    road.position.set(b.landCx, gY - 0.025, b.landMaxZ + 2.35);
    road.receiveShadow = true;
    this.landGroup.add(road);

    // Concrete driveway apron from carport to street
    const carportRoom = state.rooms.find(r => r.roomRole === 'carport');
    if (carportRoom) {
      const apronD = Math.max(0.4, b.landMaxZ - (carportRoom.pos.z + carportRoom.size.d / 2) + 0.3);
      const apron = new THREE.Mesh(
        new THREE.BoxGeometry(carportRoom.size.w, 0.05, apronD),
        this.mats.carport
      );
      apron.position.set(
        carportRoom.pos.x,
        gY + 0.005,
        carportRoom.pos.z + carportRoom.size.d / 2 + apronD / 2 - 0.1
      );
      apron.receiveShadow = true;
      this.landGroup.add(apron);
    }

    // Perimeter Fence Walls (Back, Left, Right, Front with Gate Opening)
    const fenceH = 1.75;
    const fenceT = 0.12;
    const partyIsRight = !state.mirrored;

    // Back fence (-Z)
    const backFence = new THREE.Mesh(new THREE.BoxGeometry(b.landW, fenceH, fenceT), this.mats.fence);
    backFence.position.set(b.landCx, gY + fenceH / 2, b.landMinZ);
    backFence.castShadow = true;
    backFence.receiveShadow = true;
    this.landGroup.add(backFence);

    // Left fence (-X)
    const leftFence = new THREE.Mesh(
      new THREE.BoxGeometry(fenceT, partyIsRight ? fenceH : fenceH + 0.35, b.landD),
      partyIsRight ? this.mats.fence : this.mats.partyWall
    );
    leftFence.position.set(b.landMinX, gY + (partyIsRight ? fenceH : fenceH + 0.35) / 2, b.landCz);
    leftFence.castShadow = true;
    this.landGroup.add(leftFence);

    // Right fence (+X)
    const rightFence = new THREE.Mesh(
      new THREE.BoxGeometry(fenceT, partyIsRight ? fenceH + 0.35 : fenceH, b.landD),
      partyIsRight ? this.mats.partyWall : this.mats.fence
    );
    rightFence.position.set(b.landMaxX, gY + (partyIsRight ? fenceH + 0.35 : fenceH) / 2, b.landCz);
    rightFence.castShadow = true;
    this.landGroup.add(rightFence);

    // Front fence (+Z) with wide sliding gate opening in front of carport
    const gateW = 5.0;
    const gateCx = carportRoom ? carportRoom.pos.x : b.landCx + (partyIsRight ? 1.5 : -1.5);
    const gateMinX = Math.max(b.landMinX + 0.4, gateCx - gateW / 2);
    const gateMaxX = Math.min(b.landMaxX - 0.4, gateCx + gateW / 2);

    if (gateMinX - b.landMinX > 0.2) {
      const segW = gateMinX - b.landMinX;
      const seg = new THREE.Mesh(new THREE.BoxGeometry(segW, 1.45, fenceT), this.mats.fence);
      seg.position.set(b.landMinX + segW / 2, gY + 0.725, b.landMaxZ);
      this.landGroup.add(seg);
    }
    if (b.landMaxX - gateMaxX > 0.2) {
      const segW = b.landMaxX - gateMaxX;
      const seg = new THREE.Mesh(new THREE.BoxGeometry(segW, 1.45, fenceT), this.mats.fence);
      seg.position.set(gateMaxX + segW / 2, gY + 0.725, b.landMaxZ);
      this.landGroup.add(seg);
    }

    // Sliding steel gate frame
    const gateFrame = new THREE.Mesh(
      new THREE.BoxGeometry(gateMaxX - gateMinX, 1.35, 0.05),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.5, metalness: 0.4, transparent: true, opacity: 0.72 })
    );
    gateFrame.position.set((gateMinX + gateMaxX) / 2, gY + 0.70, b.landMaxZ);
    this.landGroup.add(gateFrame);

    // Highlighted Twin-House Shared Party Wall Line (dashed sky-blue line along attached boundary)
    const partyX = partyIsRight ? b.landMaxX : b.landMinX;
    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(partyX, gY + 0.05, b.landMinZ - 0.4),
      new THREE.Vector3(partyX, gY + 0.05, b.landMaxZ + 0.4)
    ]);
    const partyLine = new THREE.Line(
      lineGeo,
      new THREE.LineDashedMaterial({ color: 0x38bdf8, dashSize: 0.4, gapSize: 0.2 })
    );
    partyLine.computeLineDistances();
    this.landGroup.add(partyLine);

    // Subtle 1m engineering grid over plot
    const grid = new THREE.GridHelper(Math.max(b.landW, b.landD) + 4, Math.round(Math.max(b.landW, b.landD) + 4), 0x334155, 0x1e293b);
    grid.position.set(b.landCx, gY - 0.015, b.landCz);
    grid.material.transparent = true;
    grid.material.opacity = 0.28;
    this.landGroup.add(grid);
  }

  buildRooms(state) {
    for (const room of state.rooms) {
      const group = this.createRoomGroup(room, state);
      const targetParent = room.floor === 2 ? this.floor2Group : this.floor1Group;
      targetParent.add(group);
      this.entityMap.set(room.id, group);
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

    // 1. Floor Slab (skip solid floor over stairwell opening on Floor 2)
    if (room.roomRole !== 'stairs_top') {
      const slabH = room.floor === 2 ? ARCH.SLAB_THICKNESS : (room.roomRole === 'carport' || room.roomRole === 'veranda' || room.roomRole === 'wash' ? 0.10 : 0.14);
      const floorMat = this._makeFloorMat(room.floorStyle, w, d);
      const slab = new THREE.Mesh(new THREE.BoxGeometry(w, slabH, d), floorMat);
      slab.position.set(0, -slabH / 2, 0);
      slab.receiveShadow = true;
      slab.castShadow = room.floor === 2;
      group.add(slab);
    } else {
      // Floor 2 stairwell perimeter safety railing
      this._buildStairwellRailing(group, w, d, state.mirrored);
    }

    // 2. U-Shaped Stairs inside stairs_f1 room
    if (room.roomRole === 'stairs') {
      this._buildUStairs(group, w, d, state.mirrored);
    }

    // 3. Veranda decorative posts & subtle roof overhang
    if (room.roomRole === 'veranda') {
      const postGeo = new THREE.BoxGeometry(0.14, ARCH.FLOOR1_CEIL, 0.14);
      const p1 = new THREE.Mesh(postGeo, this.mats.extDark);
      p1.position.set(-w / 2 + 0.10, ARCH.FLOOR1_CEIL / 2, d / 2 - 0.10);
      const p2 = new THREE.Mesh(postGeo, this.mats.extDark);
      p2.position.set(w / 2 - 0.10, ARCH.FLOOR1_CEIL / 2, d / 2 - 0.10);
      group.add(p1, p2);
    }

    // 4. Walls (North -Z, South +Z, West -X, East +X)
    if (room.walls && room.roomRole !== 'carport' && room.roomRole !== 'veranda' && room.roomRole !== 'wash') {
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

    // 5. Floor 2 Master Bedroom Front White Louver Awning (ระแนงกันสาดขาว)
    if (room.hasLouverAwning) {
      this._buildFrontLouverAwning(group, w, h, d);
    }

    // 6. Subtle modern dark facade band on exterior corners (Floor 2 front accent)
    if (room.floor === 2 && room.hasBayWindow) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, 0.22, 0.18), this.mats.extDark);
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
      const leafMat = isCarportDoor ? this.mats.doorAccent : this.mats.doorWood;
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

  _buildFrontLouverAwning(group, w, h, d) {
    // Crisp white slatted sun-shading awning above Master Bay Window
    const awningZ = d / 2 + 0.55;
    const frameW = w + 0.20;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(frameW, 0.08, 0.72), this.mats.trimWhite);
    frame.position.set(0, h - 0.15, awningZ - 0.15);
    group.add(frame);

    const slats = 11;
    for (let i = 0; i < slats; i++) {
      const sx = -frameW / 2 + 0.12 + (i * (frameW - 0.24)) / (slats - 1);
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.55, 0.06), this.mats.trimWhite);
      slat.position.set(sx, h - 0.42, awningZ + 0.18);
      group.add(slat);
    }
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

  buildRoof(state) {
    const meta = PRESET_META[state.presetId] || PRESET_META.aspen;
    const rb = meta.roofBox;
    const cr = meta.carportRoof;
    const flip = state.mirrored ? -1 : 1;

    // 1. Main House Hip Roof (หลังคาปั้นหยาสีเทาเข้ม)
    const eave = 0.55;
    const rw = rb.w + eave * 2;
    const rd = rb.d + eave * 2;
    const rh = rb.ridgeH;
    const baseY = ARCH.FLOOR2_CEIL;

    const hipGeo = this._createHipRoofGeometry(rw, rd, rh);
    const hipMesh = new THREE.Mesh(hipGeo, this.mats.roofDark);
    hipMesh.position.set(rb.cx * flip, baseY, rb.cz);
    hipMesh.castShadow = true;
    hipMesh.receiveShadow = true;
    this.roofGroup.add(hipMesh);

    // Fascia board trim around eaves
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(rw + 0.08, 0.18, rd + 0.08), this.mats.trimWhite);
    fascia.position.set(rb.cx * flip, baseY - 0.05, rb.cz);
    this.roofGroup.add(fascia);

    // 2. Carport Canopy Roof + Support Steel Columns
    const cpGroup = new THREE.Group();
    cpGroup.position.set(cr.cx * flip, cr.y, cr.cz);

    const canopy = new THREE.Mesh(new THREE.BoxGeometry(cr.w, 0.14, cr.d), this.mats.roofDark);
    canopy.rotation.z = flip * -0.05; // subtle water drainage slope
    canopy.castShadow = true;
    canopy.receiveShadow = true;
    cpGroup.add(canopy);

    // Trim border on carport canopy
    const frontBeam = new THREE.Mesh(new THREE.BoxGeometry(cr.w + 0.06, 0.16, 0.10), this.mats.extDark);
    frontBeam.position.set(0, 0, cr.d / 2);
    cpGroup.add(frontBeam);

    // Steel columns supporting outer carport edge down to carport slab
    const colH = cr.y - ARCH.CARPORT_Y;
    for (const cz of [-cr.d / 2 + 0.25, cr.d / 2 - 0.25]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.14, colH, 0.14), this.mats.extDark);
      col.position.set(flip * (cr.w / 2 - 0.12), -colH / 2, cz);
      col.castShadow = true;
      cpGroup.add(col);
    }

    this.roofGroup.add(cpGroup);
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
        addBox(w, h * 0.30, d, 0, h * 0.15, 0, darkMat); // frame
        addBox(w * 0.96, h * 0.28, d * 0.94, 0, h * 0.42, 0.02, lightMat); // mattress
        addBox(w * 0.96, h * 0.22, d * 0.62, 0, h * 0.48, d * 0.14, baseMat); // duvet
        addBox(w, h, 0.12, 0, h / 2, -d / 2 + 0.06, darkMat); // headboard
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
          // 4 dining chairs
          for (const cx of [-w * 0.26, w * 0.26]) {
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
