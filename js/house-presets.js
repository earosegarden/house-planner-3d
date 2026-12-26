/**
 * House Presets & Architectural Constants (Strict 1:1 Scale: 1 Three.js Unit = 1.0 Meter)
 * Models: Aspen (137 sq.m.) and Maple (151 sq.m.)
 */

export const ARCH = {
  FLOOR1_Y: 0.0,
  FLOOR1_CEIL: 2.70,
  SLAB_THICKNESS: 0.20,
  FLOOR2_Y: 2.90, // 2.70 + 0.20
  FLOOR2_CEIL: 5.60, // 2.90 + 2.70
  DOOR_HEIGHT: 2.00,
  EYE_HEIGHT: 1.65,
  GROUND_Y: -0.12,
  CARPORT_Y: -0.06,
  VERANDA_Y: -0.04,
  EXT_WALL_T: 0.15,
  INT_WALL_T: 0.10
};

export const PRESET_META = {
  aspen: {
    id: 'aspen',
    title: 'Aspen (137 ตร.ม.)',
    subtitle: '2–3 นอน, 2 น้ำ, 2 จอด',
    areaSqm: 137,
    summary: 'บ้านแฝด 2 ชั้น พื้นที่ใช้สอย 137 ตร.ม. จุดเด่นโถงชั้น 1 โปร่งยาวพร้อมครัวปิด ชั้น 2 Master เชื่อม Walk-in กว้างและห้องอเนกประสงค์ (ไม่มีประตูตรงจากโรงจอดรถ)',
    footprint: { minX: -4.05, maxX: 4.05, minZ: -4.30, maxZ: 6.20 },
    roofBox: { cx: -1.20, cz: -0.05, w: 5.80, d: 8.60, ridgeH: 1.95 },
    carportRoof: { minX: -1.15, maxX: 4.05, minZ: -1.45, maxZ: 6.20, f2EdgeX: 1.65, y: 2.76 }
  },
  maple: {
    id: 'maple',
    title: 'Maple (151 ตร.ม.)',
    subtitle: '3 นอน, 3 น้ำ, 2 จอด',
    areaSqm: 151,
    summary: 'บ้านแฝด 2 ชั้น พื้นที่ใช้สอย 151 ตร.ม. จุดเด่นมีประตูเข้าบ้านโดยตรงจากโรงจอดรถ ชั้น 2 Master มี Walk-in และห้องน้ำในตัว แยก WC 3 ส่วนกลางชัดเจน',
    footprint: { minX: -4.15, maxX: 4.15, minZ: -4.50, maxZ: 6.10 },
    roofBox: { cx: -1.05, cz: -0.35, w: 6.30, d: 8.40, ridgeH: 2.00 },
    carportRoof: { minX: -1.05, maxX: 4.15, minZ: -1.65, maxZ: 6.10, f2EdgeX: 2.05, y: 2.76 }
  },
  supalai: {
    id: 'supalai',
    detached: true,
    title: 'Supalai 138 (58.2 ตร.ว.)',
    subtitle: 'บ้านเดี่ยว 4 นอน, 3 น้ำ, 2–3 จอด',
    areaSqm: 138,
    summary: 'บ้านเดี่ยว 2 ชั้น ศุภาลัย พาร์ควิลล์ 2 บางนา-เทพารักษ์ (T-156609) ที่ดิน 58.2 ตร.ว. 4 ด้านโปร่ง สนามหญ้าขวาพร้อมทางเดินหิน โรงรถโครงเหล็กดำ 4 เสา ห้องนอนชั้นล่าง โถง Living+Dining กว้าง ครัวปิดหลังบ้าน และ Master เชื่อมระเบียงหน้าบ้าน + WC 2 ส่วนตัว',
    footprint: { minX: -4.40, maxX: 3.60, minZ: -4.30, maxZ: 4.60 },
    roofBox: { cx: 0.10, cz: 0.15, w: 7.05, d: 8.95, ridgeH: 2.15 },
    bumpoutRoof: { cx: -3.90, cz: -0.10, w: 1.05, d: 2.25 },
    freestandingCarport: { cx: -2.75, cz: 7.50, w: 5.30, d: 5.10, y: 2.72 }
  },
  supalai_real: {
    id: 'supalai_real',
    detached: true,
    realSite: true,
    title: 'Supalai 58.2 (หน้างานจริง)',
    subtitle: 'บ้านเดี่ยว 58.2 ตร.ว. • 4 นอน, 3 น้ำ, 3 จอด',
    areaSqm: 138,
    summary: 'จำลองหน้างานจริง ศุภาลัย พาร์ควิลล์ 2 (58.2 ตร.ว., 13.70×17.00m) โรงรถโครงเหล็กดำหลังคาขาว ลานซักล้างครีมขอบคันกั้นเทา+กรวดดำ ถังน้ำเบจ ฝาบ่อพัก 3 ฝา คอยล์ร้อนแอร์ ตู้ไฟนอกบ้าน ครัว 2 ฝั่งท็อปหินดำ+ตู้แขวนลายไม้เทา แอร์ 3 เครื่อง ม่านจริง และตู้เบรกเกอร์ชั้น 2',
    footprint: { minX: -3.50, maxX: 3.60, minZ: -4.30, maxZ: 4.60 },
    roofBox: { cx: 0.05, cz: 0.15, w: 7.10, d: 8.95, ridgeH: 2.15 },
    freestandingCarport: { cx: -2.65, cz: 7.65, w: 5.10, d: 5.30, y: 2.88, roofColor: 'white' }
  }
};

export const FURNITURE_CATALOG = {
  bed6:       { name: 'เตียง 6 ฟุต (King)',   subtype: 'bed',        size: { w: 1.90, h: 1.05, d: 2.10 }, color: '#cbd5e1', collider: true },
  bed5:       { name: 'เตียง 5 ฟุต (Queen)',  subtype: 'bed',        size: { w: 1.60, h: 1.00, d: 2.05 }, color: '#cbd5e1', collider: true },
  sofa_l:     { name: 'โซฟาตัว L',            subtype: 'sofa_l',     size: { w: 2.30, h: 0.85, d: 1.60 }, color: '#475569', collider: true },
  sofa:       { name: 'โซฟา 3 ที่นั่ง',        subtype: 'sofa',       size: { w: 2.10, h: 0.85, d: 0.90 }, color: '#475569', collider: true },
  desk:       { name: 'โต๊ะทำงาน/คอมพิวเตอร์', subtype: 'desk',       size: { w: 1.40, h: 0.76, d: 0.65 }, color: '#8d6e63', collider: true },
  dining:     { name: 'โต๊ะกินข้าว 4 ที่นั่ง', subtype: 'dining',     size: { w: 1.40, h: 0.76, d: 0.90 }, color: '#a1887f', collider: true },
  fridge:     { name: 'ตู้เย็น 2 ประตู',       subtype: 'fridge',     size: { w: 0.75, h: 1.75, d: 0.72 }, color: '#64748b', collider: true },
  washer:     { name: 'เครื่องซักผ้า',         subtype: 'washer',     size: { w: 0.65, h: 0.85, d: 0.65 }, color: '#e2e8f0', collider: true },
  tv_console: { name: 'ชั้นวางทีวี + ทีวี',   subtype: 'tv_console', size: { w: 1.80, h: 1.35, d: 0.45 }, color: '#334155', collider: true },
  wardrobe:   { name: 'ตู้เสื้อผ้า',          subtype: 'wardrobe',   size: { w: 1.80, h: 2.20, d: 0.60 }, color: '#d6cfc4', collider: true },
  ac_unit:    { name: 'แอร์ติดผนัง',          subtype: 'ac',         size: { w: 0.95, h: 0.30, d: 0.24 }, color: '#f8fafc', collider: false },
  fan:        { name: 'พัดลมตั้งพื้น',        subtype: 'fan',        size: { w: 0.45, h: 1.25, d: 0.45 }, color: '#94a3b8', collider: true },
  car:        { name: 'รถยนต์',              subtype: 'car',        size: { w: 1.85, h: 1.48, d: 4.45 }, color: '#334155', collider: true }
};

export const EXTENSION_CATALOG = {
  kitchen_ext:    { name: 'ครัวต่อเติมหลังบ้าน', subtype: 'ext_room', size: { w: 3.20, h: 2.70, d: 2.20 }, color: '#e2dfd7', collider: true },
  carport_roof:   { name: 'หลังคากันสาดต่อเติม', subtype: 'ext_roof', size: { w: 5.20, h: 0.14, d: 3.00 }, color: '#3b4252', collider: false },
  partition_wall: { name: 'ผนังกั้นห้องเพิ่ม',   subtype: 'ext_wall', size: { w: 2.40, h: 2.70, d: 0.12 }, color: '#f1f5f9', collider: true },
  room_box:       { name: 'ห้องอเนกประสงค์เพิ่ม', subtype: 'ext_room', size: { w: 2.60, h: 2.70, d: 2.60 }, color: '#e6dfd3', collider: true }
};

function makeRoom(cfg) {
  const floorY = cfg.y !== undefined ? cfg.y : (cfg.floor === 2 ? ARCH.FLOOR2_Y : ARCH.FLOOR1_Y);
  const h = cfg.h !== undefined ? cfg.h : ARCH.FLOOR1_CEIL;
  return {
    id: cfg.id,
    name: cfg.name,
    type: 'room',
    roomRole: cfg.roomRole || 'room',
    floorStyle: cfg.floorStyle || (cfg.floor === 2 ? 'wood2' : 'tile1'),
    floor: cfg.floor,
    pos: { x: round2(cfg.cx), y: round2(floorY), z: round2(cfg.cz) },
    size: { w: round2(cfg.w), h: round2(h), d: round2(cfg.d) },
    rotY: 0,
    color: cfg.color || '#f4f5f7',
    collider: cfg.collider !== undefined ? cfg.collider : true,
    hasBayWindow: !!cfg.hasBayWindow,
    hasBaySeat: !!cfg.hasBaySeat,
    hasLouverAwning: !!cfg.hasLouverAwning,
    hasPrivacyScreen: !!cfg.hasPrivacyScreen,
    hasCurb: !!cfg.hasCurb,
    showLabel: cfg.showLabel !== false,
    walls: cfg.walls || {}
  };
}

function makeFurn(id, name, subtype, floor, x, y, z, w, h, d, rotY = 0, color = '#64748b', collider = true, opts = null) {
  return {
    id,
    name,
    type: 'furniture',
    subtype,
    floor,
    pos: { x: round2(x), y: round2(y), z: round2(z) },
    size: { w: round2(w), h: round2(h), d: round2(d) },
    rotY,
    color,
    collider,
    ...(opts || {})
  };
}

export function round2(n) {
  return Math.round(n * 100) / 100;
}

export function normalizeDeg(deg) {
  let a = deg % 360;
  if (a > 180) a -= 360;
  if (a <= -180) a += 360;
  return Math.round(a * 10) / 10;
}

/* ============================================================================
 * MODEL A: ASPEN (137 sq.m. | 2-3 Bed, 2 Bath, 2 Parking)
 * ========================================================================== */
