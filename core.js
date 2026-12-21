/* 공통: 3D 기본, 재질, 레벨 부품, 캐릭터·몬스터 모델, 소리 */
const $ = id => document.getElementById(id);
if (!window.THREE) { $('loading').textContent = '3D 화면을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 열어 주세요.'; throw new Error('no three'); }
const M = window.FracMath;

/* ---------- 저장 ---------- */
const KEY = 'xmasMathDungeon.v1';
let S = { avatar: null, unlocked: [], runs: [], progress: {}, seenEnt: [] };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
S.progress = S.progress || {};
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ---------- 캐릭터 옵션 ---------- */
const SKIN = ['#f5d6b8', '#e8b98f', '#c98b5d', '#8d5a3b'];
const HAIRC = ['#2b1d14', '#6b3e1f', '#c58a3c', '#e9d29a', '#b8322e'];
const OUTFIT = ['#d42b33', '#2f8a4a', '#8a5530', '#f2efe6', '#2d5fb8', '#7a4bb0'];
const HAIR = [['short', '짧은 머리'], ['curly', '곱슬 머리'], ['bob', '단발'], ['long', '긴 머리'], ['twin', '양갈래']];
const HATS = [['santa', '산타 모자'], ['elf', '엘프 모자'], ['antler', '루돌프 뿔'], ['beanie', '비니'], ['muffs', '귀마개'], ['none', '없음'], ['crown', '진저 왕관']];
const BOTTOM = [['pants', '바지'], ['skirt', '치마']];
const PRESETS = [
  { name: '산타 소년', skin: 0, hairStyle: 'short', hairC: 0, hat: 'santa', outfit: 0, bottom: 'pants', scarf: false },
  { name: '엘프 소년', skin: 1, hairStyle: 'short', hairC: 2, hat: 'elf', outfit: 1, bottom: 'pants', scarf: false },
  { name: '루돌프 소년', skin: 2, hairStyle: 'short', hairC: 1, hat: 'antler', outfit: 2, bottom: 'pants', scarf: true },
  { name: '눈사람 소년', skin: 0, hairStyle: 'curly', hairC: 0, hat: 'beanie', outfit: 3, bottom: 'pants', scarf: true },
  { name: '산타 소녀', skin: 1, hairStyle: 'long', hairC: 1, hat: 'santa', outfit: 0, bottom: 'skirt', scarf: false },
  { name: '엘프 소녀', skin: 0, hairStyle: 'twin', hairC: 3, hat: 'elf', outfit: 1, bottom: 'skirt', scarf: false },
  { name: '루돌프 소녀', skin: 3, hairStyle: 'bob', hairC: 0, hat: 'antler', outfit: 2, bottom: 'skirt', scarf: true },
  { name: '눈사람 소녀', skin: 2, hairStyle: 'long', hairC: 4, hat: 'muffs', outfit: 3, bottom: 'skirt', scarf: true }
];
let AV = Object.assign({ preset: 0 }, PRESETS[0], S.avatar || {});
if (AV.hairStyle === 'spiky') AV.hairStyle = AV.preset === 1 ? 'short' : 'curly';