function buildAspenPreset() {
  const F1 = ARCH.FLOOR1_Y;
  const F2 = ARCH.FLOOR2_Y;

  const rooms = [
    // --- FLOOR 1 ---
    makeRoom({
      id: 'aspen_veranda', name: 'เฉลียง (Veranda)', floor: 1, roomRole: 'veranda', floorStyle: 'exterior',
      cx: -2.60, cz: 4.45, w: 2.90, d: 1.10, y: ARCH.VERANDA_Y, h: 0.14, collider: false
    }),
    makeRoom({
      id: 'aspen_living', name: 'Living (รับแขก)', floor: 1, floorStyle: 'tile1',
      cx: -2.60, cz: 2.45, w: 2.90, d: 2.90,
      walls: {
        south: { kind: 'ext', openings: [{ type: 'sliding', offset: 0, width: 2.00, height: 2.10, sill: 0 }] },
        west:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.60, height: 1.40, sill: 0.75 }] },
        east:  { kind: 'ext', openings: [{ type: 'window', offset: 0.2, width: 1.00, height: 0.75, sill: 1.55 }] },
        north: 'none'
      }
    }),
    makeRoom({
      id: 'aspen_midhall', name: 'โถงกลาง + มุมทำงาน', floor: 1, floorStyle: 'tile1',
      cx: -2.60, cz: -0.10, w: 2.90, d: 2.20,
      walls: {
        west: { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.70, height: 1.65, sill: 0.55 }] },
        north: 'none', south: 'none', east: 'none'
      }
    }),
    makeRoom({
      id: 'aspen_dining', name: 'Dining (ทานอาหาร)', floor: 1, floorStyle: 'tile1',
      cx: -2.45, cz: -2.75, w: 3.20, d: 3.10,
      walls: {
        west:  { kind: 'ext', openings: [{ type: 'sliding', offset: 0, width: 1.80, height: 2.00, sill: 0 }] },
        north: { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.70, height: 1.30, sill: 0.85 }] },
        east:  { kind: 'int', openings: [{ type: 'door', offset: 0.75, width: 0.85, height: 2.00, sill: 0 }] },
        south: 'none'
      }
    }),
    makeRoom({
      id: 'aspen_kitchen', name: 'ครัวปิด (Kitchen)', floor: 1, floorStyle: 'tile1',
      cx: 0.35, cz: -2.80, w: 2.40, d: 3.00,
      walls: {
        north: { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.20, height: 0.90, sill: 1.15 }] },
        south: { kind: 'int', openings: [{ type: 'door', offset: -0.60, width: 0.85, height: 2.00, sill: 0 }] },
        east:  { kind: 'ext', openings: [{ type: 'door', offset: -0.35, width: 0.85, height: 2.00, sill: 0 }] },
        west:  'none'
      }
    }),
    makeRoom({
      id: 'aspen_wash', name: 'ลานซักล้าง (Wash)', floor: 1, roomRole: 'wash', floorStyle: 'exterior',
      cx: 2.35, cz: -2.60, w: 1.60, d: 2.40, y: ARCH.VERANDA_Y, h: 0.14, collider: false
    }),
    makeRoom({
      id: 'aspen_hall_pass', name: 'โถงหน้าบันได', floor: 1, floorStyle: 'tile1', showLabel: false,
      cx: -0.78, cz: -0.30, w: 0.75, d: 2.00,
      walls: { south: { kind: 'ext', openings: [] } }
    }),
    makeRoom({
      id: 'aspen_stairs_f1', name: 'บันได + Storage 1/2', floor: 1, roomRole: 'stairs', floorStyle: 'tile1',
      cx: 0.62, cz: -0.30, w: 2.05, d: 2.00,
      walls: {
        south: { kind: 'ext', openings: [{ type: 'louver', offset: 0.45, width: 0.85, height: 2.00, sill: 0, label: 'Storage 1' }] },
        east:  { kind: 'int', openings: [{ type: 'door', offset: -0.45, width: 0.75, height: 2.00, sill: 0 }] },
        north: 'none', west: 'none'
      }
    }),
    makeRoom({
      id: 'aspen_wc1', name: 'WC 1 (ห้องน้ำชั้น 1)', floor: 1, floorStyle: 'bath',
      cx: 2.50, cz: -0.35, w: 1.70, d: 2.10,
      walls: {
        east:  { kind: 'ext', openings: [] },
        south: { kind: 'ext', openings: [] },
        north: { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 0.70, height: 0.50, sill: 1.75 }] },
        west:  'none'
      }
    }),
    makeRoom({
      id: 'aspen_carport', name: 'โรงจอดรถ 2 คัน', floor: 1, roomRole: 'carport', floorStyle: 'carport',
      cx: 1.45, cz: 3.45, w: 5.20, d: 5.50, y: ARCH.CARPORT_Y, h: 0.10, collider: false
    }),

    // --- FLOOR 2 ---
    makeRoom({
      id: 'aspen_master', name: 'Master Bedroom', floor: 2, floorStyle: 'wood2',
      cx: -2.55, cz: 2.55, w: 3.00, d: 3.30,
      hasBayWindow: true, hasLouverAwning: true,
      walls: {
        south: { kind: 'ext', openings: [{ type: 'bay', offset: 0, width: 2.00, height: 1.60, sill: 0.50 }] },
        west:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.40, height: 1.40, sill: 0.75 }] },
        east:  { kind: 'int', openings: [{ type: 'open', offset: -0.10, width: 1.30, height: 2.10, sill: 0 }] },
        north: { kind: 'int', openings: [{ type: 'door', offset: 0.85, width: 0.90, height: 2.00, sill: 0 }] }
      }
    }),
    makeRoom({
      id: 'aspen_walkin', name: 'Walk-in Closet', floor: 2, floorStyle: 'wood2',
      cx: 0.30, cz: 2.10, w: 2.70, d: 2.80,
      walls: {
        south: { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.50, height: 1.35, sill: 0.80 }] },
        east:  { kind: 'ext', openings: [] },
        north: { kind: 'int', openings: [] },
        west:  'none'
      }
    }),
    makeRoom({
      id: 'aspen_wc2', name: 'WC 2 (ห้องน้ำรวม)', floor: 2, floorStyle: 'bath',
      cx: -3.00, cz: -0.20, w: 2.10, d: 2.20,
      walls: {
        west:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 0.80, height: 0.60, sill: 1.65 }] },
        east:  { kind: 'int', openings: [{ type: 'door', offset: 0, width: 0.75, height: 2.00, sill: 0 }] },
        north: { kind: 'int', openings: [] },
        south: 'none'
      }
    }),
    makeRoom({
      id: 'aspen_hall_f2', name: 'โถงชั้น 2', floor: 2, floorStyle: 'wood2', showLabel: false,
      cx: -1.18, cz: -0.20, w: 1.55, d: 2.20,
      walls: {}
    }),
    makeRoom({
      id: 'aspen_stairs_f2', name: 'โถงบันได (DN)', floor: 2, roomRole: 'stairs_top', floorStyle: 'wood2', showLabel: false,
      cx: 0.62, cz: -0.30, w: 2.05, d: 2.00,
      walls: {
        east: { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.00, height: 1.80, sill: 0.60 }] }
      }
    }),
    makeRoom({
      id: 'aspen_bed2', name: 'Bedroom 2', floor: 2, floorStyle: 'wood2',
      cx: -2.50, cz: -2.80, w: 3.10, d: 3.00,
      walls: {
        west:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.40, height: 1.30, sill: 0.85 }] },
        north: { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.50, height: 1.30, sill: 0.85 }] },
        south: { kind: 'int', openings: [{ type: 'door', offset: 0.95, width: 0.85, height: 2.00, sill: 0 }] },
        east:  { kind: 'int', openings: [] }
      }
    }),
    makeRoom({
      id: 'aspen_bed3', name: 'Multipurpose / Bed 3', floor: 2, floorStyle: 'wood2',
      cx: 0.30, cz: -2.80, w: 2.50, d: 3.00,
      walls: {
        north: { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.40, height: 1.30, sill: 0.85 }] },
        east:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.00, height: 1.30, sill: 0.85 }] },
        south: { kind: 'int', openings: [{ type: 'door', offset: -0.65, width: 0.85, height: 2.00, sill: 0 }] },
        west:  'none'
      }
    })
  ];

  const furniture = [
    // Floor 1 Living
    makeFurn('f_a_sofa',   'โซฟาตัว L (Living)',     'sofa_l',     1, -3.15, F1,  2.35, 2.20, 0.85, 1.50,  90, '#475569'),
    makeFurn('f_a_coffee', 'โต๊ะกลางรับแขก',         'coffee_table',1,-2.25, F1,  2.40, 0.90, 0.42, 0.55,   0, '#94a3b8'),
    makeFurn('f_a_tv',     'ชั้นวางทีวี + TV 55"',   'tv_console', 1, -1.45, F1,  2.40, 1.65, 1.35, 0.42, -90, '#334155'),
    // Floor 1 Mid-Hall Desk
    makeFurn('f_a_desk1',  'โต๊ะทำงานโถงกลาง',       'desk',       1, -3.55, F1, -0.10, 1.40, 0.76, 0.65,  90, '#8d6e63'),
    // Floor 1 Dining
    makeFurn('f_a_dining', 'โต๊ะกินข้าว 4 ที่นั่ง',   'dining',     1, -2.45, F1, -2.75, 1.45, 0.76, 0.90,   0, '#a1887f'),
    // Floor 1 Kitchen
    makeFurn('f_a_kcount', 'เคาน์เตอร์ครัว + เตา/ซิงก์','kitchen_counter',1, 0.35, F1, -3.90, 2.15, 0.88, 0.62, 0, '#e2e8f0'),
    makeFurn('f_a_fridge', 'ตู้เย็น 2 ประตู',         'fridge',     1, -0.45, F1, -2.10, 0.72, 1.75, 0.70,  90, '#64748b'),
    // Floor 1 Wash
    makeFurn('f_a_washer', 'เครื่องซักผ้า',           'washer',     1,  2.20, ARCH.VERANDA_Y, -3.35, 0.65, 0.85, 0.65, 0, '#e2e8f0'),
    // Floor 1 WC 1
    makeFurn('f_a_wc1_t',  'ชักโครก WC 1',           'toilet',     1,  2.95, F1, -0.80, 0.44, 0.78, 0.68, -90, '#f8fafc'),
    makeFurn('f_a_wc1_s',  'อ่างล้างหน้า WC 1',       'sink_vanity',1,  2.95, F1,  0.15, 0.55, 0.85, 0.45, -90, '#f1f5f9'),
    makeFurn('f_a_wc1_sh', 'โซนอาบน้ำ WC 1',         'shower',     1,  2.15, F1,  0.25, 0.85, 2.00, 0.85,   0, '#93c5fd', false),
    // Floor 1 Cars
    makeFurn('f_a_car1',   'รถยนต์คันที่ 1 (Sedan)',  'car',        0,  0.25, ARCH.CARPORT_Y, 3.55, 1.82, 1.46, 4.45, 0, '#334155'),
    makeFurn('f_a_car2',   'รถยนต์คันที่ 2 (SUV)',    'car',        0,  2.70, ARCH.CARPORT_Y, 3.55, 1.88, 1.62, 4.55, 0, '#64748b'),

    // Floor 2 Master Bedroom
    makeFurn('f_a_bed6',   'เตียง 6 ฟุต (Master)',    'bed',        2, -2.65, F2,  2.35, 1.90, 1.05, 2.10,  90, '#cbd5e1'),
    // Floor 2 Walk-in Closet
    makeFurn('f_a_ward',   'ตู้เสื้อผ้า Walk-in',     'wardrobe',   2,  1.25, F2,  2.10, 2.20, 2.25, 0.60, -90, '#d6cfc4'),
    makeFurn('f_a_dress',  'โต๊ะเครื่องแป้ง',         'vanity',     2,  0.15, F2,  1.05, 1.15, 1.45, 0.48,   0, '#c7b8a1'),
    // Floor 2 WC 2
    makeFurn('f_a_wc2_t',  'ชักโครก WC 2',           'toilet',     2, -3.65, F2, -0.75, 0.44, 0.78, 0.68,  90, '#f8fafc'),
    makeFurn('f_a_wc2_s',  'อ่างล้างหน้า WC 2',       'sink_vanity',2, -3.65, F2,  0.25, 0.65, 0.85, 0.46,  90, '#f1f5f9'),
    makeFurn('f_a_wc2_sh', 'โซนอาบน้ำ WC 2',         'shower',     2, -2.45, F2,  0.35, 0.90, 2.00, 0.90,   0, '#93c5fd', false),
    // Floor 2 Bed 2
    makeFurn('f_a_bed5',   'เตียง 5 ฟุต (Bed 2)',     'bed',        2, -2.75, F2, -3.00, 1.60, 1.00, 2.05,  90, '#bfdbfe'),
    makeFurn('f_a_ward2',  'ตู้เสื้อผ้า Bed 2',       'wardrobe',   2, -1.35, F2, -3.85, 1.40, 2.15, 0.58,   0, '#d6cfc4'),
    // Floor 2 Multipurpose / Bed 3
    makeFurn('f_a_desk2',  'โต๊ะทำงาน (Multipurpose)','desk',       2,  0.40, F2, -3.80, 1.50, 0.76, 0.68,   0, '#78716c')
  ];

  const mep = {
    wallType: 'aac',
    outlets: [
      { id: 'm_a_out1', name: 'ปลั๊กทีวี Living', type: 'mep_outlet', floor: 1, pos: { x: -1.30, y: 0.45, z: 2.40 }, size: { w: 0.14, h: 0.14, d: 0.08 }, rotY: 0, color: '#f59e0b', collider: false, heightFromFloor: 0.45 },
      { id: 'm_a_out2', name: 'ปลั๊กโต๊ะทำงานชั้น 1', type: 'mep_outlet', floor: 1, pos: { x: -3.90, y: 0.30, z: -0.10 }, size: { w: 0.14, h: 0.14, d: 0.08 }, rotY: 0, color: '#f59e0b', collider: false, heightFromFloor: 0.30 },
      { id: 'm_a_out3', name: 'ปลั๊กหัวเตียง Master', type: 'mep_outlet', floor: 2, pos: { x: -3.90, y: F2 + 0.60, z: 1.35 }, size: { w: 0.14, h: 0.14, d: 0.08 }, rotY: 0, color: '#f59e0b', collider: false, heightFromFloor: 0.60 }
    ],
    wifis: [
      { id: 'm_a_wifi1', name: 'Router หลัก (โถงกลาง)', type: 'mep_wifi', floor: 1, pos: { x: -1.45, y: 1.20, z: 0.65 }, size: { w: 0.26, h: 0.20, d: 0.18 }, rotY: 0, color: '#22c55e', collider: false }
    ],
    airflows: [
      { id: 'm_a_ac1', name: 'แอร์ Living 18,000 BTU', type: 'mep_ac', floor: 1, pos: { x: -1.35, y: 2.35, z: 2.45 }, size: { w: 0.95, h: 0.30, d: 0.24 }, rotY: -90, color: '#38bdf8', collider: false, range: 4.5, pitch: 22 },
      { id: 'm_a_ac2', name: 'แอร์ Master 18,000 BTU', type: 'mep_ac', floor: 2, pos: { x: -1.25, y: F2 + 2.35, z: 2.55 }, size: { w: 0.95, h: 0.30, d: 0.24 }, rotY: -90, color: '#38bdf8', collider: false, range: 4.2, pitch: 20 }
    ],
    pipes: [
      {
        id: 'm_a_pipe1', name: 'ท่อน้ำดีเข้าครัว & ซักล้าง', type: 'mep_pipe', pipeKind: 'water_in', floor: 1,
        pos: { x: 2.35, y: 0.20, z: -2.60 }, size: { w: 0.1, h: 0.1, d: 0.1 }, rotY: 0, color: '#38bdf8', collider: false,
        points: [
          { x: 3.10, y: 0.20, z: -0.40 },
          { x: 3.10, y: 0.20, z: -3.70 },
          { x: 0.35, y: 0.20, z: -3.70 },
          { x: 0.35, y: 0.75, z: -3.70 }
        ]
      }
    ]
  };

  return {
    version: 1,
    presetId: 'aspen',
    mirrored: false,
    land: {
      width: 9.5,
      depth: 15.8,
      setbackFront: 2.2,
      setbackBack: 3.1,
      setbackLeft: 1.4,
      setbackRight: 0.0
    },
    rooms,
    extensions: [],
    furniture,
    mep
  };
}

/* ============================================================================
 * MODEL B: MAPLE (151 sq.m. | 3 Bed, 3 Bath, 2 Parking, Carport Direct Door)
 * ========================================================================== */
function buildMaplePreset() {
  const F1 = ARCH.FLOOR1_Y;
  const F2 = ARCH.FLOOR2_Y;

  const rooms = [
    // --- FLOOR 1 ---
    makeRoom({
      id: 'maple_veranda', name: 'เฉลียง (Veranda)', floor: 1, roomRole: 'veranda', floorStyle: 'exterior',
      cx: -2.60, cz: 4.85, w: 3.10, d: 1.10, y: ARCH.VERANDA_Y, h: 0.14, collider: false
    }),
    makeRoom({
      id: 'maple_living', name: 'Living (รับแขก)', floor: 1, floorStyle: 'tile1',
      cx: -2.60, cz: 2.60, w: 3.10, d: 3.40,
      walls: {
        south: { kind: 'ext', openings: [{ type: 'sliding', offset: 0, width: 2.20, height: 2.10, sill: 0 }] },
        west:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.80, height: 1.50, sill: 0.70 }] },
        // Key Maple Feature: Direct door from Carport into Living/Hall
        east:  { kind: 'ext', openings: [{ type: 'door', offset: -1.05, width: 0.90, height: 2.00, sill: 0, label: 'ประตูเข้าจากโรงรถ' }] },
        north: 'none'
      }
    }),
    makeRoom({
      id: 'maple_midhall', name: 'โถงกลาง + มุมทำงาน', floor: 1, floorStyle: 'tile1',
      cx: -2.60, cz: -0.10, w: 3.10, d: 2.00,
      walls: {
        west: { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.60, height: 1.60, sill: 0.60 }] },
        north: 'none', south: 'none', east: 'none'
      }
    }),
    makeRoom({
      id: 'maple_dining', name: 'Dining (ทานอาหาร)', floor: 1, floorStyle: 'tile1',
      cx: -2.70, cz: -2.80, w: 2.90, d: 3.40,
      walls: {
        west:  { kind: 'ext', openings: [{ type: 'sliding', offset: 0, width: 1.80, height: 2.00, sill: 0 }] },
        north: { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.60, height: 1.30, sill: 0.85 }] },
        east:  { kind: 'int', openings: [{ type: 'door', offset: 0.70, width: 0.90, height: 2.00, sill: 0 }] },
        south: 'none'
      }
    }),
    makeRoom({
      id: 'maple_kitchen', name: 'ครัวปิด (Kitchen)', floor: 1, floorStyle: 'tile1',
      cx: 0.15, cz: -3.10, w: 2.80, d: 2.80,
      walls: {
        north: { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.30, height: 0.90, sill: 1.15 }] },
        south: { kind: 'int', openings: [{ type: 'door', offset: -0.75, width: 0.85, height: 2.00, sill: 0 }] },
        east:  { kind: 'ext', openings: [{ type: 'door', offset: -0.35, width: 0.85, height: 2.00, sill: 0 }] },
        west:  'none'
      }
    }),
    makeRoom({
      id: 'maple_wash', name: 'ลานซักล้าง (Wash)', floor: 1, roomRole: 'wash', floorStyle: 'exterior',
      cx: 2.40, cz: -3.25, w: 1.70, d: 2.50, y: ARCH.VERANDA_Y, h: 0.14, collider: false
    }),
    makeRoom({
      id: 'maple_hall_pass', name: 'โถงหน้าบันได', floor: 1, floorStyle: 'tile1', showLabel: false,
      cx: -0.72, cz: -0.50, w: 0.65, d: 2.20,
      walls: { south: { kind: 'ext', openings: [] } }
    }),
    makeRoom({
      id: 'maple_stairs_f1', name: 'บันได + Storage 1/2', floor: 1, roomRole: 'stairs', floorStyle: 'tile1',
      cx: 0.62, cz: -0.50, w: 2.05, d: 2.20,
      walls: {
        south: { kind: 'ext', openings: [{ type: 'louver', offset: 0.45, width: 0.85, height: 2.00, sill: 0, label: 'Storage 1' }] },
        east:  { kind: 'int', openings: [{ type: 'door', offset: -0.45, width: 0.75, height: 2.00, sill: 0 }] },
        north: 'none', west: 'none'
      }
    }),
    makeRoom({
      id: 'maple_wc1', name: 'WC 1 (ห้องน้ำชั้น 1)', floor: 1, floorStyle: 'bath',
      cx: 2.45, cz: -0.50, w: 1.60, d: 2.20,
      walls: {
        east:  { kind: 'ext', openings: [] },
        south: { kind: 'ext', openings: [] },
        north: { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 0.70, height: 0.50, sill: 1.75 }] },
        west:  'none'
      }
    }),
    makeRoom({
      id: 'maple_carport', name: 'โรงจอดรถ 2 คัน (มีประตูเข้าบ้าน)', floor: 1, roomRole: 'carport', floorStyle: 'carport',
      cx: 1.55, cz: 3.35, w: 5.20, d: 5.50, y: ARCH.CARPORT_Y, h: 0.10, collider: false
    }),

    // --- FLOOR 2 ---
    makeRoom({
      id: 'maple_master', name: 'Master Bedroom', floor: 2, floorStyle: 'wood2',
      cx: -2.50, cz: 1.93, w: 3.30, d: 3.65,
      hasBayWindow: true, hasBaySeat: true, hasLouverAwning: true,
      walls: {
        south: { kind: 'ext', openings: [{ type: 'bay', offset: 0, width: 2.20, height: 1.60, sill: 0.45 }] },
        west:  { kind: 'ext', openings: [{ type: 'window', offset: 1.05, width: 0.95, height: 1.35, sill: 0.80 }] },
        east:  { kind: 'int', openings: [] },
        north: {
          kind: 'int',
          openings: [
            { type: 'open', offset: -0.95, width: 1.05, height: 2.10, sill: 0 },
            { type: 'door', offset: 0.95, width: 0.90, height: 2.00, sill: 0 }
          ]
        }
      }
    }),
    makeRoom({
      id: 'maple_walkin', name: 'Walk-in Closet', floor: 2, floorStyle: 'wood2',
      cx: -3.48, cz: -1.00, w: 1.35, d: 2.20,
      walls: {
        west:  { kind: 'ext', openings: [] },
        east:  { kind: 'int', openings: [] },
        north: { kind: 'int', openings: [{ type: 'door', offset: 0, width: 0.75, height: 2.00, sill: 0 }] },
        south: 'none'
      }
    }),
    makeRoom({
      id: 'maple_wc2', name: 'WC 2 (Master Ensuite)', floor: 2, floorStyle: 'bath',
      cx: -3.40, cz: -3.30, w: 1.50, d: 2.40,
      walls: {
        west:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 0.70, height: 0.60, sill: 1.65 }] },
        north: { kind: 'ext', openings: [] },
        east:  { kind: 'int', openings: [] },
        south: 'none'
      }
    }),
    makeRoom({
      id: 'maple_wc3', name: 'WC 3 (ห้องน้ำรวม)', floor: 2, floorStyle: 'bath',
      cx: -1.90, cz: -3.30, w: 1.50, d: 2.40,
      walls: {
        north: { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 0.70, height: 0.60, sill: 1.65 }] },
        east:  { kind: 'int', openings: [] },
        south: { kind: 'int', openings: [{ type: 'door', offset: 0, width: 0.75, height: 2.00, sill: 0 }] },
        west:  'none'
      }
    }),
    makeRoom({
      id: 'maple_hall_f2', name: 'โถงกลางชั้น 2', floor: 2, floorStyle: 'wood2', showLabel: false,
      cx: -1.60, cz: -0.90, w: 2.40, d: 2.40,
      walls: {}
    }),
    makeRoom({
      id: 'maple_bed3', name: 'Bedroom 3', floor: 2, floorStyle: 'wood2',
      cx: 0.25, cz: -3.05, w: 2.80, d: 2.90,
      walls: {
        north: { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.50, height: 1.30, sill: 0.85 }] },
        east:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.10, height: 1.30, sill: 0.85 }] },
        south: { kind: 'int', openings: [{ type: 'door', offset: -0.80, width: 0.85, height: 2.00, sill: 0 }] },
        west:  'none'
      }
    }),
    makeRoom({
      id: 'maple_stairs_f2', name: 'โถงบันได (DN)', floor: 2, roomRole: 'stairs_top', floorStyle: 'wood2', showLabel: false,
      cx: 0.62, cz: -0.50, w: 2.05, d: 2.20,
      walls: {
        east: { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.00, height: 1.80, sill: 0.60 }] }
      }
    }),
    makeRoom({
      id: 'maple_bed2', name: 'Bedroom 2', floor: 2, floorStyle: 'wood2',
      cx: 0.60, cz: 2.10, w: 2.90, d: 3.00,
      walls: {
        south: { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.60, height: 1.35, sill: 0.80 }] },
        east:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.10, height: 1.30, sill: 0.85 }] },
        north: { kind: 'int', openings: [{ type: 'door', offset: -0.90, width: 0.85, height: 2.00, sill: 0 }] },
        west:  'none'
      }
    })
  ];

  const furniture = [
    // Floor 1
    makeFurn('f_m_sofa',   'โซฟาตัว L (Living)',     'sofa_l',     1, -3.20, F1,  2.75, 2.30, 0.85, 1.55,  90, '#475569'),
    makeFurn('f_m_coffee', 'โต๊ะกลางรับแขก',         'coffee_table',1,-2.20, F1,  2.80, 0.95, 0.42, 0.55,   0, '#94a3b8'),
    makeFurn('f_m_tv',     'ชั้นวางทีวี + TV 65"',   'tv_console', 1, -1.35, F1,  2.95, 1.75, 1.38, 0.42, -90, '#334155'),
    makeFurn('f_m_desk1',  'โต๊ะทำงานโถงกลาง',       'desk',       1, -3.65, F1, -0.10, 1.40, 0.76, 0.65,  90, '#8d6e63'),
    makeFurn('f_m_dining', 'โต๊ะกินข้าว 4-6 ที่นั่ง', 'dining',     1, -2.70, F1, -2.85, 1.50, 0.76, 0.95,   0, '#a1887f'),
    makeFurn('f_m_kcount', 'เคาน์เตอร์ครัว + เตา/ซิงก์','kitchen_counter',1, 0.20, F1, -4.10, 2.45, 0.88, 0.62, 0, '#e2e8f0'),
    makeFurn('f_m_fridge', 'ตู้เย็น 2 ประตู',         'fridge',     1, -0.75, F1, -2.25, 0.74, 1.78, 0.72,  90, '#64748b'),
    makeFurn('f_m_washer', 'เครื่องซักผ้า',           'washer',     1,  2.35, ARCH.VERANDA_Y, -3.95, 0.65, 0.85, 0.65, 0, '#e2e8f0'),
    makeFurn('f_m_wc1_t',  'ชักโครก WC 1',           'toilet',     1,  2.85, F1, -0.95, 0.44, 0.78, 0.68, -90, '#f8fafc'),
    makeFurn('f_m_wc1_s',  'อ่างล้างหน้า WC 1',       'sink_vanity',1,  2.85, F1,  0.05, 0.55, 0.85, 0.45, -90, '#f1f5f9'),
    makeFurn('f_m_car1',   'รถยนต์คันที่ 1 (Sedan)',  'car',        0,  0.35, ARCH.CARPORT_Y, 3.45, 1.82, 1.46, 4.45, 0, '#334155'),
    makeFurn('f_m_car2',   'รถยนต์คันที่ 2 (SUV)',    'car',        0,  2.80, ARCH.CARPORT_Y, 3.45, 1.88, 1.62, 4.55, 0, '#64748b'),

    // Floor 2 Master (headboard against left wall -X)
    makeFurn('f_m_bed6',   'เตียง 6 ฟุต (Master)',    'bed',        2, -2.95, F2,  1.85, 1.90, 1.05, 2.10,  90, '#cbd5e1'),
    makeFurn('f_m_mtv',    'ชั้นวางทีวี Master',      'tv_console', 2, -1.15, F2,  1.85, 1.40, 1.25, 0.38, -90, '#334155'),
    // Floor 2 Walk-in
    makeFurn('f_m_ward',   'ตู้เสื้อผ้า Walk-in',     'wardrobe',   2, -3.78, F2, -1.00, 1.95, 2.25, 0.52,  90, '#d6cfc4'),
    // Floor 2 WC 2 (Master Ensuite)
    makeFurn('f_m_wc2_t',  'ชักโครก WC 2',           'toilet',     2, -3.78, F2, -2.85, 0.44, 0.78, 0.68,  90, '#f8fafc'),
    makeFurn('f_m_wc2_s',  'อ่างล้างหน้า WC 2',       'sink_vanity',2, -3.05, F2, -2.85, 0.55, 0.85, 0.44, -90, '#f1f5f9'),
    makeFurn('f_m_wc2_sh', 'โซนอาบน้ำ WC 2',         'shower',     2, -3.40, F2, -3.95, 1.25, 2.00, 0.85,   0, '#93c5fd', false),
    // Floor 2 WC 3 (Shared)
    makeFurn('f_m_wc3_t',  'ชักโครก WC 3',           'toilet',     2, -2.28, F2, -2.85, 0.44, 0.78, 0.68,  90, '#f8fafc'),
    makeFurn('f_m_wc3_s',  'อ่างล้างหน้า WC 3',       'sink_vanity',2, -1.55, F2, -2.85, 0.55, 0.85, 0.44, -90, '#f1f5f9'),
    makeFurn('f_m_wc3_sh', 'โซนอาบน้ำ WC 3',         'shower',     2, -1.90, F2, -3.95, 1.25, 2.00, 0.85,   0, '#93c5fd', false),
    // Floor 2 Bed 2
    makeFurn('f_m_bed5_2', 'เตียง 5 ฟุต (Bed 2)',     'bed',        2,  0.75, F2,  2.15, 1.60, 1.00, 2.05, 180, '#bfdbfe'),
    makeFurn('f_m_ward2',  'ตู้เสื้อผ้า Bed 2',       'wardrobe',   2, -0.45, F2,  2.40, 1.40, 2.15, 0.56,  90, '#d6cfc4'),
    // Floor 2 Bed 3
    makeFurn('f_m_bed5_3', 'เตียง 3.5-5 ฟุต (Bed 3)', 'bed',        2,  0.40, F2, -3.25, 1.40, 0.98, 2.00, 180, '#cbd5e1'),
    makeFurn('f_m_desk3',  'โต๊ะทำงาน Bed 3',         'desk',       2,  1.20, F2, -2.15, 1.15, 0.76, 0.58, -90, '#78716c')
  ];

  const mep = {
    wallType: 'aac',
    outlets: [
      { id: 'm_m_out1', name: 'ปลั๊กทีวี Living', type: 'mep_outlet', floor: 1, pos: { x: -1.20, y: 0.45, z: 2.95 }, size: { w: 0.14, h: 0.14, d: 0.08 }, rotY: 0, color: '#f59e0b', collider: false, heightFromFloor: 0.45 },
      { id: 'm_m_out2', name: 'ปลั๊ก EV/โรงรถ', type: 'mep_outlet', floor: 1, pos: { x: -0.95, y: 1.10, z: 3.10 }, size: { w: 0.14, h: 0.14, d: 0.08 }, rotY: 0, color: '#f59e0b', collider: false, heightFromFloor: 1.10 },
      { id: 'm_m_out3', name: 'ปลั๊กหัวเตียง Master', type: 'mep_outlet', floor: 2, pos: { x: -4.00, y: F2 + 0.60, z: 0.85 }, size: { w: 0.14, h: 0.14, d: 0.08 }, rotY: 0, color: '#f59e0b', collider: false, heightFromFloor: 0.60 }
    ],
    wifis: [
      { id: 'm_m_wifi1', name: 'Router หลัก (โถงกลาง)', type: 'mep_wifi', floor: 1, pos: { x: -1.45, y: 1.20, z: 0.60 }, size: { w: 0.26, h: 0.20, d: 0.18 }, rotY: 0, color: '#22c55e', collider: false }
    ],
    airflows: [
      { id: 'm_m_ac1', name: 'แอร์ Living 24,000 BTU', type: 'mep_ac', floor: 1, pos: { x: -1.25, y: 2.35, z: 2.75 }, size: { w: 0.95, h: 0.30, d: 0.24 }, rotY: -90, color: '#38bdf8', collider: false, range: 4.8, pitch: 22 },
      { id: 'm_m_ac2', name: 'แอร์ Master 18,000 BTU', type: 'mep_ac', floor: 2, pos: { x: -1.05, y: F2 + 2.35, z: 1.85 }, size: { w: 0.95, h: 0.30, d: 0.24 }, rotY: -90, color: '#38bdf8', collider: false, range: 4.4, pitch: 20 }
    ],
    pipes: [
      {
        id: 'm_m_pipe1', name: 'ท่อน้ำดีเข้าครัว & ซักล้าง', type: 'mep_pipe', pipeKind: 'water_in', floor: 1,
        pos: { x: 2.40, y: 0.20, z: -3.25 }, size: { w: 0.1, h: 0.1, d: 0.1 }, rotY: 0, color: '#38bdf8', collider: false,
        points: [
          { x: 3.15, y: 0.20, z: -0.50 },
          { x: 3.15, y: 0.20, z: -4.00 },
          { x: 0.20, y: 0.20, z: -4.00 },
          { x: 0.20, y: 0.75, z: -4.00 }
        ]
      }
    ]
  };

  return {
    version: 1,
    presetId: 'maple',
    mirrored: false,
    land: {
      width: 9.5,
      depth: 15.8,
      setbackFront: 2.1,
      setbackBack: 3.1,
      setbackLeft: 1.2,
      setbackRight: 0.0
    },
    rooms,
    extensions: [],
    furniture,
    mep
  };
}