/* ---------- 3D 기본 ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
$('view').appendChild(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color('#0b1220');
scene.fog = new THREE.Fog('#0b1220', 9, 30);
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 120);
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const hemi = new THREE.HemisphereLight('#4a5a8f', '#24140a', 0.55); scene.add(hemi);
const moon = new THREE.DirectionalLight('#9fb4ff', 0.35); moon.position.set(-6, 12, 4); scene.add(moon);

const matCache = {};
function mat(c, emissive) { const k = c + (emissive || ''); return matCache[k] || (matCache[k] = new THREE.MeshPhongMaterial({ color: c, flatShading: true, shininess: 6, emissive: emissive || '#000000' })); }
function texMat(tex, c = '#ffffff') { return new THREE.MeshPhongMaterial({ map: tex, color: c, flatShading: true, shininess: 4 }); }
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function rep(tex, x, y) { const t = tex.clone(); t.needsUpdate = true; t.repeat.set(x, y); return t; }

const TEX = {
  stripe: canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#f6f3ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#d42b33'; for (let i = -64; i < 128; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 16, 0); g.lineTo(i + 80, 64); g.lineTo(i + 64, 64); g.fill(); } }),
  checker: canvasTex(256, 256, g => { const a = ['#5a2226', '#bfa77f']; for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = a[(x + y) % 2]; g.fillRect(x * 128, y * 128, 128, 128); } g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 4; g.strokeRect(0, 0, 256, 256); g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke(); }),
  iron: canvasTex(256, 256, g => { g.fillStyle = '#2a2a30'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { g.fillStyle = (x + y) % 2 ? '#3a3a42' : '#33333a'; g.fillRect(x * 128 + 4, y * 128 + 4, 120, 120); g.fillStyle = '#55555f'; [[12, 12], [112, 12], [12, 112], [112, 112]].forEach(([a, b]) => { g.beginPath(); g.arc(x * 128 + a, y * 128 + b, 5, 0, 7); g.fill(); }); } }),
  wood: canvasTex(256, 256, g => { for (let i = 0; i < 8; i++) { g.fillStyle = ['#5b3a22', '#664229', '#53341e'][i % 3]; g.fillRect(0, i * 32, 256, 31); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect((i * 97) % 256, i * 32, 3, 32); } }),
  brick: canvasTex(256, 128, g => { g.fillStyle = '#3a1f10'; g.fillRect(0, 0, 256, 128); const cs = ['#6a3a1e', '#5e331a', '#724022']; for (let r = 0; r < 4; r++) for (let c = -1; c < 5; c++) { g.fillStyle = cs[(r * 3 + c + 9) % 3]; g.fillRect(c * 64 + (r % 2) * 32 + 3, r * 32 + 3, 58, 26); } }),
  soot: canvasTex(256, 128, g => { g.fillStyle = '#17120f'; g.fillRect(0, 0, 256, 128); const cs = ['#3a2c25', '#30241e', '#42322a']; for (let r = 0; r < 4; r++) for (let c = -1; c < 5; c++) { g.fillStyle = cs[(r * 3 + c + 9) % 3]; g.fillRect(c * 64 + (r % 2) * 32 + 3, r * 32 + 3, 58, 26); } }),
  paper: canvasTex(256, 128, g => { g.fillStyle = '#3c1e2a'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#5a2d3d'; g.lineWidth = 10; for (let x = 0; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 128); g.stroke(); } g.fillStyle = '#c99a3c'; for (let x = 16; x < 256; x += 64) for (let y = 20; y < 128; y += 50) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } })
};

/* ---------- 현재 레벨 ---------- */
let root = null, L = null;
function newLevel(id) {
  if (root) scene.remove(root);
  root = new THREE.Group(); scene.add(root);
  L = { id, walls: [], wallMeshes: [], flick: [], clickables: [], areas: [], zones: [], gates: [], doors: [], floors: [], ramps: [], slow: [], push: [], monsters: [], boss: null, mazes: [], treasures: [], plats: [], scares: [], pickups: [], spawn: new THREE.Vector3(), spawnRot: Math.PI, fog: [9, 30], tick: [] };
  return L;
}
const mesh = (geo, m, x = 0, y = 0, z = 0, parent) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); (parent || root).add(o); return o; };
function plight(c, i, d, x, y, z, f = 0) { const l = new THREE.PointLight(c, i, d, 1.6); l.position.set(x, y, z); root.add(l); if (f) L.flick.push({ l, base: i, f }); return l; }
function block(x1, z1, x2, z2, h, m, y0 = 0, collide = true) {
  const w = Math.abs(x2 - x1), d = Math.abs(z2 - z1);
  const o = mesh(new THREE.BoxGeometry(w, h, d), m, (x1 + x2) / 2, y0 + h / 2, (z1 + z2) / 2);
  const c = { minX: Math.min(x1, x2), maxX: Math.max(x1, x2), minZ: Math.min(z1, z2), maxZ: Math.max(z1, z2), on: collide, o };
  if (collide) L.walls.push(c);
  return c;
}
const solid = (x, z, r) => L.walls.push({ minX: x - r, maxX: x + r, minZ: z - r, maxZ: z + r, on: true });
const WH = 4.6;
function wall(x1, z1, x2, z2, y0 = 0, tex = TEX.brick, trim = '#f1ead8', h = WH) {
  const len = Math.max(Math.abs(x2 - x1), Math.abs(z2 - z1));
  const c = block(x1, z1, x2, z2, h + y0, texMat(rep(tex, len / 2.5, (h + y0) / 1.25)), 0); L.wallMeshes.push(c.o);
  if (trim) { const horiz = Math.abs(x2 - x1) > Math.abs(z2 - z1); mesh(new THREE.BoxGeometry(horiz ? len : 0.62, 0.16, horiz ? 0.62 : len), mat(trim), (x1 + x2) / 2, y0 + 3.5, (z1 + z2) / 2); }
  return c;
}
function floor(x1, z1, x2, z2, y = 0, tex = TEX.checker, tile = 2) {
  const w = x2 - x1, d = z1 - z2;
  const f = mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshLambertMaterial({ map: rep(tex, w / tile, d / tile) }), (x1 + x2) / 2, y + 0.001, (z1 + z2) / 2); f.rotation.x = -Math.PI / 2;
  if (y > 0) mesh(new THREE.BoxGeometry(w, y, d), mat('#2a1a10'), (x1 + x2) / 2, y / 2 - 0.01, (z1 + z2) / 2);
  L.floors.push({ x1, x2, z1: z2, z2: z1, y });
  return f;
}
function ramp(x1, x2, zA, zB, yA, yB, stepCol = '#6a3d1e') { // zA에서 yA, zB에서 yB (계단 모양)
  L.ramps.push({ x1, x2, zA, zB, yA, yB });
  const n = 9, dz = (zB - zA) / n, dy = (yB - yA) / n;
  for (let i = 0; i < n; i++) { const h = yA + dy * (i + 1); mesh(new THREE.BoxGeometry(x2 - x1, Math.max(0.05, h), Math.abs(dz) + 0.02), mat(i % 2 ? stepCol : '#7a4a26'), (x1 + x2) / 2, h / 2, zA + dz * (i + 0.5)); }
}
function groundAt(x, z) {
  for (const r of L.ramps) { const lo = Math.min(r.zA, r.zB), hi = Math.max(r.zA, r.zB); if (x >= r.x1 - 0.5 && x <= r.x2 + 0.5 && z >= lo && z <= hi) return r.yA + (r.yB - r.yA) * (z - r.zA) / (r.zB - r.zA); }
  let y = 0; for (const f of L.floors) if (x >= f.x1 && x <= f.x2 && z >= f.z1 && z <= f.z2) y = Math.max(y, f.y);
  return y;
}
function windowAt(x, y, z, rotY) {
  const g = new THREE.Group(); g.position.set(x, y + 2.3, z); g.rotation.y = rotY; root.add(g);
  mesh(new THREE.BoxGeometry(1.6, 2, 0.1), mat('#9fc3ff', '#5a7fd0'), 0, 0, 0, g);
  [[1.8, 0.14, 0, 1.05], [1.8, 0.14, 0, -1.05], [0.1, 2, 0, 0], [1.6, 0.1, 0, 0.2]].forEach(([w, h, x, y]) => mesh(new THREE.BoxGeometry(w, h, 0.2), mat('#2a170b'), x, y, 0, g));
}
function candy(x, z, y = 0, h = 3.2, r = 0.18) { mesh(new THREE.CylinderGeometry(r, r, h, 8), texMat(rep(TEX.stripe, 1, h * 1.5)), x, y + h / 2, z); mesh(new THREE.TorusGeometry(0.35, r, 6, 10, Math.PI), texMat(TEX.stripe), x + 0.35, y + h, z); }
function xmasTree(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); root.add(g);
  mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.6, 6), mat('#4a2a14'), 0, 0.3, 0, g);
  [[1.4, 1.4, 0.9], [1.1, 1.2, 1.8], [0.75, 1, 2.6]].forEach(([r, h, y]) => mesh(new THREE.ConeGeometry(r, h, 7), mat('#1f6b3a'), 0, y, 0, g));
  mesh(new THREE.OctahedronGeometry(0.26), mat('#f4c34e', '#c08a10'), 0, 3.25, 0, g);
  const cols = ['#d42b33', '#f4c34e', '#5ab0ff', '#f6f3ea'];
  for (let i = 0; i < 14; i++) { const a = i * 2.4, y = 0.6 + (i % 7) * 0.33, r = 1.25 - y * 0.32; mesh(new THREE.IcosahedronGeometry(0.09, 0), mat(cols[i % 4], cols[i % 4]), Math.cos(a) * r, y, Math.sin(a) * r, g); }
  [['#d42b33', 0.9, 0.2], ['#2d5fb8', -0.8, 0.6], ['#f4c34e', 0.3, 1.1]].forEach(([c, x, z]) => { mesh(new THREE.BoxGeometry(0.6, 0.45, 0.6), mat(c), x, 0.22, z, g); mesh(new THREE.BoxGeometry(0.64, 0.08, 0.14), mat('#f6f3ea'), x, 0.47, z, g); });
  solid(x, z, 1.3 * s);
  plight('#ffb35a', 1.3, 11, x + 0.8, 2.6, z - 0.4, 0.15);
  return g;
}
// 글자 팻말 (스프라이트)
function signSprite(x, y, z, w = 4, h = 1) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.round(512 * h / w); const tex = new THREE.CanvasTexture(cv);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, fog: false })); sp.scale.set(w, h, 1); sp.position.set(x, y, z); root.add(sp);
  sp.userData.set = (lines, col = '#d42b33') => {
    const g = cv.getContext('2d'), H = cv.height; g.clearRect(0, 0, 512, H); g.fillStyle = col; g.beginPath(); g.roundRect ? g.roundRect(6, 6, 500, H - 12, 28) : g.rect(6, 6, 500, H - 12); g.fill();
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; const L_ = [].concat(lines);
    L_.forEach((t, i) => { const big = i === 0; g.font = `${big ? Math.min(52, H * 0.42 / L_.length * 1.6) : 30}px Jua, sans-serif`; g.fillText(t, 256, H * (i + 0.5) / L_.length + (L_.length > 1 ? (big ? 6 : -4) : 4)); });
    tex.needsUpdate = true;
  };
  return sp;
}
// 사탕 창살 문
function gate(z, y = 0, onOpenMsg = '') {
  const g = new THREE.Group(); g.position.set(0, y, z); root.add(g);
  for (let i = -3; i <= 3; i++) mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.6, 6), texMat(rep(TEX.stripe, 1, 5)), i * 0.45, 1.8, 0, g);
  mesh(new THREE.BoxGeometry(3.4, 0.3, 0.4), mat('#2f8a4a'), 0, 3.6, 0, g);
  const c = { minX: -1.6, maxX: 1.6, minZ: z - 0.3, maxZ: z + 0.3, on: true, g, y, msg: onOpenMsg, sp: signSprite(0, y + 4.3, z + 0.4) };
  L.walls.push(c); L.gates.push(c);
  return c;
}
// 그림 액자 지도 (누르면 크게)
function wallMap(x, y, z, rotY, w = 2.6) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; root.add(g);
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 720; const tex = new THREE.CanvasTexture(cv);
  mesh(new THREE.BoxGeometry(w + 0.3, w * 0.7 + 0.3, 0.12), mat('#6a3d1e'), 0, 0, 0, g);
  const pic = mesh(new THREE.PlaneGeometry(w, w * 0.7), new THREE.MeshBasicMaterial({ map: tex, fog: false }), 0, 0, 0.07, g);
  const lamp = mesh(new THREE.BoxGeometry(0.6, 0.08, 0.2), mat('#f4c34e', '#a07010'), 0, w * 0.35 + 0.3, 0.15, g);
  pic.userData.map = true; L.clickables.push(pic);
  L.mapTex = { cv, tex };
  if (L.id === 'hub') plight('#ffe2a8', 0.6, 4, x + Math.sin(rotY) * 1.2, y + 1, z + Math.cos(rotY) * 1.2);
  const tag = signSprite(x + Math.sin(rotY) * 0.3, y - w * 0.35 - 0.5, z + Math.cos(rotY) * 0.3, 2.6, 0.45); tag.userData.set('지도를 눌러 크게 보기', '#2a170b');
  return pic;
}