/* ============================================================================
 * MODEL C: SUPALAI 138 (58.2 sq.wah | Detached 4 Bed, 3 Bath, 3 Parking)
 * Project: Supalai Park Ville 2 Bangna-Thepharak (T-156609)
 * ========================================================================== */
function buildSupalaiPreset() {
  const F1 = ARCH.FLOOR1_Y;
  const F2 = ARCH.FLOOR2_Y;

  const rooms = [
    // --- FLOOR 1 ---
    makeRoom({
      id: 'sup_bed4', name: 'Bedroom 4 (ห้องนอนชั้นล่าง)', floor: 1, floorStyle: 'tile1',
      cx: -1.80, cz: 2.60, w: 3.20, d: 3.20,
      walls: {
        south: { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.60, height: 1.35, sill: 0.75 }] },
        west:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.50, height: 1.35, sill: 0.75 }] },
        east:  { kind: 'int', openings: [{ type: 'door', offset: 1.05, width: 0.85, height: 2.00, sill: 0 }] },
        north: { kind: 'int', openings: [] }
      }
    }),
    makeRoom({
      id: 'sup_wc1', name: 'WC 1 (ห้องน้ำชั้น 1)', floor: 1, floorStyle: 'bath',
      cx: -3.60, cz: -0.10, w: 1.60, d: 2.20,
      walls: {
        west:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 0.70, height: 0.55, sill: 1.70 }] },
        south: { kind: 'ext', openings: [] },
        north: { kind: 'ext', openings: [] },
        east:  { kind: 'int', openings: [{ type: 'door', offset: -0.55, width: 0.75, height: 2.00, sill: 0 }] }
      }
    }),
    makeRoom({
      id: 'sup_stairs_f1', name: 'บันได L/U ขึ้นชั้น 2', floor: 1, roomRole: 'stairs_supalai', floorStyle: 'tile1',
      cx: -1.50, cz: -0.10, w: 2.60, d: 2.20,
      walls: {}
    }),
    makeRoom({
      id: 'sup_kitchen', name: 'ครัวปิด (Kitchen)', floor: 1, floorStyle: 'tile1',
      cx: -1.80, cz: -2.75, w: 3.20, d: 3.10,
      walls: {
        north: {
          kind: 'ext',
          openings: [
            { type: 'window', offset: -0.55, width: 1.30, height: 1.00, sill: 1.10 },
            { type: 'door', offset: 0.95, width: 0.85, height: 2.00, sill: 0 }
          ]
        },
        west:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.10, height: 1.00, sill: 1.10 }] },
        south: { kind: 'int', openings: [] },
        east:  { kind: 'int', openings: [{ type: 'door', offset: 0, width: 0.90, height: 2.00, sill: 0 }] }
      }
    }),
    makeRoom({
      id: 'sup_wash', name: 'ลานซักล้างหลังบ้าน (Wash)', floor: 1, roomRole: 'wash', floorStyle: 'exterior',
      cx: -1.80, cz: -4.95, w: 3.20, d: 1.30, y: ARCH.VERANDA_Y, h: 0.14, collider: false
    }),
    makeRoom({
      id: 'sup_veranda', name: 'เฉลียงหน้าบ้าน', floor: 1, roomRole: 'supalai_veranda', floorStyle: 'exterior', showLabel: false,
      cx: 1.90, cz: 4.80, w: 3.40, d: 1.20, y: ARCH.VERANDA_Y, h: 0.14, collider: false
    }),
    makeRoom({
      id: 'sup_living', name: 'Living (รับแขก)', floor: 1, floorStyle: 'tile1',
      cx: 1.70, cz: 2.25, w: 3.80, d: 3.90,
      walls: {
        south: { kind: 'ext', openings: [{ type: 'sliding', offset: 0.25, width: 2.40, height: 2.15, sill: 0 }] },
        east:  { kind: 'ext', openings: [{ type: 'sliding', offset: 0, width: 2.10, height: 2.20, sill: 0 }] },
        west:  'none',
        north: 'none'
      }
    }),
    makeRoom({
      id: 'sup_dining', name: 'Dining (ทานอาหาร)', floor: 1, floorStyle: 'tile1',
      cx: 1.70, cz: -2.00, w: 3.80, d: 4.60,
      walls: {
        east:  { kind: 'ext', openings: [{ type: 'sliding', offset: 0.30, width: 2.20, height: 2.20, sill: 0 }] },
        north: { kind: 'ext', openings: [{ type: 'sliding', offset: 0, width: 2.20, height: 2.10, sill: 0 }] },
        west:  'none',
        south: 'none'
      }
    }),
    makeRoom({
      id: 'sup_carport', name: 'โรงจอดรถโครงเหล็กดำ (2–3 จอด)', floor: 1, roomRole: 'carport', floorStyle: 'carport_stripe',
      cx: -2.75, cz: 7.50, w: 5.30, d: 5.10, y: ARCH.CARPORT_Y, h: 0.10, collider: false
    }),

    // --- FLOOR 2 ---
    makeRoom({
      id: 'sup_master_left', name: 'Master Bedroom (โซนเตียง)', floor: 2, floorStyle: 'wood2',
      cx: -1.60, cz: 2.80, w: 3.60, d: 3.60,
      walls: {
        south: { kind: 'ext', openings: [{ type: 'window', offset: -0.15, width: 2.20, height: 1.55, sill: 0.60 }] },
        west:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.25, height: 1.35, sill: 0.75 }] },
        east:  { kind: 'int', openings: [{ type: 'open', offset: 0.90, width: 1.45, height: 2.30, sill: 0 }] },
        north: { kind: 'int', openings: [{ type: 'door', offset: 1.20, width: 0.90, height: 2.00, sill: 0 }] }
      }
    }),
    makeRoom({
      id: 'sup_master_right', name: 'Master (แต่งตัว / ทำงาน)', floor: 2, floorStyle: 'wood2',
      cx: 1.90, cz: 3.15, w: 3.40, d: 2.90,
      walls: {
        south: {
          kind: 'ext',
          openings: [
            { type: 'window', offset: -1.10, width: 0.48, height: 1.95, sill: 0.20 },
            { type: 'sliding', offset: 0.35, width: 2.00, height: 2.15, sill: 0 }
          ]
        },
        east:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.20, height: 1.35, sill: 0.75 }] },
        north: { kind: 'int', openings: [{ type: 'door', offset: 0.55, width: 0.78, height: 2.00, sill: 0 }] },
        west:  'none'
      }
    }),
    makeRoom({
      id: 'sup_balcony', name: 'ระเบียงหน้าบ้าน (Balcony)', floor: 2, roomRole: 'balcony', floorStyle: 'exterior',
      cx: 1.90, cz: 5.05, w: 3.40, d: 0.90, y: F2 - 0.03, h: 1.05, collider: false
    }),
    makeRoom({
      id: 'sup_wc2', name: 'WC 2 (Master Ensuite)', floor: 2, floorStyle: 'bath',
      cx: 2.50, cz: 0.90, w: 2.20, d: 1.60,
      walls: {
        east:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 0.70, height: 0.60, sill: 1.65 }] },
        west:  { kind: 'int', openings: [] },
        north: { kind: 'int', openings: [] },
        south: 'none'
      }
    }),
    makeRoom({
      id: 'sup_wc3', name: 'WC 3 (ห้องน้ำรวมชั้น 2)', floor: 2, floorStyle: 'bath',
      cx: 2.50, cz: -0.70, w: 2.20, d: 1.60,
      walls: {
        east:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 0.70, height: 0.60, sill: 1.65 }] },
        west:  { kind: 'int', openings: [{ type: 'door', offset: 0, width: 0.75, height: 2.00, sill: 0 }] },
        north: { kind: 'int', openings: [] },
        south: 'none'
      }
    }),
    makeRoom({
      id: 'sup_stair_landing_f2', name: 'โถงชานพักบันได', floor: 2, floorStyle: 'wood2',
      cx: -3.60, cz: -0.10, w: 1.60, d: 2.20,
      walls: {
        west:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.50, height: 1.95, sill: 0.40 }] },
        south: { kind: 'ext', openings: [] },
        north: { kind: 'ext', openings: [] },
        east:  'none'
      }
    }),
    makeRoom({
      id: 'sup_stairs_f2', name: 'โถงบันได (DN)', floor: 2, roomRole: 'stairs_supalai_top', floorStyle: 'wood2', showLabel: false,
      cx: -1.80, cz: -0.10, w: 2.00, d: 2.20,
      walls: {}
    }),
    makeRoom({
      id: 'sup_hall_f2', name: 'โถงกลางชั้น 2', floor: 2, floorStyle: 'wood2', showLabel: false,
      cx: 0.30, cz: -0.10, w: 2.20, d: 2.20,
      walls: {}
    }),
    makeRoom({
      id: 'sup_hall_f2_front', name: 'โถงหน้า Master', floor: 2, floorStyle: 'wood2', showLabel: false,
      cx: 0.80, cz: 1.35, w: 1.20, d: 0.70,
      walls: {}
    }),
    makeRoom({
      id: 'sup_hall_f2_back', name: 'โถงหน้า Bed 2', floor: 2, floorStyle: 'wood2', showLabel: false,
      cx: 0.75, cz: -1.35, w: 1.30, d: 0.30,
      walls: {}
    }),
    makeRoom({
      id: 'sup_bed3', name: 'Bedroom 3 (หลังซ้าย)', floor: 2, floorStyle: 'wood2',
      cx: -1.65, cz: -2.75, w: 3.50, d: 3.10,
      walls: {
        west:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.45, height: 1.35, sill: 0.80 }] },
        north: { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.45, height: 1.35, sill: 0.80 }] },
        east:  { kind: 'int', openings: [] },
        south: { kind: 'int', openings: [{ type: 'door', offset: 1.20, width: 0.85, height: 2.00, sill: 0 }] }
      }
    }),
    makeRoom({
      id: 'sup_bed2', name: 'Bedroom 2 (หลังขวา)', floor: 2, floorStyle: 'wood2',
      cx: 1.85, cz: -2.90, w: 3.50, d: 2.80,
      walls: {
        north: { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.50, height: 1.35, sill: 0.80 }] },
        east:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.35, height: 1.35, sill: 0.80 }] },
        south: { kind: 'int', openings: [{ type: 'door', offset: -1.15, width: 0.85, height: 2.00, sill: 0 }] },
        west:  'none'
      }
    })
  ];

  const furniture = [
    // Floor 1 Bedroom 4 (bed against left wall -X, desk against back wall -Z)
    makeFurn('f_s_bed4',    'เตียง 5 ฟุต (Bed 4)',              'bed',             1, -2.30, F1,  3.15, 1.55, 0.98, 2.00,  90, '#cbd5e1'),
    makeFurn('f_s_desk4',   'โต๊ะทำงาน (Bed 4)',                'desk',            1, -2.10, F1,  1.45, 1.25, 0.76, 0.60,   0, '#8d6e63'),

    // Floor 1 Living (Front-Right: L-sofa against right wall +X, TV wall against left wall -X shared with Bed 4)
    makeFurn('f_s_sofa',    'โซฟาตัว L (Living)',               'sofa_l',          1,  2.65, F1,  2.75, 2.35, 0.85, 1.55, -90, '#475569'),
    makeFurn('f_s_coffee',  'โต๊ะกลางรับแขก',                   'coffee_table',    1,  1.50, F1,  2.80, 0.95, 0.42, 0.55,   0, '#94a3b8'),
    makeFurn('f_s_tv',      'ชั้นวางทีวี + TV 65"',             'tv_console',      1,  0.12, F1,  2.95, 1.80, 1.38, 0.42,  90, '#334155'),

    // Floor 1 Dining (Back-Right: 6-seater dining table + pendant lights + drawer console + AC)
    makeFurn('f_s_dining',  'โต๊ะอาหาร 6 ที่นั่ง',              'dining',          1,  1.75, F1, -1.95, 1.85, 0.76, 0.95,  90, '#a1887f'),
    makeFurn('f_s_pendant', 'โคมไฟห้อย Dining 3 ดวง',           'pendant_lights',  1,  1.75, F1 + 1.85, -1.95, 1.20, 0.85, 0.22, 90, '#1e293b', false),
    makeFurn('f_s_drawer',  'ตู้ลิ้นชักไม้โซน Dining',           'drawer_console',  1,  0.15, F1, -3.55, 1.25, 0.82, 0.42,  90, '#b08968'),
    makeFurn('f_s_ac_f1',   'แอร์ติดผนัง โซน Dining',           'ac',              1,  3.38, F1 + 2.32, -0.45, 0.95, 0.30, 0.24, -90, '#f8fafc', false),

    // Floor 1 Kitchen (2-sided counters: Sink+Stove along back wall -Z, Fridge+Counter along stair wall +Z)
    makeFurn('f_s_kcount_b','เคาน์เตอร์ครัวฝั่งหลัง (ซิงก์+เตา)', 'kitchen_counter', 1, -2.35, F1, -3.92, 1.95, 0.88, 0.62,   0, '#cbd5e1'),
    makeFurn('f_s_kcount_f','เคาน์เตอร์ฝั่งติดบันได',            'kitchen_counter', 1, -2.50, F1, -1.58, 1.55, 0.88, 0.60, 180, '#cbd5e1'),
    makeFurn('f_s_fridge',  'ตู้เย็น 2 ประตู',                  'fridge',          1, -1.25, F1, -1.62, 0.74, 1.78, 0.70, 180, '#64748b'),

    // Floor 1 Wash & WC 1 (open shower corner, sink, toilet)
    makeFurn('f_s_washer',  'เครื่องซักผ้า (ลานซักล้าง)',        'washer',          1, -2.75, ARCH.VERANDA_Y, -4.85, 0.65, 0.85, 0.65, 0, '#e2e8f0'),
    makeFurn('f_s_wc1_s',   'อ่างล้างหน้า WC 1',                'sink_vanity',     1, -3.95, F1,  0.55, 0.55, 0.85, 0.44,  90, '#f1f5f9'),
    makeFurn('f_s_wc1_t',   'ชักโครก WC 1',                     'toilet',          1, -3.95, F1, -0.15, 0.44, 0.78, 0.68,  90, '#f8fafc'),
    makeFurn('f_s_wc1_sh',  'มุมอาบน้ำ WC 1',                   'shower',          1, -3.60, F1, -0.82, 1.25, 1.90, 0.65, 180, '#93c5fd', false),

    // Floor 1 Cars under Freestanding Black Steel Carport
    makeFurn('f_s_car1',    'รถยนต์คันที่ 1 (Sedan)',            'car',             0, -3.95, ARCH.CARPORT_Y, 7.50, 1.82, 1.46, 4.45, 0, '#334155'),
    makeFurn('f_s_car2',    'รถยนต์คันที่ 2 (SUV)',              'car',             0, -1.55, ARCH.CARPORT_Y, 7.50, 1.88, 1.62, 4.55, 0, '#64748b'),

    // Floor 2 Master Left (6ft bed headboard against left wall -X, TV console on center divider wall)
    makeFurn('f_s_bed6',    'โครงเตียงไม้ 6 ฟุต (Master)',       'bed',             2, -2.25, F2,  2.95, 1.90, 1.05, 2.10,  90, '#b08968'),
    makeFurn('f_s_mtv',     'ชั้นวางทีวี Master',                'tv_console',      2, -0.12, F2,  3.25, 1.50, 1.30, 0.38, -90, '#334155'),
    makeFurn('f_s_ac_m',    'แอร์ติดผนัง Master',                'ac',              2, -1.60, F2 + 2.32,  1.20, 0.95, 0.30, 0.24,   0, '#f8fafc', false),

    // Floor 2 Master Right (Dressing/Wardrobe + Desk/Vanity facing Balcony & WC 2)
    makeFurn('f_s_ward_m',  'ตู้เสื้อผ้าบานเลื่อนขาว-ไม้ (Master)','wardrobe_sliding',2,  0.58, F2,  3.25, 2.00, 2.25, 0.58,  90, '#e5e0d8'),
    makeFurn('f_s_desk_m',  'โต๊ะทำงาน/เครื่องแป้ง Master',      'desk',            2,  3.12, F2,  3.15, 1.35, 0.76, 0.60, -90, '#a1887f'),

    // Floor 2 WC 2 (Master Ensuite — Middle-Right Front)
    makeFurn('f_s_wc2_s',   'อ่างล้างหน้า WC 2',                'sink_vanity',     2,  1.80, F2,  1.15, 0.65, 0.85, 0.45,  90, '#f1f5f9'),
    makeFurn('f_s_wc2_t',   'ชักโครก WC 2',                     'toilet',          2,  1.85, F2,  0.48, 0.44, 0.78, 0.68,  90, '#f8fafc'),
    makeFurn('f_s_wc2_sh',  'ฉากกระจกอาบน้ำ WC 2',              'shower',          2,  3.05, F2,  0.90, 0.95, 2.00, 1.45, -90, '#93c5fd', false),

    // Floor 2 WC 3 (Shared Bath — Middle-Right Back)
    makeFurn('f_s_wc3_s',   'อ่างล้างหน้า WC 3',                'sink_vanity',     2,  2.10, F2, -0.22, 0.65, 0.85, 0.45,   0, '#f1f5f9'),
    makeFurn('f_s_wc3_t',   'ชักโครก WC 3',                     'toilet',          2,  2.10, F2, -1.08, 0.44, 0.78, 0.68, 180, '#f8fafc'),
    makeFurn('f_s_wc3_sh',  'ฉากกระจกอาบน้ำ WC 3',              'shower',          2,  3.05, F2, -0.70, 0.95, 2.00, 1.45, -90, '#93c5fd', false),

    // Floor 2 Bedroom 3 (Back-Left: bed against left wall -X, desk against back wall -Z, wardrobe along right wall +X)
    makeFurn('f_s_bed3',    'เตียง 5 ฟุต (Bed 3)',              'bed',             2, -2.30, F2, -2.55, 1.60, 1.00, 2.05,  90, '#cbd5e1'),
    makeFurn('f_s_desk3',   'โต๊ะทำงาน (Bed 3)',                'desk',            2, -1.75, F2, -3.88, 1.30, 0.76, 0.60,   0, '#8d6e63'),
    makeFurn('f_s_ward_3',  'ตู้เสื้อผ้า (Bed 3)',              'wardrobe',        2, -0.25, F2, -2.90, 1.65, 2.20, 0.58, -90, '#d6cfc4'),

    // Floor 2 Bedroom 2 (Back-Right: bed back-right corner, sliding wardrobe against WC 3 wall, AC)
    makeFurn('f_s_bed2',    'เตียง 5 ฟุต (Bed 2)',              'bed',             2,  2.45, F2, -3.20, 1.60, 1.00, 2.05, -90, '#bfdbfe'),
    makeFurn('f_s_ward_2',  'ตู้เสื้อผ้าบานเลื่อนขาว-ไม้ (Bed 2)','wardrobe_sliding',2,  2.45, F2, -1.85, 1.90, 2.20, 0.58, 180, '#e5e0d8'),
    makeFurn('f_s_ac_b2',   'แอร์ติดผนัง Bed 2',                'ac',              2,  0.30, F2 + 2.32, -2.95, 0.90, 0.28, 0.24,  90, '#f8fafc', false)
  ];

  const mep = {
    wallType: 'aac',
    outlets: [
      { id: 'm_s_out1', name: 'ปลั๊กทีวี Living', type: 'mep_outlet', floor: 1, pos: { x: -0.05, y: 0.45, z: 2.95 }, size: { w: 0.14, h: 0.14, d: 0.08 }, rotY: 0, color: '#f59e0b', collider: false, heightFromFloor: 0.45 },
      { id: 'm_s_out2', name: 'ปลั๊กครัวหลังบ้าน', type: 'mep_outlet', floor: 1, pos: { x: -2.35, y: 1.10, z: -4.18 }, size: { w: 0.14, h: 0.14, d: 0.08 }, rotY: 0, color: '#f59e0b', collider: false, heightFromFloor: 1.10 },
      { id: 'm_s_out3', name: 'ปลั๊กหัวเตียง Master', type: 'mep_outlet', floor: 2, pos: { x: -3.28, y: F2 + 0.60, z: 1.95 }, size: { w: 0.14, h: 0.14, d: 0.08 }, rotY: 0, color: '#f59e0b', collider: false, heightFromFloor: 0.60 }
    ],
    wifis: [
      { id: 'm_s_wifi1', name: 'Router หลัก (โถง Living)', type: 'mep_wifi', floor: 1, pos: { x: 0.15, y: 1.20, z: 2.10 }, size: { w: 0.26, h: 0.20, d: 0.18 }, rotY: 0, color: '#22c55e', collider: false }
    ],
    airflows: [
      { id: 'm_s_ac1', name: 'แอร์ Dining ชั้น 1', type: 'mep_ac', floor: 1, pos: { x: 3.38, y: 2.32, z: -0.45 }, size: { w: 0.95, h: 0.30, d: 0.24 }, rotY: -90, color: '#38bdf8', collider: false, range: 4.8, pitch: 20 },
      { id: 'm_s_ac2', name: 'แอร์ Master ชั้น 2', type: 'mep_ac', floor: 2, pos: { x: -1.60, y: F2 + 2.32, z: 1.20 }, size: { w: 0.95, h: 0.30, d: 0.24 }, rotY: 0, color: '#38bdf8', collider: false, range: 4.5, pitch: 20 },
      { id: 'm_s_ac3', name: 'แอร์ Bed 2 ชั้น 2', type: 'mep_ac', floor: 2, pos: { x: 0.30, y: F2 + 2.32, z: -2.95 }, size: { w: 0.90, h: 0.28, d: 0.24 }, rotY: 90, color: '#38bdf8', collider: false, range: 3.8, pitch: 20 }
    ],
    pipes: [
      {
        id: 'm_s_pipe1', name: 'ท่อน้ำดีเข้าครัว & WC 1', type: 'mep_pipe', pipeKind: 'water_in', floor: 1,
        pos: { x: -3.60, y: 0.20, z: -4.90 }, size: { w: 0.1, h: 0.1, d: 0.1 }, rotY: 0, color: '#38bdf8', collider: false,
        points: [
          { x: -3.55, y: 0.20, z: -4.90 },
          { x: -3.55, y: 0.20, z: -3.90 },
          { x: -3.55, y: 0.20, z: -0.10 }
        ]
      }
    ]
  };

  return {
    version: 1,
    layoutRev: 2,
    presetId: 'supalai',
    mirrored: false,
    land: {
      width: 14.55, // 14.55 * 16.00 = 232.8 sq.m. = 58.2 sq.wah
      depth: 16.00,
      setbackFront: 5.60,
      setbackBack: 1.50,
      setbackLeft: 1.65,
      setbackRight: 4.90
    },
    rooms,
    extensions: [],
    furniture,
    mep
  };
}