/* ---------- 캐릭터 ---------- */
const shadowGeo = new THREE.CircleGeometry(0.5, 12), shadowMat = new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.35, depthWrite: false });
function addShadow(g, s = 1) { const o = mesh(shadowGeo, shadowMat, 0, 0.02, 0, g); o.rotation.x = -Math.PI / 2; o.scale.setScalar(s); }
function limb(g, w, h, d, m, x, y) { const p = new THREE.Group(); p.position.set(x, y, 0); g.add(p); mesh(new THREE.BoxGeometry(w, h, d), m, 0, -h / 2, 0, p); return p; }
function makeAvatar(o) {
  const g = new THREE.Group();
  const skin = mat(SKIN[o.skin]), cloth = mat(OUTFIT[o.outfit]), hairM = mat(HAIRC[o.hairC]);
  const trim = mat(o.outfit === 3 ? '#d42b33' : '#f6f3ea'), boot = mat('#3a2418'), pantsM = mat(o.outfit === 3 ? '#2d5fb8' : '#2d2d3a');
  const legM = o.bottom === 'skirt' ? mat('#f0e6d6') : pantsM;
  const lL = limb(g, 0.22, 0.62, 0.24, legM, -0.14, 0.78), lR = limb(g, 0.22, 0.62, 0.24, legM, 0.14, 0.78);
  [lL, lR].forEach(l => mesh(new THREE.BoxGeometry(0.26, 0.2, 0.34), boot, 0, -0.6, 0.04, l));
  mesh(new THREE.CylinderGeometry(0.3, 0.37, 0.72, 7), cloth, 0, 1.12, 0, g);
  mesh(new THREE.CylinderGeometry(0.39, 0.39, 0.1, 7), trim, 0, 0.8, 0, g);
  mesh(new THREE.CylinderGeometry(0.375, 0.375, 0.07, 7), mat('#2a1a10'), 0, 0.98, 0, g);
  mesh(new THREE.BoxGeometry(0.12, 0.1, 0.06), mat('#f4c34e'), 0, 0.98, 0.37, g);
  mesh(new THREE.BoxGeometry(0.08, 0.5, 0.05), trim, 0, 1.2, 0.33, g);
  if (o.bottom === 'skirt') { mesh(new THREE.CylinderGeometry(0.34, 0.52, 0.34, 8), cloth, 0, 0.7, 0, g); mesh(new THREE.CylinderGeometry(0.53, 0.53, 0.07, 8), trim, 0, 0.53, 0, g); }
  const aL = limb(g, 0.17, 0.56, 0.19, cloth, -0.42, 1.42), aR = limb(g, 0.17, 0.56, 0.19, cloth, 0.42, 1.42);
  [aL, aR].forEach(a => { mesh(new THREE.BoxGeometry(0.2, 0.08, 0.22), trim, 0, -0.5, 0, a); mesh(new THREE.IcosahedronGeometry(0.1, 0), mat('#2f8a4a'), 0, -0.62, 0, a); });
  mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.2, 7), skin, 0, 1.56, 0, g); // 짧은 목
  const head = new THREE.Group(); head.position.y = 1.93; g.add(head);
  mesh(new THREE.IcosahedronGeometry(0.34, 1), skin, 0, 0, 0, head);
  [-0.12, 0.12].forEach(x => { mesh(new THREE.BoxGeometry(0.07, 0.1, 0.04), mat('#1d1720'), x, 0.02, 0.31, head); mesh(new THREE.BoxGeometry(0.08, 0.05, 0.03), mat('#f19a9a'), x * 1.45, -0.09, 0.28, head); });
  mesh(new THREE.BoxGeometry(0.1, 0.03, 0.03), mat('#8a2a2a'), 0, -0.13, 0.31, head);
  const c1 = mesh(new THREE.SphereGeometry(0.37, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.52), hairM, 0, 0.02, -0.03, head); c1.rotation.x = -0.45;
  if (o.hairStyle === 'curly') for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, t = mesh(new THREE.IcosahedronGeometry(0.13, 0), hairM, Math.cos(a) * 0.22, 0.24 + Math.sin(i * 1.7) * 0.03, Math.sin(a) * 0.22 - 0.06, head); t.scale.set(1, 0.75, 1); }
  if (o.hairStyle === 'bob') { // 단발: 뒤·옆은 턱선까지 감싸고 앞은 얼굴을 비우고 앞머리
    const hd = hairM.clone(); hd.side = THREE.DoubleSide;
    const shell = mesh(new THREE.SphereGeometry(0.4, 12, 8, Math.PI / 2 + 0.95, Math.PI * 2 - 1.9, 0, Math.PI * 0.7), hd, 0, 0.02, -0.02, head); shell.scale.set(1.04, 1.02, 1);
    mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.1, 12, 1, true, 0.95, Math.PI * 2 - 1.9), hd, 0, -0.22, -0.02, head);
    const bang = mesh(new THREE.SphereGeometry(0.385, 12, 6, 0, Math.PI * 2, 0, Math.PI * 0.36), hairM, 0, 0.02, 0.01, head); bang.rotation.x = 0.18;
  }
  if (o.hairStyle === 'long') { mesh(new THREE.BoxGeometry(0.72, 0.85, 0.24), hairM, 0, -0.38, -0.22, head); [-0.34, 0.34].forEach(x => mesh(new THREE.BoxGeometry(0.1, 0.55, 0.3), hairM, x, -0.2, -0.02, head)); }
  if (o.hairStyle === 'twin') [-0.42, 0.42].forEach(x => { mesh(new THREE.IcosahedronGeometry(0.16, 0), hairM, x, 0.05, -0.08, head); const t = mesh(new THREE.ConeGeometry(0.13, 0.55, 5), hairM, x * 1.1, -0.32, -0.08, head); t.rotation.x = Math.PI; });
  const hat = o.hat;
  if (hat === 'santa' || hat === 'elf') {
    const col = hat === 'santa' ? mat('#d42b33') : mat('#2f8a4a');
    const hh = hat === 'elf' ? 0.85 : 0.7, c = mesh(new THREE.ConeGeometry(0.34, hh, 8), col, 0, 0.2 + hh / 2, -0.04, head); c.rotation.x = -0.08;
    mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.12, 8), hat === 'santa' ? mat('#f6f3ea') : mat('#a8322e'), 0, 0.2, -0.02, head);
    mesh(new THREE.IcosahedronGeometry(0.1, 0), hat === 'santa' ? mat('#f6f3ea') : mat('#f4c34e', '#7a5a10'), 0, 0.2 + hh, -0.04 - hh * 0.08, head);
    if (hat === 'elf') [-0.36, 0.36].forEach(x => { const e = mesh(new THREE.ConeGeometry(0.07, 0.26, 4), skin, x, 0.04, 0, head); e.rotation.z = -Math.sign(x) * 1.2; });
  } else if (hat === 'antler') {
    mesh(new THREE.TorusGeometry(0.36, 0.03, 4, 12, Math.PI), mat('#4a2a14'), 0, 0.12, 0, head);
    [-1, 1].forEach(s => { const a = mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.45, 5), mat('#8a5530'), s * 0.26, 0.42, 0, head); a.rotation.z = -s * 0.35; const b = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 5), mat('#8a5530'), s * 0.38, 0.5, 0, head); b.rotation.z = -s * 1.1; });
    mesh(new THREE.IcosahedronGeometry(0.07, 0), mat('#ff3b3b', '#b01010'), 0, -0.04, 0.34, head);
  } else if (hat === 'beanie') {
    const b = mesh(new THREE.SphereGeometry(0.39, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.5), o.outfit === 3 ? mat('#d42b33') : cloth, 0, 0.05, -0.02, head); b.rotation.x = -0.2;
    mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.12, 8), mat('#f6f3ea'), 0, 0.08, -0.02, head);
    mesh(new THREE.IcosahedronGeometry(0.12, 0), mat('#f6f3ea'), 0, 0.46, -0.1, head);
  } else if (hat === 'muffs') {
    mesh(new THREE.TorusGeometry(0.37, 0.035, 4, 12, Math.PI), mat('#d42b33'), 0, 0.02, -0.02, head);
    [-0.37, 0.37].forEach(x => mesh(new THREE.IcosahedronGeometry(0.14, 0), mat('#f6f3ea'), x, 0, 0, head));
  } else if (hat === 'crown') {
    mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.16, 8), mat('#b06a2e'), 0, 0.33, -0.02, head);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; mesh(new THREE.ConeGeometry(0.07, 0.2, 4), mat('#f4c34e', '#6a4a08'), Math.cos(a) * 0.28, 0.5, Math.sin(a) * 0.28 - 0.02, head); }
    mesh(new THREE.IcosahedronGeometry(0.06, 0), mat('#d42b33', '#7a1010'), 0, 0.34, 0.31, head);
  }
  if (o.scarf) { const sc = mat(o.outfit === 0 ? '#2f8a4a' : '#d42b33'); mesh(new THREE.TorusGeometry(0.26, 0.08, 5, 10), sc, 0, 1.5, 0, g).rotation.x = Math.PI / 2; mesh(new THREE.BoxGeometry(0.14, 0.4, 0.06), sc, 0.14, 1.3, 0.27, g); }
  addShadow(g);
  g.userData = { lL, lR, aL, aR, head };
  return g;
}
function walkAnim(a, t, k) { const u = a.userData, s = Math.sin(t * 11) * 0.7 * k; u.lL.rotation.x = s; u.lR.rotation.x = -s; u.aL.rotation.x = -s * 0.8; u.aR.rotation.x = s * 0.8; }

/* ---------- 몬스터 모델 ---------- */
const MONSTERS = {
  cookie(burnt) {
    const g = new THREE.Group(), b = new THREE.Group(); g.add(b);
    const m = mat(burnt ? '#4b2a15' : '#a8642f'), ice = mat('#f6f3ea');
    mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.2, 10), m, 0, 1.32, 0, b).rotation.x = Math.PI / 2;
    const body = mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.2, 10), m, 0, 0.78, 0, b); body.rotation.x = Math.PI / 2; body.scale.set(1, 1, 1.35);
    const aL = limb(b, 0.24, 0.5, 0.18, m, -0.42, 1.0), aR = limb(b, 0.24, 0.5, 0.18, m, 0.42, 1.0); aL.rotation.z = -1; aR.rotation.z = 1;
    const lL = limb(b, 0.26, 0.5, 0.18, m, -0.18, 0.5), lR = limb(b, 0.26, 0.5, 0.18, m, 0.18, 0.5);
    [-0.12, 0.12].forEach(x => mesh(new THREE.IcosahedronGeometry(0.07, 0), mat('#ff2a2a', '#ff1010'), x, 1.38, 0.11, b));
    mesh(new THREE.BoxGeometry(0.26, 0.04, 0.03), ice, 0, 1.22, 0.11, b);
    [0.9, 0.72].forEach((y, i) => mesh(new THREE.IcosahedronGeometry(0.055, 0), mat(i ? '#2f8a4a' : '#d42b33'), 0, y, 0.12, b));
    addShadow(g, 0.9);
    g.userData = { b, lL, lR, hand: aR, handBase: aR.rotation.x, walk: 'waddle' };
    return g;
  },
  muffin() {
    const g = new THREE.Group(), b = new THREE.Group(); g.add(b);
    const cup = mesh(new THREE.CylinderGeometry(0.5, 0.36, 0.6, 10), mat('#3f6fb8'), 0, 0.42, 0, b);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; mesh(new THREE.BoxGeometry(0.05, 0.6, 0.05), mat('#2a4f8a'), Math.cos(a) * 0.44, 0.42, Math.sin(a) * 0.44, b); }
    const top = mesh(new THREE.SphereGeometry(0.58, 9, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), mat('#7a4220'), 0, 0.7, 0, b);
    for (let i = 0; i < 7; i++) mesh(new THREE.IcosahedronGeometry(0.06, 0), mat('#2a140a'), Math.cos(i * 2.1) * 0.32, 1.0 + (i % 2) * 0.08, Math.sin(i * 2.1) * 0.32, b);
    [-0.17, 0.17].forEach(x => mesh(new THREE.IcosahedronGeometry(0.08, 0), mat('#ffd23a', '#ffb000'), x, 0.9, 0.46, b));
    mesh(new THREE.BoxGeometry(0.3, 0.06, 0.03), mat('#1a0b05'), 0, 0.74, 0.5, b);
    const flame = mesh(new THREE.ConeGeometry(0.18, 0.55, 6), mat('#ff8a1a', '#ff5a00'), 0, 1.5, 0, b);
    mesh(new THREE.ConeGeometry(0.09, 0.3, 5), mat('#ffe26a', '#ffcc00'), 0, 1.42, 0.02, b);
    addShadow(g, 0.9);
    g.userData = { b, flame, walk: 'hop' };
    return g;
  },
  cakeGolem() {
    const g = new THREE.Group(), b = new THREE.Group(); g.add(b);
    const cake = mat('#5a2f1d'), cream = mat('#f3e8d6'), berry = mat('#d42b33', '#3a0505');
    [[1.6, 1.3, 0.65], [1.2, 1.1, 1.85], [0.8, 0.9, 2.85]].forEach(([r, h, y]) => {
      mesh(new THREE.CylinderGeometry(r, r * 1.04, h, 9), cake, 0, y, 0, b);
      mesh(new THREE.CylinderGeometry(r * 1.06, r * 1.06, 0.14, 9), cream, 0, y + h / 2, 0, b);
      for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.3 + (i % 3) * 0.12, 5), cream, Math.cos(a) * r, y + h / 2 - 0.2, Math.sin(a) * r, b); mesh(new THREE.IcosahedronGeometry(0.13, 0), berry, Math.cos(a + 0.3) * r * 0.8, y + h / 2 + 0.12, Math.sin(a + 0.3) * r * 0.8, b); }
    });
    [-0.42, 0.42].forEach(x => mesh(new THREE.IcosahedronGeometry(0.2, 0), mat('#ff2020', '#ff0000'), x, 2.0, 1.12, b));
    [-0.42, 0.42].forEach(x => { const e = mesh(new THREE.BoxGeometry(0.45, 0.08, 0.05), mat('#1a0b05'), x, 2.28, 1.16, b); e.rotation.z = x > 0 ? 0.35 : -0.35; });
    mesh(new THREE.BoxGeometry(0.9, 0.3, 0.1), mat('#1a0b05'), 0, 1.62, 1.17, b);
    for (let i = 0; i < 5; i++) mesh(new THREE.ConeGeometry(0.06, 0.16, 4), cream, -0.32 + i * 0.16, 1.71, 1.2, b).rotation.x = Math.PI;
    mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.6, 6), mat('#f6f3ea'), 0, 3.6, 0, b);
    const flame = mesh(new THREE.ConeGeometry(0.12, 0.3, 5), mat('#ffcf5a', '#ff9a1a'), 0, 4.05, 0, b);
    const arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 1.5, 1.9, 0); b.add(p); mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.8, 7), texMat(rep(TEX.stripe, 1, 3)), 0, -0.9, 0, p); p.rotation.z = s * 0.5; return p; });
    addShadow(g, 3.2);
    g.userData = { b, arms, flame, walk: 'boss' };
    return g;
  }
};