/* ============================================================================
 * MODEL D: SUPALAI 58.2 (หน้างานจริง) — Real-Site Survey Edition
 * Detached 2-Story House, 58.2 sq.wah (13.70 x 17.00m), 4 Bed, 3 Bath, 3 Parking
 * ========================================================================== */
function buildSupalaiRealPreset() {
  const F1 = ARCH.FLOOR1_Y;
  const F2 = ARCH.FLOOR2_Y;

  const rooms = [
    // --- FLOOR 1 (Glossy White Granito Tile) ---
    makeRoom({
      id: 'sr_bed4', name: 'Bedroom 4 (ห้องนอนล่าง)', floor: 1, floorStyle: 'tile1',
      cx: -1.80, cz: 2.80, w: 3.40, d: 3.60,
      walls: {
        south: { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.60, height: 1.35, sill: 0.75, curtain: 'roman_beige' }] },
        west:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.50, height: 1.35, sill: 0.75, curtain: 'roman_beige' }] },
        east:  { kind: 'int', openings: [{ type: 'door', offset: 1.15, width: 0.85, height: 2.00, sill: 0 }] },
        north: { kind: 'int', openings: [] }
      }
    }),
    makeRoom({
      id: 'sr_wc1', name: 'WC 1 (ห้องน้ำชั้น 1)', floor: 1, floorStyle: 'bath',
      cx: -2.70, cz: -0.10, w: 1.60, d: 2.20,
      walls: {
        west:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 0.70, height: 0.50, sill: 1.75 }] },
        east:  { kind: 'int', openings: [{ type: 'door', offset: -0.55, width: 0.75, height: 2.00, sill: 0 }] },
        north: 'none',
        south: 'none'
      }
    }),
    makeRoom({
      id: 'sr_stairs_f1', name: 'บันไดไม้ขึ้นชั้น 2', floor: 1, roomRole: 'stairs_supalai', floorStyle: 'tile1',
      cx: -1.00, cz: -0.10, w: 1.80, d: 2.20,
      walls: {}
    }),
    makeRoom({
      id: 'sr_kitchen', name: 'ครัวปิด (Closed Kitchen)', floor: 1, floorStyle: 'kitchen_grey',
      cx: -1.80, cz: -2.75, w: 3.40, d: 3.10,
      walls: {
        north: {
          kind: 'ext',
          openings: [
            { type: 'window', offset: -0.55, width: 1.20, height: 1.05, sill: 1.05 },
            { type: 'door', offset: 0.98, width: 0.85, height: 2.00, sill: 0, leafColor: 'white' }
          ]
        },
        west:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.10, height: 0.95, sill: 1.15 }] },
        south: { kind: 'int', openings: [] },
        east:  {
          kind: 'int',
          openings: [
            { type: 'door', offset: -0.95, width: 0.85, height: 2.00, sill: 0 },
            { type: 'sliding', offset: 0.55, width: 1.15, height: 0.95, sill: 1.15 }
          ]
        }
      }
    }),
    makeRoom({
      id: 'sr_wash', name: 'ลานซักล้างครีม+คันกั้นน้ำ', floor: 1, roomRole: 'wash', floorStyle: 'wash_cream',
      cx: -1.80, cz: -5.00, w: 3.40, d: 1.40, y: ARCH.VERANDA_Y, h: 0.14, collider: false, hasCurb: true
    }),
    makeRoom({
      id: 'sr_veranda', name: 'เฉลียงหน้าบ้าน', floor: 1, roomRole: 'supalai_veranda', floorStyle: 'exterior', showLabel: false,
      cx: 1.85, cz: 5.20, w: 3.50, d: 1.20, y: ARCH.VERANDA_Y, h: 0.14, collider: false
    }),
    makeRoom({
      id: 'sr_living', name: 'Living (รับแขก)', floor: 1, floorStyle: 'tile1',
      cx: 1.75, cz: 2.35, w: 3.70, d: 4.50,
      walls: {
        south: { kind: 'ext', openings: [{ type: 'sliding', offset: 0.20, width: 2.40, height: 2.15, sill: 0, curtain: 'pleated_beige_sheer' }] },
        east:  { kind: 'ext', openings: [{ type: 'window', offset: -0.15, width: 2.10, height: 1.65, sill: 0.55, curtain: 'pleated_beige_sheer' }] },
        west:  'none',
        north: 'none'
      }
    }),
    makeRoom({
      id: 'sr_dining', name: 'Dining (ทานอาหาร)', floor: 1, floorStyle: 'tile1',
      cx: 1.75, cz: -2.10, w: 3.70, d: 4.40,
      walls: {
        east:  { kind: 'ext', openings: [{ type: 'sliding', offset: 0.15, width: 2.20, height: 2.20, sill: 0, curtain: 'pleated_beige_sheer' }] },
        north: { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.80, height: 1.40, sill: 0.75, curtain: 'pleated_beige_sheer' }] },
        west:  'none',
        south: 'none'
      }
    }),
    makeRoom({
      id: 'sr_carport', name: 'โรงจอดรถโครงเหล็กดำ-หลังคาขาว (2–3 จอด)', floor: 1, roomRole: 'carport', floorStyle: 'carport_stripe',
      cx: -2.65, cz: 7.65, w: 5.10, d: 5.30, y: ARCH.CARPORT_Y, h: 0.10, collider: false
    }),

    // --- FLOOR 2 (Brown Laminate Wood Floor) ---
    makeRoom({
      id: 'sr_master_left', name: 'Master Bedroom (โซนเตียง)', floor: 2, floorStyle: 'wood2',
      cx: -1.65, cz: 2.80, w: 3.70, d: 3.60,
      walls: {
        south: { kind: 'ext', openings: [{ type: 'sliding', offset: 0.15, width: 2.20, height: 2.15, sill: 0, curtain: 'pleated_beige_sheer' }] },
        west:  {
          kind: 'ext',
          openings: [
            { type: 'window', offset: -1.15, width: 0.55, height: 1.50, sill: 0.65, curtain: 'roman_darkgrey' },
            { type: 'window', offset:  1.15, width: 0.55, height: 1.50, sill: 0.65, curtain: 'roman_darkgrey' }
          ]
        },
        east:  'none',
        north: { kind: 'int', openings: [{ type: 'door', offset: 1.25, width: 0.90, height: 2.00, sill: 0 }] }
      }
    }),
    makeRoom({
      id: 'sr_master_right', name: 'Master (มุมแต่งตัว)', floor: 2, floorStyle: 'wood2',
      cx: 1.90, cz: 3.15, w: 3.40, d: 2.90,
      walls: {
        south: { kind: 'ext', openings: [{ type: 'window', offset: -0.25, width: 1.45, height: 1.45, sill: 0.70, curtain: 'roman_darkgrey' }] },
        east:  { kind: 'ext', openings: [] },
        north: { kind: 'int', openings: [{ type: 'door', offset: 0.35, width: 0.78, height: 2.00, sill: 0 }] },
        west:  'none'
      }
    }),
    makeRoom({
      id: 'sr_balcony', name: 'ระเบียง Master + ผนังบังตา', floor: 2, roomRole: 'balcony', floorStyle: 'exterior',
      cx: -1.55, cz: 5.05, w: 3.50, d: 0.90, y: F2 - 0.03, h: 1.05, collider: false, hasPrivacyScreen: true
    }),
    makeRoom({
      id: 'sr_wc2', name: 'WC 2 (Master Ensuite)', floor: 2, floorStyle: 'bath',
      cx: 2.50, cz: 0.90, w: 2.20, d: 1.60,
      walls: {
        east:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 0.75, height: 0.55, sill: 1.70 }] },
        west:  { kind: 'int', openings: [] },
        north: { kind: 'int', openings: [] },
        south: 'none'
      }
    }),
    makeRoom({
      id: 'sr_wc3', name: 'WC 3 (ห้องน้ำรวมชั้น 2)', floor: 2, floorStyle: 'bath',
      cx: 2.50, cz: -0.70, w: 2.20, d: 1.60,
      walls: {
        east:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 0.75, height: 0.55, sill: 1.70 }] },
        west:  { kind: 'int', openings: [{ type: 'door', offset: 0, width: 0.75, height: 2.00, sill: 0 }] },
        north: { kind: 'int', openings: [] },
        south: 'none'
      }
    }),
    makeRoom({
      id: 'sr_stair_landing_f2', name: 'ชานพักบันไดหน้าต่างสูง', floor: 2, floorStyle: 'wood2',
      cx: -2.90, cz: -0.10, w: 1.20, d: 2.20,
      walls: {
        west:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.25, height: 2.20, sill: 0.25, curtain: 'stair_sheer_beige' }] },
        north: 'none',
        south: 'none',
        east:  'none'
      }
    }),
    makeRoom({
      id: 'sr_stairs_f2', name: 'โถงบันได (DN)', floor: 2, roomRole: 'stairs_supalai_top', floorStyle: 'wood2', showLabel: false,
      cx: -1.20, cz: -0.10, w: 2.20, d: 2.20,
      walls: {}
    }),
    makeRoom({
      id: 'sr_hall_f2', name: 'โถงบันไดชั้น 2', floor: 2, floorStyle: 'wood2',
      cx: 0.65, cz: -0.10, w: 1.50, d: 2.20,
      walls: {}
    }),
    makeRoom({
      id: 'sr_hall_f2_front', name: 'โถงหน้า Master', floor: 2, floorStyle: 'wood2', showLabel: false,
      cx: 0.80, cz: 1.35, w: 1.20, d: 0.70,
      walls: {}
    }),
    makeRoom({
      id: 'sr_hall_f2_back', name: 'โถงหน้า Bed 3', floor: 2, floorStyle: 'wood2', showLabel: false,
      cx: 0.70, cz: -1.35, w: 1.40, d: 0.30,
      walls: {}
    }),
    makeRoom({
      id: 'sr_bed2', name: 'Bedroom 2 (หลังซ้าย)', floor: 2, floorStyle: 'wood2',
      cx: -1.75, cz: -2.75, w: 3.50, d: 3.10,
      walls: {
        west:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.45, height: 1.35, sill: 0.80, curtain: 'roman_darkgrey' }] },
        north: { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.45, height: 1.35, sill: 0.80, curtain: 'roman_darkgrey' }] },
        east:  { kind: 'int', openings: [] },
        south: { kind: 'int', openings: [{ type: 'door', offset: 1.15, width: 0.85, height: 2.00, sill: 0 }] }
      }
    }),
    makeRoom({
      id: 'sr_bed3', name: 'Bedroom 3 (หลังขวา)', floor: 2, floorStyle: 'wood2',
      cx: 1.80, cz: -2.90, w: 3.60, d: 2.80,
      walls: {
        north: { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.50, height: 1.35, sill: 0.80, curtain: 'roman_darkgrey' }] },
        east:  { kind: 'ext', openings: [{ type: 'window', offset: 0, width: 1.35, height: 1.25, sill: 0.75, curtain: 'roman_darkgrey' }] },
        south: { kind: 'int', openings: [{ type: 'door', offset: -1.15, width: 0.85, height: 2.00, sill: 0 }] },
        west:  'none'
      }
    })
  ];

  const furniture = [
    // Floor 1 Living: 4-gang TV + Power + LAN outlet panel on left wall shared with Bed 4
    makeFurn('f_sr_panel4',  'แผงปลั๊กไฟ+TV+LAN 4 ช่อง (Living)', 'outlet_panel_4', 1, -0.02, F1 + 0.45,  2.85, 0.36, 0.14, 0.04,  90, '#f8fafc', false),

    // Floor 1 Dining: Wall AC + 3 Black Ceiling Pendant Lights + Wooden Drawer Console
    makeFurn('f_sr_ac_f1',   'แอร์ติดผนัง โซน Dining',            'ac',                  1,  3.38, F1 + 2.32, -0.45, 0.95, 0.30, 0.24, -90, '#f8fafc', false),
    makeFurn('f_sr_pendant', 'โคมไฟห้อยเพดาน 3 ดวงสีดำ (Dining)', 'pendant_lights',      1,  1.75, F1 + 1.85, -2.05, 1.25, 0.85, 0.22,  90, '#111827', false),
    makeFurn('f_sr_drawer',  'ตู้ลิ้นชักไม้โซน Dining',           'drawer_console',      1,  0.15, F1,        -3.55, 1.30, 0.82, 0.44,  90, '#b08968'),

    // Floor 1 Kitchen: 2-sided built-in counters (Left & Right) with black stone top & grey wood-grain cabinets + wall cabinets
    makeFurn('f_sr_kc_l',    'เคาน์เตอร์ครัวฝั่งซ้าย (ท็อปหินดำ+ตู้แขวน)', 'kitchen_counter_real', 1, -3.12, F1, -2.75, 2.55, 0.88, 0.62,  90, '#8d9299', true, { hasOverhead: true, hasAppliances: false }),
    makeFurn('f_sr_kc_r',    'เคาน์เตอร์ครัวฝั่งขวา (ซิงก์+เตา+ฮู้ด)',      'kitchen_counter_real', 1, -0.48, F1, -2.95, 2.15, 0.88, 0.62, -90, '#8d9299', true, { hasOverhead: true, hasAppliances: true, hasHood: true }),

    // Floor 1 WC 1: Sink, Toilet, Dark-brown open shower zone + mosaic wall (NO glass partition)
    makeFurn('f_sr_wc1_s',   'อ่างล้างหน้า WC 1',                 'sink_vanity',         1, -3.22, F1,  0.55, 0.55, 0.85, 0.44,  90, '#f1f5f9'),
    makeFurn('f_sr_wc1_t',   'ชักโครก WC 1',                      'toilet',              1, -3.22, F1, -0.10, 0.44, 0.78, 0.68,  90, '#f8fafc'),
    makeFurn('f_sr_wc1_sh',  'โซนอาบน้ำพื้นน้ำตาลเข้ม+โมเสก WC 1', 'shower_open_dark',    1, -2.70, F1, -0.82, 1.48, 2.05, 0.72,   0, '#5c4033', false),

    // Floor 2 Hallway: Electrical Breaker Box mounted high on wall
    makeFurn('f_sr_breaker', 'ตู้ควบคุมไฟฟ้า (Breaker Box ชั้น 2)', 'breaker_box',       2,  1.32, F2 + 1.80, -0.10, 0.42, 0.30, 0.12, -90, '#f8fafc', false),

    // Floor 2 Master Left: 6ft wooden bed with light-grey headboard against left wall -X + Wall AC on north wall
    makeFurn('f_sr_bed6',    'เตียงไม้ 6 ฟุต หัวเตียงเทาอ่อน (Master)', 'bed',           2, -2.35, F2,  2.80, 1.90, 1.08, 2.10,  90, '#cbd5e1', true, { frameColor: '#9e7c5a', headboardColor: '#d1d5db' }),
    makeFurn('f_sr_ac_m',    'แอร์ติดผนัง Master Bedroom',         'ac',                 2, -1.65, F2 + 2.32,  1.15, 0.95, 0.30, 0.24,   0, '#f8fafc', false),

    // Floor 2 Master Right (Dressing Corner): White-wood sliding wardrobe against far right wall +X
    makeFurn('f_sr_ward_m',  'ตู้เสื้อผ้าบานเลื่อนขาว-ไม้ (Master)', 'wardrobe_sliding',  2,  3.22, F2,  3.15, 2.20, 2.25, 0.60, -90, '#e5e0d8'),

    // Floor 2 WC 2 (Master Ensuite): Sink left, Toilet middle, Sliding glass shower right with dark-grey wet floor
    makeFurn('f_sr_wc2_s',   'อ่างล้างหน้า WC 2',                 'sink_vanity',         2,  1.80, F2,  1.25, 0.60, 0.85, 0.45,  90, '#f1f5f9'),
    makeFurn('f_sr_wc2_t',   'ชักโครก WC 2',                      'toilet',              2,  1.85, F2,  0.52, 0.44, 0.78, 0.68,  90, '#f8fafc'),
    makeFurn('f_sr_wc2_sh',  'ฉากกั้นอาบน้ำกระจกบานเลื่อน WC 2',   'shower_sliding',      2,  3.05, F2,  0.90, 0.95, 2.00, 1.48, -90, '#475569', false),

    // Floor 2 WC 3 (Shared Bath): Sink, Toilet, Sliding glass shower right with dark-grey wet floor
    makeFurn('f_sr_wc3_s',   'อ่างล้างหน้า WC 3',                 'sink_vanity',         2,  2.05, F2, -0.22, 0.60, 0.85, 0.45,   0, '#f1f5f9'),
    makeFurn('f_sr_wc3_t',   'ชักโครก WC 3',                      'toilet',              2,  2.05, F2, -1.08, 0.44, 0.78, 0.68, 180, '#f8fafc'),
    makeFurn('f_sr_wc3_sh',  'ฉากกั้นอาบน้ำกระจกบานเลื่อน WC 3',   'shower_sliding',      2,  3.05, F2, -0.70, 0.95, 2.00, 1.48, -90, '#475569', false),

    // Floor 2 Bedroom 3 (Back-Right): Wall AC above right window + White-wood sliding wardrobe
    makeFurn('f_sr_ac_b3',   'แอร์ติดผนัง Bedroom 3 (เหนือหน้าต่างขวา)', 'ac',           2,  3.38, F2 + 2.28, -2.90, 0.92, 0.28, 0.24, -90, '#f8fafc', false),
    makeFurn('f_sr_ward_b3', 'ตู้เสื้อผ้าบานเลื่อนขาว-ไม้ (Bed 3)', 'wardrobe_sliding',   2,  2.10, F2, -1.85, 1.95, 2.25, 0.58, 180, '#e5e0d8')
  ];

  const mep = {
    wallType: 'aac',
    outlets: [
      { id: 'm_sr_out1', name: 'แผงปลั๊กไฟ+TV+LAN 4 ช่อง (ผนังทีวี Living)', type: 'mep_outlet', floor: 1, pos: { x: -0.02, y: 0.45, z: 2.85 }, size: { w: 0.28, h: 0.14, d: 0.08 }, rotY: 90, color: '#f59e0b', collider: false, heightFromFloor: 0.45 },
      { id: 'm_sr_out2', name: 'ปลั๊กไฟคู่ ห้องนอนล่าง (ผนังซ้าย)',          type: 'mep_outlet', floor: 1, pos: { x: -3.40, y: 0.35, z: 2.15 }, size: { w: 0.16, h: 0.14, d: 0.08 }, rotY: 90, color: '#f59e0b', collider: false, heightFromFloor: 0.35 },
      { id: 'm_sr_out3', name: 'ตู้เบรกเกอร์ / Breaker Box (โถงชั้น 2)',      type: 'mep_outlet', floor: 2, pos: { x:  1.32, y: F2 + 1.80, z: -0.10 }, size: { w: 0.36, h: 0.26, d: 0.10 }, rotY: -90, color: '#f59e0b', collider: false, heightFromFloor: 1.80 }
    ],
    wifis: [
      { id: 'm_sr_wifi1', name: 'จุดแนะนำ Router Wi-Fi (แผงปลั๊กทีวี+LAN Living)', type: 'mep_wifi', floor: 1, pos: { x: 0.08, y: 0.75, z: 2.85 }, size: { w: 0.26, h: 0.20, d: 0.18 }, rotY: 0, color: '#22c55e', collider: false }
    ],
    airflows: [
      { id: 'm_sr_ac1', name: 'แอร์ Dining ชั้น 1',          type: 'mep_ac', floor: 1, pos: { x:  3.38, y: 2.32,      z: -0.45 }, size: { w: 0.95, h: 0.30, d: 0.24 }, rotY: -90, color: '#38bdf8', collider: false, range: 4.8, pitch: 20 },
      { id: 'm_sr_ac2', name: 'แอร์ Master Bedroom ชั้น 2',  type: 'mep_ac', floor: 2, pos: { x: -1.65, y: F2 + 2.32, z:  1.15 }, size: { w: 0.95, h: 0.30, d: 0.24 }, rotY:   0, color: '#38bdf8', collider: false, range: 4.5, pitch: 20 },
      { id: 'm_sr_ac3', name: 'แอร์ Bedroom 3 ชั้น 2',       type: 'mep_ac', floor: 2, pos: { x:  3.38, y: F2 + 2.28, z: -2.90 }, size: { w: 0.92, h: 0.28, d: 0.24 }, rotY: -90, color: '#38bdf8', collider: false, range: 4.0, pitch: 22 }
    ],
    pipes: [
      {
        id: 'm_sr_pipe1', name: 'ท่อน้ำดีจากถังเก็บน้ำเข้าครัว & ลานซักล้าง', type: 'mep_pipe', pipeKind: 'water_in', floor: 1,
        pos: { x: -4.25, y: 0.20, z: -5.35 }, size: { w: 0.1, h: 0.1, d: 0.1 }, rotY: 0, color: '#38bdf8', collider: false,
        points: [
          { x: -4.25, y: 0.20, z: -5.35 },
          { x: -3.55, y: 0.20, z: -5.00 },
          { x: -3.55, y: 0.20, z: -2.75 },
          { x: -3.55, y: 0.20, z: -0.10 }
        ]
      }
    ]
  };

  return {
    version: 1,
    layoutRev: 1,
    presetId: 'supalai_real',
    mirrored: false,
    land: {
      width: 13.70, // 13.70 * 17.00 = 232.9 sq.m. = 58.2 sq.wah
      depth: 17.00,
      setbackFront: 5.90,
      setbackBack: 2.20,
      setbackLeft: 1.80,
      setbackRight: 4.80
    },
    rooms,
    extensions: [],
    furniture,
    mep
  };
}