/* ---------- 소리 (공포 분위기: 울림·저음 드론·어긋난 오르골·심장 소리) ---------- */
let AC = null, master = null, bus = null, soundOn = true, bgmTimer = null, bgmStep = 0, nextNote = 0, bgmFast = false;
let drone = null, nextEvent = 0;
function audioOn() {
  if (!AC) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = soundOn ? 0.55 : 0; master.connect(AC.destination);
      // 울림(리버브): 소리가 넓은 지하실에서 울리는 느낌
      bus = AC.createGain(); bus.connect(master);
      const len = AC.sampleRate * 3.2, ir = AC.createBuffer(2, len, AC.sampleRate);
      for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      const conv = AC.createConvolver(); conv.buffer = ir; const wet = AC.createGain(); wet.gain.value = 0.42; bus.connect(conv); conv.connect(wet); wet.connect(master);
    } catch (e) { AC = null; }
  }
  if (AC && AC.state === 'suspended') AC.resume();
  if (AC && !bgmTimer) startBgm();
}
function tone(f, at, dur, type = 'triangle', vol = 0.15, f2) {
  if (!AC) return; const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.05);
}
function noise(at, dur, vol = 0.2, freq = 800, type = 'lowpass', f2) {
  if (!AC) return; const t = AC.currentTime + at, len = Math.max(1, Math.floor(AC.sampleRate * dur)), buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); f.type = type; f.frequency.setValueAtTime(freq, t); if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + dur); f.Q.value = type === 'bandpass' ? 6 : 1; g.gain.value = vol;
  s.buffer = buf; s.connect(f); f.connect(g); g.connect(bus); s.start(t);
}
const sfx = {
  ok() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.07, 0.25, 'triangle', 0.14)); },
  bad() { tone(196, 0, 0.35, 'sawtooth', 0.08); tone(147, 0.14, 0.45, 'sawtooth', 0.08); },
  pop() { noise(0, 0.4, 0.25, 600); [392, 311, 233].forEach((f, i) => tone(f, 0.05 + i * 0.07, 0.25, 'square', 0.05)); },
  door() { tone(98, 0, 1.2, 'square', 0.05); tone(147, 0.3, 1.0, 'triangle', 0.08); noise(0, 1.0, 0.08, 300, 'bandpass', 900); },
  roar() { noise(0, 1.3, 0.35, 260); tone(70, 0, 1.3, 'sawtooth', 0.12, 45); tone(104, 0.05, 1.1, 'sawtooth', 0.06, 70); },
  tap() { tone(660, 0, 0.06, 'sine', 0.06); },
  hurt() { noise(0, 0.3, 0.3, 500); tone(150, 0, 0.3, 'square', 0.07, 90); },
  whoosh() { noise(0, 0.25, 0.18, 2500); },
  squish() { noise(0, 0.18, 0.12, 400); },
  win() { [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.15, 0.35, 'triangle', 0.15)); },
  slash() { noise(0, 0.18, 0.25, 900, 'highpass', 4000); tone(340, 0, 0.12, 'triangle', 0.05, 180); },
  spin() { noise(0, 0.45, 0.25, 600, 'bandpass', 3000); tone(220, 0, 0.4, 'sawtooth', 0.05, 440); },
  magic() { tone(420, 0, 0.3, 'sine', 0.1, 1300); tone(630, 0.03, 0.3, 'triangle', 0.05, 1900); noise(0, 0.25, 0.06, 3000, 'highpass'); },
  frost() { noise(0, 0.9, 0.25, 5000, 'highpass', 800); [1568, 1319, 1175, 988].forEach((f, i) => tone(f, i * 0.06, 0.5, 'sine', 0.05)); },
  throw() { noise(0, 0.12, 0.2, 3000, 'bandpass', 6000); },
  arrow() { tone(196, 0, 0.12, 'triangle', 0.09, 150); noise(0.02, 0.2, 0.14, 2500, 'bandpass', 5000); },
  jump() { tone(300, 0, 0.16, 'sine', 0.06, 520); },
  land() { noise(0, 0.12, 0.18, 220); },
  mhit() { noise(0, 0.14, 0.24, 1200); tone(140, 0, 0.12, 'square', 0.05, 90); },
  die() { noise(0, 0.5, 0.25, 500, 'lowpass', 120); tone(220, 0, 0.5, 'sawtooth', 0.06, 55); },
  chest() { noise(0, 0.5, 0.1, 500, 'bandpass', 1400); [784, 988, 1175].forEach((f, i) => tone(f, 0.25 + i * 0.08, 0.3, 'sine', 0.08)); },
  item() { [1047, 1319, 1568, 2093].forEach((f, i) => tone(f, i * 0.06, 0.3, 'sine', 0.08)); },
  shoot() { tone(500, 0, 0.25, 'sawtooth', 0.04, 180); noise(0, 0.2, 0.08, 1500); },
  warn() { tone(55, 0, 0.9, 'sawtooth', 0.07, 40); noise(0, 0.9, 0.12, 140); },
  boom() { noise(0, 0.8, 0.45, 220, 'lowpass', 60); tone(60, 0, 0.6, 'sine', 0.25, 30); },
  // 깜짝 효과: 크게 부딪히는 화음 + 비명 같은 소리 + 쿵
  scare() { [440, 466, 622, 932].forEach(f => tone(f, 0, 1.1, 'sawtooth', 0.075, f * 0.9)); tone(900, 0, 0.7, 'sawtooth', 0.06, 2600); tone(1300, 0.05, 0.6, 'square', 0.03, 3100); noise(0, 0.8, 0.38, 3000, 'bandpass', 600); tone(70, 0, 1.2, 'sine', 0.3, 35); noise(0, 0.5, 0.4, 160); },
  whisper() { noise(0, 0.45, 0.16, 1800, 'bandpass', 900); tone(55, 0, 0.45, 'sine', 0.08, 48); },
  flicker() { for (let i = 0; i < 5; i++) noise(i * 0.09, 0.04, 0.05, 4000, 'highpass'); }
};
const NOTE = n => 440 * 2 ** ((n - 69) / 12);
// 어긋난 오르골 멜로디 (가단조 + 반음·증4도) — 0은 쉼
const MEL = [81, 0, 84, 83, 80, 0, 81, 0, 77, 76, 0, 75, 76, 0, 0, 0, 81, 0, 84, 86, 87, 0, 86, 84, 83, 0, 80, 0, 81, 0, 0, 0];
const BOSS_RIFF = [45, 45, 46, 45, 52, 51, 45, 46];
// 긴장도: 0(중앙 홀) → 1(보스 방). bgmDanger: 몬스터가 가까울수록 1에 가까움
let bgmTension = 0, bgmTarget = 0, bgmDanger = 0;
function makeDrone() {
  const out = AC.createGain(); out.gain.value = 0; out.connect(bus);
  const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 200; lp.Q.value = 4; lp.connect(out);
  const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = 0.07; lg.gain.value = 120; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
  const osc = [[55, 'sawtooth'], [55.4, 'sawtooth'], [27.5, 'sine'], [77.8, 'sawtooth']].map(([f, t]) => { const o = AC.createOscillator(), g = AC.createGain(); o.type = t; o.frequency.value = f; g.gain.value = f > 70 ? 0 : 0.5; o.connect(g); g.connect(lp); o.start(); return g; });
  return { out, tri: osc[3] };
}
function startBgm() {
  nextNote = AC.currentTime + 0.1; drone = makeDrone(); hum = makeHum();
  bgmTimer = setInterval(() => {
    if (!AC) return;
    bgmTension += (bgmTarget - bgmTension) * (bgmTarget > bgmTension ? 0.01 : 0.04);
    const t = bgmTension, now = AC.currentTime;
    const A = AMB[ambKind]; hum.g.gain.setTargetAtTime(A && typeof mode !== 'undefined' && mode !== 'title' ? A.hum * 0.6 : 0, now, A ? 0.6 : 0.12); hum.set(A ? A.hz : 120);
    if (A) { drone.out.gain.setTargetAtTime(0, now, 0.5); drone.tri.gain.setTargetAtTime(0, now, 1); nextNote = now + 0.1; if (now > nextEvent) { nextEvent = now + A.gap[0] + Math.random() * A.gap[1]; A.ev(); } return; }
    // (드론 음악 없음)

    drone.out.gain.setTargetAtTime(0, now, 0.5); drone.tri.gain.setTargetAtTime(0, now, 0.5); nextNote = now + 0.1; return; // 음악은 Kay 요청으로 없앰 (효과음만 남김)
    const beat = bgmFast ? 0.3 : 0.62 - t * 0.12;
    while (nextNote < now + 0.3) {
      const at = nextNote - now, s = bgmStep;
      if (bgmFast) { // 보스: 쿵쿵 북 + 낮은 반복음 + 부딪히는 화음
        if (s % 4 === 0 || s % 4 === 3) { noise(at, 0.25, 0.32, 140); tone(62, at, 0.3, 'sine', 0.22, 38); }
        if (s % 8 === 6) noise(at, 0.15, 0.12, 900, 'bandpass');
        tone(NOTE(BOSS_RIFF[s % 8]), at, beat * 0.9, 'sawtooth', 0.045);
        if (s % 16 === 0) [57, 58, 63].forEach(n => tone(NOTE(n), at, beat * 14, 'sawtooth', 0.016));
        if (s % 32 === 24) tone(NOTE(93), at, beat * 6, 'sine', 0.02, NOTE(92));
      } else {
        // 오르골: 음이 조금씩 어긋남 (긴장될수록 더 많이)
        const m = MEL[s % MEL.length];
        if (m) { const det = 1 + (Math.random() - 0.5) * (0.01 + t * 0.03); tone(NOTE(m) * det, at, beat * 2.4, 'sine', 0.03 * (1 - t * 0.3)); tone(NOTE(m + 12) * det, at, beat * 1.2, 'sine', 0.008); }
        if (s % 8 === 0 && t > 0.15) { tone(NOTE(33), at, beat * 7, 'triangle', 0.06 * t); tone(NOTE(34), at + 0.02, beat * 7, 'triangle', 0.04 * t); } // 낮게 부딪히는 피아노
        if (s % 16 === 12 && t > 0.35) tone(NOTE(63), at, beat * 5, 'sine', 0.025 * t, NOTE(62)); // 미끄러지듯 내려가는 음
      }
      // 심장 소리: 긴장과 몬스터 거리에 따라 빨라짐
      const hb = bgmDanger > 0.6 ? 2 : bgmDanger > 0.25 || t > 0.7 ? 4 : 8;
      if ((t > 0.2 || bgmDanger > 0.1) && s % hb === 0) { const v = 0.12 + t * 0.12 + bgmDanger * 0.12; noise(at, 0.12, v, 130); noise(at + beat * 0.32, 0.1, v * 0.75, 110); }
      bgmStep++; nextNote += beat;
    }
    // 가끔 들리는 소리: 속삭임, 삐걱임, 먼 종소리, 긁는 소리
    if (t > 0.15 && now > nextEvent) {
      nextEvent = now + 6 + Math.random() * 9 * (1.3 - t);
      const r = Math.random();
      if (r < 0.3) noise(0, 1.6, 0.05 + t * 0.05, 700 + Math.random() * 900, 'bandpass', 2400);
      else if (r < 0.55) { tone(70 + Math.random() * 40, 0, 1.1, 'sawtooth', 0.03, 50); noise(0, 1.0, 0.05, 400, 'bandpass', 250); }
      else if (r < 0.8) tone(NOTE(45) * (1 + Math.random() * 0.01), 0, 4, 'sine', 0.06, NOTE(44));
      else tone(1800 + Math.random() * 400, 0, 2.2, 'sine', 0.012 + t * 0.01, 1500);
    }
  }, 100);
}

/* ---------- 백룸 배경음: 형광등 윙윙 + 먼 울림 + 레벨마다 다른 소리 ---------- */
let ambKind = '', hum = null;
function makeHum() {
  const g = AC.createGain(); g.gain.value = 0; g.connect(master);
  const inner = AC.createGain(); inner.gain.value = 1; inner.connect(g); const bp = AC.createBiquadFilter(); bp.type = 'lowpass'; bp.frequency.value = 420; bp.Q.value = 0.5; bp.connect(inner); // 부드러운 낮은 윙윙 (지익 소리 없앰)
  const os = [[1, 'sine', 0.6], [2, 'sine', 0.14], [3, 'triangle', 0.04], [1.004, 'sine', 0.25]].map(([m, ty, v]) => { const o = AC.createOscillator(), og = AC.createGain(); o.type = ty; o.frequency.value = 120 * m; og.gain.value = v; o.connect(og); og.connect(bp); o.start(); return [o, m]; });
  const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = 0.31; lg.gain.value = 0.25; lfo.connect(lg); lg.connect(inner.gain); lfo.start(); // 윙윙 소리가 살짝 출렁임
  return { g, set: hz => os.forEach(([o, m]) => { if (Math.abs(o.frequency.value - hz * m) > 0.5) o.frequency.setTargetAtTime(hz * m, AC.currentTime, 0.5); }) };
}
const drip = (at, v = 0.05) => { const f = 900 + Math.random() * 900; tone(f, at, 0.09, 'sine', v, f * 0.55); };
const AMB = {
  dark: { hum: 0, hz: 120, drone: 0, gap: [6, 6], ev() { noise(0, 1.5, 0.03, 300, 'lowpass', 150); } },
  yellow: { hum: 0.05, hz: 120, drone: 0.04, gap: [4, 7], ev() { const r = Math.random(); if (r < 0.5) { for (let i = 0; i < 3 + Math.random() * 4; i++) tone(120, i * 0.07, 0.05, 'triangle', 0.015); } else if (r < 0.8) noise(0, 1.2, 0.04, 220, 'lowpass', 120); else tone(55, 0, 2.5, 'sine', 0.05, 52); } },
  warehouse: { hum: 0.025, hz: 100, drone: 0.07, gap: [5, 8], ev() { const r = Math.random(); if (r < 0.45) { tone(190, 0, 2.2, 'triangle', 0.04, 185); tone(611, 0, 1.6, 'sine', 0.02, 600); noise(0, 0.15, 0.08, 900, 'bandpass'); } else if (r < 0.75) drip(0, 0.04); else noise(0, 2.5, 0.03, 160, 'lowpass', 90); } },
  office: { hum: 0.03, hz: 120, drone: 0.03, gap: [5, 9], ev() { const r = Math.random(); if (r < 0.4) noise(0, 3, 0.035, 500, 'lowpass', 300); else if (r < 0.7) { tone(1760, 0, 0.08, 'sine', 0.015); tone(1760, 0.25, 0.08, 'sine', 0.015); } else { tone(300, 0, 0.5, 'sawtooth', 0.015, 240); noise(0, 0.4, 0.04, 700, 'bandpass', 500); } } },
  hotel: { hum: 0.012, hz: 110, drone: 0.04, gap: [6, 8], ev() { const r = Math.random(); if (r < 0.8) { tone(180, 0, 1.4, 'sawtooth', 0.012, 120); noise(0, 1.2, 0.03, 600, 'bandpass', 300); } else noise(0, 0.25, 0.06, 140); } },
  pipes: { hum: 0.018, hz: 90, drone: 0.08, gap: [2.5, 5], ev() { const r = Math.random(); if (r < 0.45) noise(0, 1.6 + Math.random(), 0.06, 3500, 'highpass', 2500); else if (r < 0.8) { [0, 0.18, 0.31].forEach(a => { tone(70, a, 0.25, 'sine', 0.09, 50); noise(a, 0.08, 0.08, 400, 'bandpass'); }); } else tone(240, 0, 3, 'sawtooth', 0.01, 236); } },
  pool: { hum: 0.012, hz: 120, drone: 0.03, gap: [1.2, 3], ev() { const r = Math.random(); if (r < 0.6) { drip(0); if (Math.random() < 0.5) drip(0.3 + Math.random() * 0.5, 0.03); } else noise(0, 2.2, 0.05, 420, 'lowpass', 260); } },
  elec: { hum: 0.06, hz: 60, drone: 0.05, gap: [5, 8], ev() { const r = Math.random(); if (r < 0.55) { for (let i = 0; i < 4 + Math.random() * 6; i++) noise(i * 0.04 + Math.random() * 0.03, 0.025, 0.05, 4000, 'highpass'); } else if (r < 0.8) { tone(60, 0, 0.6, 'square', 0.05); noise(0, 0.5, 0.05, 3000, 'bandpass', 800); } else noise(0, 1.5, 0.03, 220, 'lowpass', 120); } }
};
// 발소리: 바닥마다 다르게 (울림은 조금만, 대부분 바로 들리게)
let NB = null;
function hit(at, dur, vol, type, freq, q = 1, f2, atk = 0.003) {
  if (!AC) return; if (!NB) { NB = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = AC.currentTime + at, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(), w = AC.createGain();
  s.buffer = NB; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t); if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + atk); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  w.gain.value = 0.18; s.connect(f); f.connect(g); g.connect(master); g.connect(w); w.connect(bus); s.start(t, Math.random() * 0.8); s.stop(t + dur + 0.05);
}
function ping(f, at, dur, vol, f2, type = 'sine') { if (!AC) return; const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05); }
let stepAlt = 0;
sfx.step = k => {
  const v = 0.8 + Math.random() * 0.35, side = (stepAlt ^= 1) ? 1 : 0.85;
  if (k === 'carpet') { hit(0, 0.13, 0.42 * v * side, 'lowpass', 170, 0.7); hit(0.015, 0.1, 0.06 * v, 'bandpass', 1300, 0.8, 700, 0.02); }
  else if (k === 'wetcarpet') { hit(0, 0.12, 0.36 * v, 'lowpass', 200, 0.7); hit(0.02, 0.2, 0.13 * v, 'bandpass', 650, 2.5, 1900, 0.03); if (Math.random() < 0.6) ping(900 + Math.random() * 600, 0.08, 0.05, 0.03, 1500); }
  else if (k === 'concrete') { hit(0, 0.03, 0.32 * v * side, 'highpass', 2600, 0.7); hit(0, 0.09, 0.3 * v, 'bandpass', 420, 1.3); ping(85, 0, 0.07, 0.08 * v, 55); hit(0.07, 0.03, 0.12 * v, 'highpass', 3200, 0.7); }
  else if (k === 'metal') { hit(0, 0.05, 0.28 * v, 'bandpass', 2300, 3); [523, 1307, 2181, 3020].forEach((f, i) => ping(f * (0.97 + Math.random() * 0.06), 0, 0.28 - i * 0.05, 0.035 * v)); for (let i = 1; i < 4; i++) hit(i * 0.028, 0.02, 0.07 * v / i, 'bandpass', 1800, 4); ping(110, 0, 0.1, 0.07, 70); }
  else if (k === 'water') { // 첨벙: 발이 물을 치는 '첨' + 물이 튀는 '벙' + 떨어지는 물방울
    hit(0, 0.07, 0.3 * v * side, 'lowpass', 900, 0.8); ping(240 * v, 0, 0.08, 0.08 * v, 120);
    hit(0.02, 0.22, 0.26 * v, 'bandpass', 1500, 1.2, 700, 0.01); hit(0.03, 0.16, 0.12 * v, 'highpass', 3500, 0.7);
    for (let i = 0; i < 3 + Math.random() * 3; i++) { const at = 0.1 + Math.random() * 0.25, f = 700 + Math.random() * 900; ping(f, at, 0.05, 0.025 * v, f * 0.6); }
  }
  else if (k === 'wood') { hit(0, 0.1, 0.32 * v, 'lowpass', 300, 0.8); hit(0, 0.06, 0.18 * v, 'bandpass', 950, 2); ping(160, 0, 0.09, 0.05, 110, 'triangle'); }
  else hit(0, 0.08, 0.25 * v, 'lowpass', 500);
};