export function createHousePreset(presetId) {
  if (presetId === 'maple') return buildMaplePreset();
  if (presetId === 'supalai') return buildSupalaiPreset();
  if (presetId === 'supalai_real') return buildSupalaiRealPreset();
  return buildAspenPreset();
}

/**
 * Clean data-level Mirror (Flip X) across rooms, walls/openings, extensions, furniture, MEP, and land setbacks.
 * Preserves positive geometry winding for valid GLB exports & accurate TransformControls / Joint math.
 */
export function mirrorHouseStateX(state) {
  state.mirrored = !state.mirrored;

  // Swap left/right setbacks
  const tmpL = state.land.setbackLeft;
  state.land.setbackLeft = state.land.setbackRight;
  state.land.setbackRight = tmpL;

  // Mirror rooms & swap east/west walls + negate north/south opening offsets
  for (const r of state.rooms) {
    r.pos.x = round2(-r.pos.x);
    r.rotY = normalizeDeg(-r.rotY);
    if (r.walls) {
      const oldE = r.walls.east;
      const oldW = r.walls.west;
      r.walls.east = oldW;
      r.walls.west = oldE;
      for (const side of ['north', 'south']) {
        const wDef = r.walls[side];
        if (wDef && typeof wDef === 'object' && Array.isArray(wDef.openings)) {
          for (const op of wDef.openings) {
            op.offset = round2(-(op.offset || 0));
          }
        }
      }
    }
  }

  // Mirror extensions & furniture
  for (const item of [...state.extensions, ...state.furniture]) {
    item.pos.x = round2(-item.pos.x);
    item.rotY = normalizeDeg(-item.rotY);
  }

  // Mirror MEP
  if (state.mep) {
    for (const item of [...state.mep.outlets, ...state.mep.wifis, ...state.mep.airflows]) {
      item.pos.x = round2(-item.pos.x);
      item.rotY = normalizeDeg(-item.rotY);
    }
    for (const pipe of state.mep.pipes) {
      pipe.pos.x = round2(-pipe.pos.x);
      if (Array.isArray(pipe.points)) {
        for (const pt of pipe.points) {
          pt.x = round2(-pt.x);
        }
      }
    }
  }

  return state;
}