// 잡힐 때 점프스케어 소리: 찢어지는 비명(일그러뜨린 톱니파 + 떨림) + 쾅 + 쇳소리, 엔티티마다 조금씩 다르게
let DIST = null;
// 사람 목소리처럼: 성대(톱니파, 떨림·흔들림) → 모음 울림(포먼트 필터 3개) → 일그러뜨림
function screamVoice(t, o) {
  const src = AC.createOscillator(); src.type = 'sawtooth'; const f = src.frequency; f.setValueAtTime(o.f[0][1], t);
  o.f.slice(1).forEach(([a, v]) => f.exponentialRampToValueAtTime(v, t + a));
  const vib = AC.createOscillator(), vg = AC.createGain(); vib.frequency.value = o.vib || 6.5; vg.gain.value = o.f[0][1] * (o.vibAmt || 0.04); vib.connect(vg); vg.connect(f);
  const jit = AC.createBufferSource(), jg = AC.createGain(), jl = AC.createBiquadFilter(); jit.buffer = NB || (hit(0, 0.01, 0, 'lowpass', 100), NB); jit.loop = true; jl.type = 'lowpass'; jl.frequency.value = 40; jg.gain.value = o.f[0][1] * 0.12; jit.connect(jl); jl.connect(jg); jg.connect(f); // 목이 갈라지는 흔들림
  const nz = AC.createBufferSource(); nz.buffer = NB; nz.loop = true; const ng = AC.createGain(); ng.gain.value = o.rasp || 0.35; nz.connect(ng); // 쉰 숨소리
  const pre = AC.createGain(); src.connect(pre); ng.connect(pre);
  const out = AC.createGain(); out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(o.vol, t + 0.03); out.gain.setValueAtTime(o.vol, t + o.dur * 0.6); out.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  const F = o.form || [[850, 1], [1250, 0.7], [2900, 0.35]];
  F.forEach(([fr, gn], i) => { const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 7; bp.frequency.setValueAtTime(o.formFrom ? o.formFrom[i] : fr, t); if (o.formFrom) bp.frequency.exponentialRampToValueAtTime(fr, t + (o.formT || 0.35)); const g = AC.createGain(); g.gain.value = gn * 3; pre.connect(bp); bp.connect(g); g.connect(out); });
  if (o.gate) { const gl = AC.createOscillator(), gg = AC.createGain(), gd = AC.createGain(); gl.type = 'square'; gl.frequency.value = o.gate; gg.gain.value = 0.5; gd.gain.value = 0.5; gl.connect(gg); gg.connect(gd.gain); out.connect(gd); gd.connect(DIST); gl.start(t); gl.stop(t + o.dur + 0.1); } else out.connect(DIST);
  [src, vib, jit, nz].forEach(n => { n.start(t); n.stop(t + o.dur + 0.1); });
}
function stringStab(t, base, dur, vol) { // 바이올린이 끼익 긁는 듯한 불협화음
  const hp = AC.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 500; const out = AC.createGain(); out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(vol, t + 0.015); out.gain.exponentialRampToValueAtTime(vol * 0.4, t + 0.5); out.gain.exponentialRampToValueAtTime(0.0001, t + dur); hp.connect(out); out.connect(DIST);
  const trem = AC.createOscillator(), tg = AC.createGain(); trem.frequency.value = 14; tg.gain.value = vol * 0.5; trem.connect(tg); tg.connect(out.gain); trem.start(t); trem.stop(t + dur + 0.1);
  [1, 1.059, 1.122, 1.414, 1.5, 2.0, 2.12].forEach(m => { const o = AC.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(base * m, t); o.frequency.linearRampToValueAtTime(base * m * 0.97, t + dur); o.detune.value = (Math.random() - 0.5) * 30; o.connect(hp); o.start(t); o.stop(t + dur + 0.1); });
}
sfx.sob = (vol = 0.1) => { if (!AC) return; ensureDist(); const t = AC.currentTime; [0, 0.35, 0.6].forEach(a => screamVoice(t + a, { f: [[0, 420], [0.25, 360]], vol, dur: 0.28, vibAmt: 0.06, rasp: 0.9, form: [[400, 1], [1000, 0.5], [2600, 0.3]] })); }; // 훌쩍훌쩍 우는 소리 (SCP-096)
sfx.wail = (vol = 0.3) => { if (!AC) return; ensureDist(); screamVoice(AC.currentTime, { f: [[0, 520], [0.3, 880], [1.6, 820], [2.2, 600]], vol, dur: 2.2, vib: 7, vibAmt: 0.05, rasp: 0.8, form: [[850, 1], [1250, 0.7], [2900, 0.4]] }); }; // 길게 찢어지는 비명 (SCP-096)
// 파티고어 목소리: "파-티-에-와"를 직접 합성 (아주 낮은 목소리 + 어긋난 높은 목소리 + 속삭임, 끝이 길게 늘어지며 내려감)
sfx.partyVoice = (vol = 0.35) => {
  if (!AC) return; ensureDist(); const t0 = AC.currentTime + 0.05;
  const A = [800, 1200, 2600], I = [300, 2300, 3000], E = [500, 1900, 2600], U = [320, 800, 2300];
  const syl = [ // [시작, 길이, 자음, 모음 시작, 모음 끝, 음높이 시작, 끝]
    [0, 0.4, 'p', A, A, 120, 112], [0.46, 0.34, 't', I, I, 116, 108], [0.84, 0.36, '', E, E, 110, 100], [1.24, 1.0, '', U, A, 104, 62]];
  [[1, 1, 0], [1.41, 0.45, 0.025], [0.5, 0.5, 0.05]].forEach(([m, v, off]) => syl.forEach(([a, d, c, f1, f2, p1, p2]) => {
    const t = t0 + a + off;
    if (c && m === 1) hit(a + 0.05, 0.04, vol * 0.9, 'highpass', c === 't' ? 3500 : 1500, 0.7);
    screamVoice(t + (c ? 0.03 : 0), { f: [[0, p1 * m], [d, p2 * m]], vol: vol * v, dur: d, vib: 5, vibAmt: 0.03, rasp: m === 0.5 ? 1.4 : 0.6, formFrom: f1, formT: d * 0.6, form: f2.map((f, i) => [f * (m === 0.5 ? 0.9 : 1), [1, 0.7, 0.35][i]]) });
  }));
  hit(1.3, 1.2, vol * 0.15, 'bandpass', 2500, 4, 900, 0.3); // 뒤에서 들리는 쉭 소리
};
sfx.jsPre = () => { if (!AC) return; hit(0, 0.32, 0.12, 'bandpass', 600, 1, 4000, 0.3); ping(200, 0, 0.32, 0.05, 900, 'sawtooth'); }; // 깜깜한 순간 빨려 들어가는 소리
function ensureDist() { if (DIST) return; DIST = AC.createWaveShaper(); const n = 2048, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = i / n * 2 - 1; c[i] = Math.tanh(x * 3.5); } DIST.curve = c; const g = AC.createGain(); g.gain.value = 0.16; DIST.connect(g); g.connect(master); const w = AC.createGain(); w.gain.value = 0.3; g.connect(w); w.connect(bus); if (!NB) hit(0, 0.01, 0.0001, 'lowpass', 100); }
// 엔티티 목소리 (원래 백룸 이야기에 맞춤)
sfx.giggle = (vol = 0.3, at = 0) => { if (!AC) return; ensureDist(); screamVoice(AC.currentTime + at, { f: [[0, 520], [0.5, 600], [0.9, 480]], vol, dur: 0.9, vibAmt: 0.02, rasp: 0.5, form: [[480, 1], [2000, 0.8], [2800, 0.4]], gate: 8 }); }; // 히히히 키득
sfx.growl = (vol = 0.35) => { if (!AC) return; ensureDist(); screamVoice(AC.currentTime, { f: [[0, 70], [0.6, 85], [1.1, 60]], vol, dur: 1.1, rasp: 1.4, form: [[280, 1], [650, 0.6], [1600, 0.2]], gate: 26 }); }; // 으르렁
sfx.howl = (vol = 0.3) => { if (!AC) return; ensureDist(); screamVoice(AC.currentTime, { f: [[0, 340], [0.4, 560], [1.4, 520], [2.0, 300]], vol, dur: 2.0, vib: 5, vibAmt: 0.04, rasp: 0.3, formFrom: [300, 650, 2200], form: [[650, 1], [1000, 0.6], [2500, 0.25]] }); }; // 아우우~ 울부짖음
sfx.say = (text, pitch = 0.1, rate = 0.6) => { try { const u = new SpeechSynthesisUtterance(text); u.lang = 'ko-KR'; u.pitch = pitch; u.rate = rate; u.volume = soundOn ? 0.9 : 0; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) {} }; // 기기 음성으로 말하기
sfx.partyLaugh = (vol = 0.3) => { if (!AC) return; ensureDist(); screamVoice(AC.currentTime, { f: [[0, 260], [0.8, 220], [1.2, 160]], vol, dur: 1.2, rasp: 0.4, form: [[750, 1], [1200, 0.7], [2700, 0.3]], gate: 6 }); }; // 하하하 (낮게 늘어지는 웃음)
sfx.horn = (vol = 0.12) => { [466, 554].forEach(f => ping(f, 0, 0.7, vol, f * 0.75, 'square')); };
sfx.buzz = (dur = 1, vol = 0.25) => { if (!AC) return; ensureDist(); screamVoice(AC.currentTime, { f: [[0, 120], [dur * 0.4, 150], [dur, 110]], vol, dur, rasp: 0.6, form: [[300, 1], [900, 0.5], [2000, 0.3]], gate: 45 }); for (let i = 0; i < dur * 16; i++) hit(i * 0.06, 0.04, 0.12, 'bandpass', 240, 1.5); }; // 커다란 날개가 붕붕 파닥
sfx.roar = (vol = 0.4) => { if (!AC) return; ensureDist(); const t = AC.currentTime; screamVoice(t, { f: [[0, 110], [0.3, 170], [1.6, 80]], vol, dur: 1.7, vib: 4, vibAmt: 0.06, rasp: 1.5, form: [[480, 1], [850, 0.8], [2400, 0.3]] }); screamVoice(t, { f: [[0, 900], [0.3, 1400], [1.5, 800]], vol: vol * 0.5, dur: 1.5, vib: 9, vibAmt: 0.05, rasp: 1, form: [[1500, 1], [2600, 0.7], [3800, 0.4]] }); }; // 끼이익 거친 포효
sfx.jsPre = () => { if (!AC) return; hit(0, 0.32, 0.1, 'bandpass', 600, 1, 4000, 0.3); };
sfx.jscare = kind => {
  if (!AC) return; ensureDist(); const t = AC.currentTime;
  hit(0, 0.5, 0.4, 'lowpass', 150, 0.7); ping(58, 0, 0.7, 0.3, 26); hit(0, 0.08, 0.25, 'highpass', 2500, 0.7); // 쾅
  if (kind === 'smiler') { sfx.giggle(0.6); stringStab(t, 1320, 1.2, 0.08); } // 원래 소리가 없고 조용히 웃기만 해서: 바로 귀 옆에서 키득
  else if (kind === 'hound') { sfx.growl(0.5); screamVoice(t + 0.25, { f: [[0, 320], [0.2, 600], [1.2, 300]], vol: 0.45, dur: 1.2, vib: 5, vibAmt: 0.05, rasp: 0.7, formFrom: [320, 700, 2300], form: [[780, 1], [1150, 0.7], [2600, 0.3]] }); } // 으르렁 → 울부짖음
  else if (kind === 'partygoer') { hit(0, 0.05, 0.4, 'highpass', 1500, 0.7); sfx.horn(0.15); sfx.partyLaugh(0.5); } // 풍선 빵 + 나팔 + 웃음 + "파티에 와"
  else if (kind === 'deathmoth') sfx.buzz(1.4, 0.5); // 날개 소리가 귀 앞에서 붕붕
  else if (kind === 'bacteria') { for (let i = 0; i < 8; i++) ping(150 + Math.random() * 120, i * 0.04, 0.04, 0.14, 60, 'square'); setTimeout(() => sfx.roar(0.6), 120); } // 딱딱 → 끼이익 포효
  else if (kind === 'scp173') { hit(0.05, 0.06, 0.5, 'highpass', 1800, 0.7); hit(0.08, 0.05, 0.4, 'bandpass', 900, 3); ping(140, 0.05, 0.12, 0.3, 60, 'square'); hit(0, 0.4, 0.25, 'bandpass', 350, 2, 200, 0.02); } // 돌 긁힘 + 우두둑
  else if (kind === 'scp096') { sfx.wail(0.6); stringStab(t, 880, 1.6, 0.08); } // 귀를 찢는 비명
  else screamVoice(t, { f: [[0, 600], [0.15, 950], [1.3, 650]], vol: 0.4, dur: 1.3 });
};
sfx.strings = () => { for (let i = 0; i < 6; i++) { hit(i * 0.12, 0.25, 0.08, 'bandpass', 1200 + Math.random() * 800, 6, 500, 0.02); ping(90 + Math.random() * 40, i * 0.12, 0.08, 0.08, 50, 'square'); } };
// 엔티티 소리
sfx.party = () => { sfx.partyLaugh(0.25); setTimeout(() => sfx.partyVoice(0.3), 500); hit(0, 0.06, 0.5, 'highpass', 1500, 0.7); [0, 0.12, 0.24].forEach((a, i) => ping(392 * (1 + i * 0.26), 0.15 + a, 0.25, 0.06, null, 'square')); ping(260, 0.6, 0.6, 0.06, 200, 'sawtooth'); };
sfx.flutter = () => { for (let i = 0; i < 10; i++) hit(i * 0.045, 0.04, 0.12, 'bandpass', 300, 1.5); };
