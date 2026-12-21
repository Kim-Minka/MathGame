/* 게임 진행: 직업·무기 전투, 어두운 미로 탐험(손전등), 수학 보물, 미니맵, 깜짝 효과 */
const V3 = THREE.Vector3;
const PS = 0.72, MS = 1.6, BS = 1.45; // 플레이어는 작게, 몬스터·보스는 크게
const CLASSES = {
  sword: { name: '검사', icon: '⚔️', hp: 220, speed: 4.6, cd: 0.42, skillCd: 5, atk: '칼 베기', skill: '회전 베기', desc: '가까이에서 칼로 넓게 베어요. 상자를 베면 문제가 나와요.', st: [5, 5, 1, 3] },
  mage: { name: '마법사', icon: '🔮', hp: 140, speed: 4.3, cd: 0.55, skillCd: 7, atk: '마법 구슬', skill: '얼음 폭발', desc: '마법 구슬을 멀리 쏴요. 맞으면 주변까지 터져요. 구슬로 상자를 맞혀도 문제가 나와요.', st: [2, 4, 4, 2] },
  rogue: { name: '도적', icon: '🗡️', hp: 160, speed: 5.4, cd: 0.22, skillCd: 4.5, atk: '쿠나이 던지기', skill: '표창 부채', desc: '쿠나이를 아주 빠르게 던져요. 발이 가장 빨라요.', st: [3, 3, 3, 5] },
  archer: { name: '궁수', icon: '🏹', hp: 150, speed: 4.8, cd: 0.5, skillCd: 6, atk: '화살', skill: '관통 연사', desc: '화살을 가장 멀리 쏴요. 멀리 있는 상자도 맞혀서 열 수 있어요.', st: [3, 4, 5, 3] }
};
const ITEMS = {
  speed: { name: '속도 물약', icon: '🧪', desc: '25초 동안 빨라져요' },
  map: { name: '지도 조각', icon: '🗺️', desc: '이 층 지도가 모두 보이고 열쇠 상자 위치가 표시돼요' },
  jump: { name: '점프 사탕', icon: '🍬', desc: '25초 동안 아주 높이 뛰어요' }
};
const LOOT = [['speed', 34], ['map', 26], ['jump', 17], [null, 23]]; // 정답일 때 아이템이 나올 확률 77%
const KIND = {
  cookie: { t: 'melee', spd: 2.6 }, muffin: { t: 'ranged', spd: 2.2, col: '#ff8a1a' }, soldier: { t: 'melee', spd: 2.5 }, robot: { t: 'ranged', spd: 2.0, col: '#4ff0ff' },
  mimic: { t: 'melee', spd: 3.0, hp: 1.2 }, snake: { t: 'melee', spd: 3.2, hp: 0.9 }, bat: { t: 'melee', spd: 3.4, hp: 0.75 }, shade: { t: 'ranged', spd: 2.4, col: '#c9a0ff' },
  slime: { t: 'melee', spd: 2.0, hp: 1.4 }, iceKnight: { t: 'melee', spd: 2.4, hp: 1.2 }, sootSprite: { t: 'ranged', spd: 2.6, col: '#ff6a1a' }, crow: { t: 'melee', spd: 3.6, hp: 0.9 },
  ghostCookie: { t: 'melee', spd: 3.0, hp: 0.8 }, candySpider: { t: 'melee', spd: 3.4, hp: 0.85 }, evilElf: { t: 'ranged', spd: 2.8, col: '#7fff6a' }, snowHorror: { t: 'melee', spd: 2.2, hp: 1.4 },
  teddy: { t: 'melee', spd: 2.6, hp: 1.1 }, jackBox: { t: 'ranged', spd: 2.3, col: '#ff5aa0' }, ornament: { t: 'ranged', spd: 2.5, col: '#ffd23a', hp: 0.9 }, shadowSanta: { t: 'melee', spd: 2.9, hp: 1.2 }
};
const BOSS_HP = [1000, 1250, 1500, 1750, 2000, 2400];
if (S.scare === undefined) S.scare = true;
let cls = CLASSES[AV.cls] ? AV.cls : 'sword'; AV.cls = cls;
let pitch = 0.12, player = null, mode = 'title', yaw = 0, camDist = 4.4, run = null, curArea = '', Q = null, shake = 0, flickT = 0;
const P = { torchOn: true, pos: new V3(), rot: Math.PI, vel: new V3(), vy: 0, air: false, hp: 200, max: 200, inv: 0, atkCd: 0, skillCd: 0, atkT: 0, spinT: 0, buff: { speed: 0, jump: 0 }, items: { speed: 0, map: 0, jump: 0 } };
const dIdx = () => Math.max(0, DUNGEONS.findIndex(d => d.id === L.id));
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1); return w + (c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? a : b); };

/* ---------- 조명: 던전은 어둡고 손전등을 켬 ---------- */
scene.add(camera);
const EYE = 1.08, TORCH = 1.9; let bobT = 0;
const torch = new THREE.SpotLight('#fff1d0', 0, 18, 0.5, 0.55, 1.25); scene.add(torch); scene.add(torch.target);
const glow = new THREE.PointLight('#ffd9a0', 0, 8.5, 1.3); scene.add(glow);
const scareLight = new THREE.PointLight('#ff4030', 0, 7, 1.5); scareLight.position.set(0, 0.6, -1.4); camera.add(scareLight);
function setLighting(dark) {
  if (dark) { const T = L.look || {}; hemi.color.set(T.hemi || '#ffffff'); hemi.groundColor.set(T.ground || '#666666'); hemi.intensity = 1.05; moon.intensity = 0.35; scene.background.set(T.fog || '#888888'); scene.fog.color.set(T.fog || '#888888'); scene.fog.near = 18; scene.fog.far = 75; torch.intensity = 0; glow.intensity = 0; }
  else { hemi.color.set('#4a5a8f'); hemi.groundColor.set('#24140a'); hemi.intensity = 0.6; moon.intensity = 0.35; scene.background.set('#0b1220'); scene.fog.color.set('#0b1220'); scene.fog.near = 14; scene.fog.far = 42; torch.intensity = 0; glow.intensity = 0; }
}

/* ---------- 캐릭터와 무기 ---------- */
function addWeapon(g, c) {
  const u = g.userData, w = new THREE.Group(); w.position.set(0, -0.62, 0.04); u.aR.add(w); u.weapon = w;
  const steel = mat('#dfe6ee', '#2a3240'), gold = mat('#f4c34e', '#6a4a08'), dark = mat('#2a1a10');
  if (c === 'sword') { mesh(new THREE.BoxGeometry(0.05, 0.13, 1.05), steel, 0, 0, 0.62, w); mesh(new THREE.ConeGeometry(0.07, 0.18, 4), steel, 0, 0, 1.22, w).rotation.x = Math.PI / 2; mesh(new THREE.BoxGeometry(0.36, 0.07, 0.07), gold, 0, 0, 0.08, w); mesh(new THREE.BoxGeometry(0.06, 0.06, 0.22), dark, 0, 0, -0.06, w); }
  else if (c === 'mage') { mesh(new THREE.CylinderGeometry(0.035, 0.045, 1.6, 6), mat('#5b3420'), 0, 0.2, 0.05, w); const orb = mesh(new THREE.IcosahedronGeometry(0.13, 1), new THREE.MeshBasicMaterial({ color: '#c9a0ff' }), 0, 1.06, 0.05, w); u.orb = orb; mesh(new THREE.TorusGeometry(0.14, 0.025, 4, 10), gold, 0, 1.06, 0.05, w).rotation.x = Math.PI / 2; }
  else if (c === 'rogue') { mesh(new THREE.ConeGeometry(0.05, 0.36, 4), steel, 0, 0, 0.26, w).rotation.x = Math.PI / 2; mesh(new THREE.TorusGeometry(0.05, 0.015, 4, 8), dark, 0, 0, -0.04, w); }
  else { const bw = new THREE.Group(); bw.position.set(0, -0.62, 0.1); u.aL.add(bw); const bow = mesh(new THREE.TorusGeometry(0.5, 0.03, 4, 14, Math.PI), mat('#7a4a26'), 0, 0, 0.12, bw); bow.rotation.set(0, Math.PI / 2, Math.PI / 2); mesh(new THREE.BoxGeometry(0.01, 1.0, 0.01), mat('#f6f3ea'), 0, 0, 0.12, bw);
    const q = mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.6, 6), mat('#5b3420'), 0.12, 1.25, -0.36, g); q.rotation.z = 0.4; for (let i = 0; i < 3; i++) mesh(new THREE.BoxGeometry(0.02, 0.3, 0.02), mat('#e8d8b0'), 0.25 + i * 0.04, 1.6, -0.36 + (i - 1) * 0.04, g).rotation.z = 0.4; }
}
/* ---------- 1인칭 손과 무기 (화면 오른쪽 아래) ---------- */
let vm = null;
function vmMat(c) { const m = new THREE.MeshPhongMaterial({ color: c, emissive: new THREE.Color(c).multiplyScalar(0.35), flatShading: true, depthTest: false, fog: false }); return m; }
function vmMesh(geo, c, x, y, z, parent) { const m = new THREE.Mesh(geo, vmMat(c)); m.position.set(x, y, z); m.renderOrder = 60; parent.add(m); return m; }
function toggleTorch() { if (mode !== 'play' || L.id === 'hub') return; P.torchOn = !P.torchOn; tone(P.torchOn ? 1800 : 1200, 0, 0.03, 'square', 0.05); hit(0, 0.03, 0.15, 'highpass', 2500, 1); const b = $('bTorch'); if (b) b.classList.toggle('off', !P.torchOn); }
function buildViewModel() {
  if (vm) camera.remove(vm.g); const g = new THREE.Group(), arm = new THREE.Group(); g.add(arm); camera.add(g);
  const skin = AV.skin || '#f3c9a4', sleeve = '#c8202c';
  const hand = (par, x, y, z) => { vmMesh(new THREE.CylinderGeometry(0.075, 0.09, 0.5, 7), sleeve, x, y, z + 0.18, par).rotation.x = Math.PI / 2; vmMesh(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 8), '#f4f1ea', x, y, z - 0.08, par).rotation.x = Math.PI / 2; vmMesh(new THREE.BoxGeometry(0.12, 0.1, 0.13), skin, x, y, z - 0.17, par); };
  let orb = null;
  if (cls === 'archer') { // 활은 왼손 가운데, 오른손은 시위를 당김
    arm.position.set(-0.12, -0.26, -0.6); hand(arm, 0, -0.02, 0.1);
    const bow = vmMesh(new THREE.TorusGeometry(0.34, 0.02, 4, 14, Math.PI), '#8a5a30', 0, 0, -0.08, arm); bow.rotation.set(0, Math.PI / 2, Math.PI / 2); bow.rotation.order = 'YXZ'; bow.rotation.set(0, -Math.PI / 2, Math.PI / 2);
    vmMesh(new THREE.BoxGeometry(0.008, 0.68, 0.008), '#f6f3ea', 0, 0, -0.08, arm);
    const ar = vmMesh(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 5), '#e8d8b0', 0.02, 0, -0.1, arm); ar.rotation.x = Math.PI / 2; vmMesh(new THREE.ConeGeometry(0.03, 0.08, 4), '#dfe6ee', 0.02, 0, -0.42, arm).rotation.x = -Math.PI / 2;
  } else {
    arm.position.set(0.3, -0.3, -0.55); hand(arm, 0, 0, 0.1);
    const w = new THREE.Group(); w.position.set(0, 0, -0.07); arm.add(w);
    if (cls === 'sword') { w.rotation.x = 0.9; vmMesh(new THREE.BoxGeometry(0.03, 0.09, 0.75), '#dfe6ee', 0, 0, -0.5, w); vmMesh(new THREE.ConeGeometry(0.05, 0.13, 4), '#dfe6ee', 0, 0, -0.93, w).rotation.x = -Math.PI / 2; vmMesh(new THREE.BoxGeometry(0.26, 0.05, 0.05), '#f4c34e', 0, 0, -0.1, w); }
    else if (cls === 'mage') { w.rotation.x = 1.15; vmMesh(new THREE.CylinderGeometry(0.022, 0.03, 1.0, 6), '#5b3420', 0, 0, -0.35, w).rotation.x = Math.PI / 2; orb = vmMesh(new THREE.IcosahedronGeometry(0.09, 1), '#c9a0ff', 0, 0, -0.88, w); orb.material.emissive.set('#9a60ff'); vmMesh(new THREE.TorusGeometry(0.1, 0.018, 4, 10), '#f4c34e', 0, 0, -0.88, w); }
    else { w.rotation.x = 0.5; vmMesh(new THREE.ConeGeometry(0.035, 0.26, 4), '#dfe6ee', 0, 0, -0.2, w).rotation.x = -Math.PI / 2; vmMesh(new THREE.TorusGeometry(0.035, 0.012, 4, 8), '#2a1a10', 0, 0, 0.0, w); }
  }
  arm.scale.setScalar(0.5); arm.position.multiply(new V3(1, 1, 1.1));
  // 왼손 손전등 (처음부터 지급, F키나 🔦 버튼으로 켜고 끔)
  const fl = new THREE.Group(); fl.position.set(-0.3, -0.27, -0.6); fl.scale.setScalar(0.5); g.add(fl); hand(fl, 0, 0, 0.1);
  const fb = vmMesh(new THREE.CylinderGeometry(0.06, 0.055, 0.42, 10), '#26282c', 0, 0.02, -0.12, fl); fb.rotation.x = Math.PI / 2;
  const fh = vmMesh(new THREE.CylinderGeometry(0.095, 0.065, 0.12, 12), '#3a3d42', 0, 0.02, -0.38, fl); fh.rotation.x = Math.PI / 2;
  vmMesh(new THREE.BoxGeometry(0.03, 0.025, 0.06), '#c8202c', 0, 0.085, -0.1, fl);
  const lens = vmMesh(new THREE.CircleGeometry(0.085, 14), '#fff6d8', 0, 0.02, -0.445, fl); lens.rotation.y = Math.PI; lens.material = new THREE.MeshBasicMaterial({ color: '#fff6d8', side: THREE.DoubleSide });
  fl.rotation.set(0.1, -0.5, 0);
  vm = { g, arm, base: arm.position.clone(), orb, fl, flBase: fl.position.clone(), lens };
}
function vmTick(dt, moving) {
  if (!vm) return; const show = mode === 'play'; vm.g.visible = show; if (!show) return;
  if (vm.fl) { const on = L.id !== 'hub'; vm.fl.visible = on; if (on) { const bb = moving ? Math.sin(time * 9 + 1.3) : 0; vm.fl.position.set(vm.flBase.x - bb * 0.012, vm.flBase.y - Math.abs(bb) * 0.018 + Math.sin(time * 1.4) * 0.005, vm.flBase.z); vm.lens.material.color.set(P.torchOn ? '#fff6d8' : '#3a3a34'); } }
  const b = vm.base, a = vm.arm, bob = moving ? Math.sin(time * 9) : 0, bob2 = moving ? Math.abs(Math.cos(time * 9)) : 0;
  a.position.set(b.x + bob * 0.015, b.y - bob2 * 0.02 + Math.sin(time * 1.6) * 0.006, b.z); a.rotation.set(0, 0, 0);
  if (P.atkT > 0) { const k = 1 - P.atkT / 0.28, s = Math.sin(k * Math.PI);
    if (cls === 'sword') { a.rotation.z = 0.9 - k * 1.9; a.rotation.x = -0.5 * s; a.position.x = b.x - k * 0.2; a.position.z = b.z - s * 0.06; }
    else if (cls === 'mage') { a.position.z = b.z - s * 0.12; a.rotation.x = 0.2 * s; }
    else if (cls === 'rogue') { a.position.z = b.z - s * 0.16; a.rotation.x = -0.6 * s; a.position.y = b.y + s * 0.05; }
    else { a.position.z = b.z + s * 0.08; a.rotation.z = -0.05 * s; }
  }
  if (P.spinT > 0) { const k = 1 - P.spinT / 0.4; a.rotation.z = Math.sin(k * Math.PI * 2) * 1.4; a.position.x = b.x - Math.sin(k * Math.PI) * 0.22; }
  if (vm.orb) vm.orb.scale.setScalar(1 + Math.sin(time * 6) * 0.15);
}
function buildPlayer() { if (player) scene.remove(player); player = makeAvatar(AV); addWeapon(player, cls); scene.add(player); player.position.copy(P.pos); player.rotation.y = P.rot; }

/* ---------- 레벨 불러오기 ---------- */
const proj = [], eproj = [], fx = [], fx2 = [], pops = [];
function clearFx() { [proj, eproj, fx, fx2].forEach(a => a.length = 0); pops.forEach(p => p.d.remove()); pops.length = 0; teleClear(); }
function loadLevel(id, from) {
  P.torchOn = true; { const b = $('bTorch'); if (b) { b.classList.remove('off'); b.style.display = id === 'hub' ? 'none' : ''; } }
  clearFx();
  LEVELS[id]();
  setLighting(id !== 'hub'); if (id !== 'hub') smLights(true); else root.traverse(o => { const m = o.isMesh && o.material; if (m && m.userData && m.userData.em0) m.emissive.copy(m.userData.em0); });
  spawnMonsters();
  P.pos.copy(L.spawn); P.rot = L.spawnRot; P.vel.set(0, 0, 0); P.vy = 0; P.air = false;
  if (id === 'hub' && from) { const d = L.doors.find(d => d.target === from); if (d) { const v = new V3(-d.x, 0, -d.z).normalize(); P.pos.set(d.x + v.x * 1.4, 0, d.z + v.z * 1.4); P.rot = Math.atan2(v.x, v.z); } }
  P.pos.y = groundAt(P.pos.x, P.pos.z);
  yaw = P.rot + Math.PI; curArea = '';
  P.max = CLASSES[cls].hp; P.hp = P.max; P.inv = 0; P.atkCd = P.skillCd = 0; Object.keys(P.buff).forEach(k => P.buff[k] = 0); // 아이템은 다음 던전에도 그대로 (상점에서 산 것)
  run = id === 'hub' ? null : { level: id, start: Date.now(), answers: [], deaths: 0, kills: 0, items: 0, opened: 0 };
  L.check = L.spawn.clone(); L.checkRot = L.spawnRot; resetScares(); smReset(); spawnFaces(); if (L.id !== 'hub') spawn096();
  buildPlayer(); buildViewModel(); updateSigns(); refreshMap(); hud(); itemBar(); bossBar();
  if (typeof shopSetup === 'function') shopSetup();
}
const barGeo = new THREE.PlaneGeometry(1.3, 0.15), barBg = new THREE.MeshBasicMaterial({ color: '#1a0505', depthTest: false, transparent: true, opacity: 0.8, fog: false }), barFg = new THREE.MeshBasicMaterial({ color: '#e8333a', depthTest: false, transparent: true, fog: false });
function hpBar() { const g = new THREE.Group(), bg = new THREE.Mesh(barGeo, barBg), fg = new THREE.Mesh(barGeo, barFg); bg.renderOrder = 20; fg.renderOrder = 21; g.add(bg); g.add(fg); g.userData.fg = fg; g.visible = false; root.add(g); return g; }
function addMob(z, x, zz, area, kind) {
  kind = kind || z.kind; if (!MONSTERS[kind]) kind = z.kind;
  const K = KIND[kind] || { t: 'melee', spd: 2.4 }, di = dIdx(), fl = z.id === 'z2' ? 1 : 0;
  const o = MONSTERS[kind](); o.scale.setScalar(MS); const y = groundAt(x, zz); o.position.set(x, y, zz); o.rotation.y = Math.random() * 6; root.add(o);
  const max = Math.round((70 + 15 * di) * (fl ? 1.2 : 1) * (K.hp || 1));
  const m = { o, kind, K, zone: z, area: area || z.id, name: (typeof MNAME !== 'undefined' && MNAME[kind]) || z.name, hp: max, max, alive: true, r: 0.62, vel: new V3(), home: new V3(x, y, zz), target: new V3(x, y, zz), t: Math.random() * 3, cool: 1 + Math.random(), phase: Math.random() * 6, aggro: false, dmg: 10 + 2 * di + fl * 2, atk: 0, hitT: 0, slow: 0, bar: hpBar(), losT: 0, los: false };
  L.monsters.push(m); return m;
}
function spawnMonsters() {
  L.monsters = [];
  L.zones.forEach(z => { // 한 층에 3~4종류를 골고루 섞어서, 같은 몬스터가 몰리지 않게
    const kinds = [z.kind, ...(z.mix || [])], sp = z.spots || [], bag = [];
    for (let i = 0; i < sp.length; i++) bag.push(kinds[i % kinds.length]);
    for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    sp.forEach(([x, zz], i) => addMob(z, x, zz, null, bag[i])); z.total = (z.spots || []).length; z.need = Math.ceil(z.total * 0.7); });
  const b = L.bossDef; L.boss = null;
  if (b) { const o = MONSTERS[b.kind](); o.scale.setScalar(BS); o.position.set(b.x, groundAt(b.x, b.z), b.z); root.add(o); const max = BOSS_HP[dIdx()]; L.boss = { o, kind: b.kind, name: b.name, hp: max, max, alive: true, boss: true, r: 2.3, home: o.position.clone(), next: 2.5, act: null, dmg: 24 + 4 * dIdx(), summonT: 6, vel: new V3(), area: 'boss', atk: 0, hitT: 0, slow: 0 }; }
}
const zoneDead = z => L.monsters.filter(m => m.zone === z && !m.summon && !m.alive).length;
const zoneAlive = z => L.monsters.filter(m => m.zone === z && !m.summon && m.alive).length;
function updateSigns() { L.zones.forEach(z => { if (z.gate.on) z.gate.sp.userData.set(['출구 잠김', '열쇠 상자를 찾아 열어요']); }); }
function openGate(z, silent) { if (!z.gate.on) return; z.gate.on = false; z.gate.opening = true; z.gate.sp.visible = false; if (!silent) { sfx.door(); toast(z.gate.msg, 3000); } }
function checkGate(z) { if (z.gate && z.gate.on && L.keys && L.keys[z.id] && L.keys[z.id].got) openGate(z); }
function liveInfo() {
  if (L.id === 'hub') return { where: 'hub' };
  const floors = L.zones.map(z => ({ name: z.id === 'z1' ? '1층' : '2층', info: z.gate.on ? '열쇠를 찾아요' : '문 열림', done: !z.gate.on, here: curArea === z.id }));
  if (L.boss) floors.push({ name: '보스 방', info: L.boss.alive ? L.boss.name : '처치 완료', done: !L.boss.alive, here: curArea === 'boss' });
  return { where: L.id, title: L.title, floors };
}
function refreshMap() { if (L.mapTex) { drawMap(L.mapTex.cv, liveInfo()); L.mapTex.tex.needsUpdate = true; } }
function openMap() {
  if (mode !== 'play') return; mode = 'msg'; sfx.tap();
  const hubTxt = '빛나는 문은 들어갈 수 있는 던전이에요.', dTxt = '가 본 곳만 지도에 나와요. 노란 점은 아직 열지 않은 수학 보물, 회색 점은 연 보물이에요.';
  modal(`<canvas id="bigMap" width="1024" height="720" style="width:100%;height:auto;border-radius:12px;display:block"></canvas><p style="margin-top:10px">${L.id === 'hub' ? hubTxt : dTxt}</p>`, [{ t: '닫기', cls: 'red', f: () => { show(null); mode = 'play'; } }], true);
  if (L.id === 'hub') drawMap($('bigMap'), liveInfo()); else { drawDungeonMap($('bigMap')); const iv = setInterval(() => { const cv = $('bigMap'); if (!cv || !cv.isConnected) return clearInterval(iv); drawDungeonMap(cv); }, 400); } // 친구가 움직이는 게 보이게 계속 다시 그림
}

/* ---------- 입력 ---------- */
const keys = {}, hold = { atk: false };
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (mode === 'quiz') { battleKey(e); return; }
  if (mode !== 'play') return;
  if (e.code === 'Space') { e.preventDefault(); jump(); }
  else if (e.code === 'KeyF') toggleTorch();
  else if (e.code === 'KeyJ' || e.code === 'Enter') hold.atk = true;
  else if (e.code === 'KeyK') useSkill();
  else if (e.code === 'KeyF') openNear();
  else if (e.code === 'KeyM') openMap();
  else if (/^Digit[1-4]$/.test(e.code)) useItem(['speed', 'map', 'jump', 'speed'][+e.code.slice(-1) - 1]);
});
addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'KeyJ' || e.code === 'Enter') hold.atk = false; });
const joy = { id: null, ox: 0, oy: 0, x: 0, y: 0 }, look = { id: null, lx: 0, ly: 0 }, taps = {};
const view = $('view'), joyEl = $('joy');
view.addEventListener('pointerdown', e => {
  if (mode !== 'play') return; audioOn();
  taps[e.pointerId] = { x: e.clientX, y: e.clientY, t: performance.now(), mouse: e.pointerType === 'mouse' };
  if (e.clientX < innerWidth * 0.45 && joy.id === null && e.pointerType !== 'mouse') { joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; joy.x = joy.y = 0; joyEl.style.display = 'block'; joyEl.style.left = e.clientX + 'px'; joyEl.style.top = e.clientY + 'px'; joyEl.firstElementChild.style.transform = ''; }
  else if (look.id === null) { look.id = e.pointerId; look.lx = e.clientX; look.ly = e.clientY; }
  try { view.setPointerCapture(e.pointerId); } catch (_) {}
  $('help').style.display = 'none';
});
view.addEventListener('pointermove', e => {
  if (e.pointerId === joy.id) { let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy; const l = Math.hypot(dx, dy), max = 55; if (l > max) { dx *= max / l; dy *= max / l; } joy.x = dx / max; joy.y = dy / max; joyEl.firstElementChild.style.transform = `translate(${dx}px,${dy}px)`; }
  else if (e.pointerId === look.id) { yaw -= (e.clientX - look.lx) * 0.006; pitch = Math.max(-0.75, Math.min(0.95, pitch - (e.clientY - look.ly) * 0.0035)); look.lx = e.clientX; look.ly = e.clientY; }
});

const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const endPtr = e => {
  const t = taps[e.pointerId]; delete taps[e.pointerId];
  if (e.pointerId === joy.id) { joy.id = null; joy.x = joy.y = 0; joyEl.style.display = 'none'; }
  if (e.pointerId === look.id) look.id = null;
  if (t && e.type === 'pointerup' && mode === 'play' && Math.hypot(e.clientX - t.x, e.clientY - t.y) < 12 && performance.now() - t.t < 450) {
    ndc.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ndc, camera); ray.far = 40;
    const h = ray.intersectObjects(L.clickables, false); if (h.length && h[0].object.userData.map) return openMap();
    if (t.mouse) tryAttack();
  }
};
view.addEventListener('pointerup', endPtr); view.addEventListener('pointercancel', endPtr);
// 화면 버튼 (태블릿): 공격은 누르고 있으면 계속
function btn(id, down, up) { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); audioOn(); down(); try { b.setPointerCapture(e.pointerId); } catch (_) {} }); if (up) ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => b.addEventListener(t, up)); b.addEventListener('contextmenu', e => e.preventDefault()); }
btn('bAtk', () => { hold.atk = true; tryAttack(); }, () => hold.atk = false);
btn('bJump', () => jump()); btn('bTorch', () => toggleTorch()); btn('bSkill', () => useSkill()); btn('bOpen', () => openNear());

/* ---------- 충돌·지형 ---------- */
// 낮은 장애물(top)은 그보다 높이 뛰면 통과, 몬스터는 무시하고 지나감
function hits(x, z, r, y = -1e9, skipLow) { for (const w of L.walls) if (w.on) { if (w.top !== undefined && (skipLow || y >= w.top - 0.05)) continue; const cx = Math.max(w.minX, Math.min(x, w.maxX)), cz = Math.max(w.minZ, Math.min(z, w.maxZ)); if ((x - cx) ** 2 + (z - cz) ** 2 < r * r) return true; } return false; }
function moveCircle(p, dx, dz, r, y, skipLow) { let bx = false, bz = false; if (!hits(p.x + dx, p.z, r, y, skipLow)) p.x += dx; else bx = true; if (!hits(p.x, p.z + dz, r, y, skipLow)) p.z += dz; else bz = true; return { bx, bz }; }
function slowAt(x, z) { let k = 1; for (const s of L.slow) if ((x - s.x) ** 2 + (z - s.z) ** 2 < s.r * s.r) k = Math.min(k, s.k); return k; }
function groundUnder(x, z, y) { let g = groundAt(x, z); for (const p of L.plats) if (x > p.minX - 0.15 && x < p.maxX + 0.15 && z > p.minZ - 0.15 && z < p.maxZ + 0.15 && p.top <= y + 0.12) g = Math.max(g, p.top); return g; }
function los(a, b, y) { const dx = b.x - a.x, dz = b.z - a.z, n = Math.ceil(Math.hypot(dx, dz) / 0.7); for (let i = 1; i < n; i++) if (hits(a.x + dx * i / n, a.z + dz * i / n, 0.05, y)) return false; return true; }
const mazeOf = id => L.mazes.find(m => m.id === id);

/* ---------- 화면 ---------- */
const screens = ['title', 'select', 'battle', 'msg'];
function show(id) { screens.forEach(s => $(s).classList.toggle('on', s === id)); const play = !id && (mode === 'play'); $('acts').classList.toggle('on', play); }
function toast(t, ms = 2200) { const e = $('toast'); e.innerHTML = t; e.style.display = 'block'; clearTimeout(toast.t); toast.t = setTimeout(() => e.style.display = 'none', ms); }
function modal(html, buttons, wide) {
  $('toast').style.display = 'none'; hold.atk = false;
  $('msgCard').style.width = wide ? 'min(900px,100%)' : '';
  $('msgCard').innerHTML = html + `<div class="row">${buttons.map((b, i) => `<button class="${b.cls || ''}" data-i="${i}">${b.t}</button>`).join('')}</div>`;
  $('msgCard').querySelectorAll('[data-i]').forEach(e => e.onclick = () => { audioOn(); sfx.tap(); buttons[+e.dataset.i].f(); });
  show('msg');
}
function fade(then) { const f = $('fade'); f.style.opacity = '1'; setTimeout(() => { then(); setTimeout(() => f.style.opacity = '0', 60); }, 380); }
function hud() {
  const C = CLASSES[cls]; $('cIcon').textContent = C.icon;
  $('hpFill').style.width = Math.max(0, P.hp / P.max * 100) + '%'; $('hpFill').classList.toggle('low', P.hp < P.max * 0.3);
  $('hpTxt').textContent = C.name; document.querySelector('#hud .hpbar').style.display = 'none';
  const a = L.areas.find(a => a.id === curArea) || L.areas[0], z = L.zones.find(z => z.id === curArea);
  $('info').innerHTML = `${a.name}<small>${a.sub}${z && z.gate.on ? ' · 🗝️ 열쇠 상자를 찾아 열면 출구가 열려요' : z ? ' · 🗝️ 출구가 열렸어요' : ''}</small>`;
}
function buffBar() { $('buffs').innerHTML = Object.entries(P.buff).filter(([, t]) => t > 0).map(([k, t]) => `<span>${ITEMS[k].icon} ${Math.ceil(t)}</span>`).join(''); }
function itemBar() { $('items').innerHTML = Object.entries(P.items).filter(([, n]) => n > 0).map(([k, n]) => `<button data-it="${k}" aria-label="${ITEMS[k].name}">${ITEMS[k].icon}<b>${n}</b></button>`).join(''); $('items').querySelectorAll('[data-it]').forEach(b => b.onpointerdown = e => { e.preventDefault(); e.stopPropagation(); useItem(b.dataset.it); }); }
function bossBar() { const b = L.boss, on = b && b.alive && curArea === 'boss' && mode !== 'title'; $('bossbar').style.display = on ? 'block' : 'none'; if (on) { $('bossName').textContent = b.name; $('bossFill').style.width = Math.max(0, b.hp / b.max * 100) + '%'; } }
function popNum(pos, text, col) { if (pops.length > 40) return; const d = document.createElement('div'); d.className = 'dmg'; d.textContent = text; d.style.color = col; document.body.appendChild(d); pops.push({ d, p: pos.clone(), t: 0 }); }
function redFlash() { const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;background:radial-gradient(ellipse at center,rgba(212,43,51,0) 40%,rgba(212,43,51,.55));z-index:11;pointer-events:none;transition:opacity .5s'; document.body.appendChild(d); requestAnimationFrame(() => d.style.opacity = '0'); setTimeout(() => d.remove(), 600); }

/* ---------- 캐릭터·직업 고르기 ---------- */
function renderSelect() {
  const dots = n => '●'.repeat(n) + '○'.repeat(5 - n);
  $('classes').innerHTML = Object.entries(CLASSES).map(([k, c]) => `<button data-cls="${k}" class="${cls === k ? 'sel' : ''}"><span class="ic">${c.icon}</span><b>${c.name}</b><small>${c.desc}</small><span class="st">체력 ${dots(c.st[0])}<br>공격 ${dots(c.st[1])}<br>사거리 ${dots(c.st[2])}<br>속도 ${dots(c.st[3])}</span><span class="sk">기술: ${c.skill}</span></button>`).join('');
  $('presets').innerHTML = PRESETS.map((p, i) => `<button data-p="${i}" class="${AV.preset === i ? 'sel' : ''}"><span class="sw" style="background:${OUTFIT[p.outfit]}"></span>${p.name}</button>`).join('');
  const crown = S.unlocked.includes('crown');
  const chips = (key, list) => list.map(([v, l]) => `<button data-k="${key}" data-v="${v}" class="${AV[key] === v ? 'sel' : ''}" ${v === 'crown' && !crown ? 'disabled' : ''}>${v === 'crown' && !crown ? '진저 왕관 (보스 보상)' : l}</button>`).join('');
  const colors = (key, list) => list.map((c, i) => `<button class="c ${AV[key] === i ? 'sel' : ''}" data-k="${key}" data-v="${i}" data-n="1" style="background:${c}" aria-label="색 ${i + 1}"></button>`).join('');
  $('opts').innerHTML = [
    ['피부색', colors('skin', SKIN)], ['머리 모양', chips('hairStyle', HAIR)], ['머리색', colors('hairC', HAIRC)],
    ['모자와 장식', chips('hat', HATS)], ['옷 색', colors('outfit', OUTFIT)], ['아래옷', chips('bottom', BOTTOM)],
    ['목도리', [['1', '있음'], ['0', '없음']].map(([v, l]) => `<button data-k="scarf" data-v="${v}" data-b="1" class="${(AV.scarf ? '1' : '0') === v ? 'sel' : ''}">${l}</button>`).join('')]
  ].map(([h, c]) => `<div class="opt"><h3>${h}</h3><div class="chips">${c}</div></div>`).join('');
}
$('select').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled || b.id === 'bGo') return; audioOn(); sfx.tap();
  if (b.dataset.cls) { cls = b.dataset.cls; AV.cls = cls; }
  else if (b.dataset.p) AV = Object.assign({ preset: +b.dataset.p, cls }, PRESETS[+b.dataset.p]);
  else if (b.dataset.k) { const k = b.dataset.k; AV[k] = b.dataset.b ? b.dataset.v === '1' : b.dataset.n ? +b.dataset.v : b.dataset.v; AV.preset = -1; }
  else return;
  renderSelect(); buildPlayer();
});

/* ---------- 진행 ---------- */
function startPlay(msg) { mode = 'play'; show(null); $('hud').classList.add('on'); hud(); bossBar(); if (msg) toast(msg, 3000); }
function enter(id, from, start) {
  mode = 'msg';
  fade(() => {
    loadLevel(id, from);
    if (start && id !== 'hub') testStart(start);
        if (start === 'z2') return startPlay(`테스트 모드 · 2층부터<br><small style="font-size:.65em">${L.areas.find(a => a.id === 'z2').sub}</small>`);
    startPlay(id === 'hub' ? '빛나는 문을 골라 던전에 들어가세요' : `Backrooms<br><small style="font-size:.6em">끝없이 이어진 방이에요. 층마다 숨은 열쇠 상자를 찾아 ${S.noMath ? '열면' : '수학 문제를 풀면'} 출구가 열려요. 반짝이는 상자·트리·사탕에서는 아이템이 나와요</small>`);
  });
}
$('bNoMath').onclick = () => { audioOn(); sfx.tap(); S.noMath = true; mode = 'select'; renderSelect(); show('select'); toast('🧮 수학 문제 없이 플레이해요', 1800); };
$('bStart').onclick = () => { audioOn(); sfx.tap(); S.noMath = false; mode = 'select'; renderSelect(); show('select'); };
$('bGo').onclick = () => { audioOn(); sfx.tap(); S.avatar = AV; persist(); $('help').style.display = 'block'; enter('hub'); };
$('bMap').onclick = () => openMap();
$('bMenu').onclick = () => {
  if (mode !== 'play') return; mode = 'msg';
  const inD = L.id !== 'hub', resume = { t: '계속하기', f: () => { show(null); mode = 'play'; show(null); } };
  const scareBtn = { t: `깜짝 효과 ${S.scare ? '끄기' : '켜기'}`, cls: 'ghost', f: () => { S.scare = !S.scare; persist(); show(null); mode = 'play'; show(null); toast(`깜짝 효과를 ${S.scare ? '켰어요' : '껐어요'}`); } };
  modal(`<h2>어떻게 할까요?</h2><p>${inD ? '던전을 처음부터 하거나 다른 곳으로 가면 지금 던전 진행은 사라져요.' : '처음 화면으로 가서 직업과 캐릭터를 다시 고를 수 있어요.'}</p><p style="font-size:15px">조작: 왼쪽 화면을 끌어 이동 · 오른쪽 화면을 끌어 둘러보기(1인칭) · 공격/점프/기술 버튼<br>키보드: WASD 이동 · J 공격 · 스페이스 점프 · K 기술 · F 열기 · 1~4 아이템 · Q/E 시점 · M 지도</p>`,
    inD ? [resume, { t: '📖 도감', cls: 'ghost', f: () => openDex(() => { show(null); mode = 'play'; show(null); }) }, { t: '던전 처음부터', cls: 'red', f: () => enter(L.id) }, { t: '중앙 홀로', cls: 'ghost', f: () => enter('hub', L.id) }, { t: '처음 화면으로', cls: 'ghost', f: goTitle }]
        : [resume, { t: '📖 도감', cls: 'ghost', f: () => openDex(() => { show(null); mode = 'play'; show(null); }) }, { t: '처음 화면으로', cls: 'ghost', f: goTitle }]);
};
// 테스트 모드: 아무 던전이나 1층·2층·보스전부터 (기록은 저장하지 않음)
function testStart(start) {
  run.test = true;
  if (start === 'z2' || start === 'boss') openGate(L.zones[0], true);
  if (start === 'boss') openGate(L.zones[1], true);
  if (start !== 'z1') { P.pos.copy(L.floorStart[start]); P.rot = Math.PI; yaw = 0; P.pos.y = groundAt(P.pos.x, P.pos.z); L.check.copy(P.pos); L.checkRot = P.rot; }
  L.zones.forEach(z => { if (!z.gate.on) z.gate.g.position.y = z.gate.y - 3.8; z.gate.opening = false; });
  updateSigns(); refreshMap();
}
$('bTest').onclick = () => {
  audioOn(); sfx.tap(); mode = 'msg';
  modal(`<h2>테스트 모드</h2><p>던전과 시작 위치를 고르세요. 직업은 지금 고른 <b>${CLASSES[cls].name}</b>예요. 테스트 모드 기록은 저장하지 않아요.</p><table class="tm">${DUNGEONS.map(d => `<tr><td>${d.name} ${d.id.slice(1)}<small>${d.unit}</small></td>${[['z1', '1층'], ['z2', '2층']].map(([k, t]) => `<td><button class="${k === 'boss' ? 'red' : ''}" data-tid="${d.id}" data-ts="${k}">${t}</button></td>`).join('')}</tr>`).join('')}</table>`,
    [{ t: '엔딩 크레딧 보기', f: showCredits }, { t: '닫기', cls: 'ghost', f: goTitle }]);
  $('msgCard').querySelectorAll('[data-tid]').forEach(b => b.onclick = () => { audioOn(); sfx.tap(); S.avatar = AV; persist(); show(null); enter(b.dataset.tid, null, b.dataset.ts); });
};
$('bDex').onclick = () => { audioOn(); sfx.tap(); openDex(goTitle); };
$('bRecord').onclick = () => { audioOn(); mode = 'msg'; modal(recordHtml(), [{ t: '닫기', cls: 'red', f: goTitle }]); };
function goTitle() { mode = 'title'; $('hud').classList.remove('on'); $('help').style.display = 'none'; loadLevel('hub'); show('title'); }
function recordHtml() {
  if (!S.runs.length) return '<h2>지난 기록</h2><p>아직 기록이 없어요. 첫 모험을 떠나 보세요!</p>';
  return '<h2>지난 기록</h2><table class="stat"><tr><th>날짜</th><th>던전</th><th>결과</th><th>정답률</th><th>시간</th></tr>' +
    S.runs.slice().reverse().map(r => `<tr><td>${r.date}</td><td>${(dInfo(r.level || 'd1') || {}).name || ''}</td><td>${'★'.repeat(r.stars)}</td><td>${r.rate === null || r.rate === undefined ? '-' : r.rate + '%'}</td><td>${r.min}분</td></tr>`).join('') + '</table>';
}

/* ---------- 수학 보물 (상자·트리·사탕) ---------- */
let nearT = null;
function openNear() { if (mode !== 'play' || !nearT) return; if (nearT.lock > 0) return toast(`${Math.ceil(nearT.lock)}초 뒤에 다시 열 수 있어요`, 1400); startQuiz(nearT); }
function startQuiz(t) {
  if (entBusy()) { toast('지금은 도망쳐요!', 1200); return; }
  if (S.noMath) return openNoMath(t);
  mode = 'quiz'; hold.atk = false; $('help').style.display = 'none'; $('toast').style.display = 'none';
  joy.id = null; joy.x = joy.y = 0; joyEl.style.display = 'none'; look.id = null; P.vel.set(0, 0, 0);
  Q = { t }; sfx.chest();
  $('mName').textContent = t.name; $('bTimer').style.display = 'none'; $('mHpWrap').style.display = 'none';
  nextQ(); show('battle');
}
/* 분수 문제(FracMath)와 다른 단원 문제(UnitMath)를 한 모양으로 */
const U = window.UnitMath;
const QT = type => M.T[type] || U.T[type];
function qMake(type) {
  if (U.T[type]) return U.make(type);
  const p = M.make(type); p.kind = 'frac'; p.word = !!M.T[type].word; p.ansHtml = M.html(p.ans);
  if (p.choices) { p.fracChoices = p.choices; p.choices = p.choices.map(f => M.html(f)); }
  return p;
}
// 비슷한 문제가 이어지지 않게: 최근 유형 2개는 피하고, 한 번 나온 문제는 다시 내지 않음
const recentT = [], seenQ = new Set();
function qFromPool(pool) {
  const arr = M.POOLS[pool] || U.POOLS[pool], kinds = new Set(arr).size; let p = null;
  for (let i = 0; i < 14; i++) {
    const t = arr[Math.floor(Math.random() * arr.length)];
    if (i < 10 && kinds > 2 && recentT.includes(t)) continue;
    p = qMake(t); const key = p.q + '|' + p.ansHtml; if (!seenQ.has(key) || i === 13) { seenQ.add(key); break; }
  }
  recentT.push(p.type); if (recentT.length > 2) recentT.shift();
  return p;
}
function nextQ(type) {
  const p = type ? qMake(type) : qFromPool(Q.t.pool);
  Q.p = p; Q.shownAt = Date.now(); Q.locked = false; Q.input = { w: '', n: '', d: '' }; Q.slot = 'w'; Q.hint = false;
  $('qLvl').textContent = `${p.level} · ${p.name}`;
  const plain = p.q.replace(/<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, '').trim(), long = p.word || plain.length > 22 || p.q.includes('<svg');
  $('qText').innerHTML = long ? `<span class="word">${p.q}</span>` : `<span>${p.q}${/[.?]$/.test(plain) ? '' : ' = ?'}</span>`;
  $('fb').className = 'fb'; $('fb').innerHTML = ''; $('bHint').style.display = '';
  renderAns();
}
function renderAns() {
  const p = Q.p, a = $('ansArea');
  if (p.choices) {
    a.innerHTML = `<div class="choices">${p.choices.map((h, i) => `<button data-c="${i}">${h}</button>`).join('')}</div>`;
    a.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { if (Q.locked) return; const i = +b.dataset.c, ok = i === p.correct; b.classList.add(ok ? 'right' : 'wrong'); if (!ok) a.querySelector(`[data-c="${p.correct}"]`).classList.add('right'); answer(ok, null); });
    return;
  }
  if (p.kind === 'num') {
    a.innerHTML = `<div class="ansrow"><div class="slot wide on" data-ph="답">${Q.input.w}</div>${p.unit ? `<span class="unit">${p.unit}</span>` : ''}</div>
    <div class="pad">${['1', '2', '3', '⌫', '4', '5', '6', '.', '7', '8', '9', '0'].map(k => `<button data-k="${k}">${k}</button>`).join('')}<button data-k="clr" style="grid-column:span 2">모두 지우기</button><button class="ok" data-k="ok">공격!</button></div>`;
    a.querySelectorAll('[data-k]').forEach(e => e.onclick = () => padKey(e.dataset.k));
    return;
  }
  const s = k => `<div class="slot ${Q.slot === k ? 'on' : ''}" data-s="${k}" data-ph="${{ w: '자연수', n: '분자', d: '분모' }[k]}">${Q.input[k]}</div>`;
  a.innerHTML = `<div class="ansrow">${s('w')}<div class="fslots">${s('n')}<hr>${s('d')}</div>${p.unit ? `<span class="unit">${p.unit}</span>` : ''}</div>
  <div class="pad">${['1', '2', '3', '⌫', '4', '5', '6', '다음 칸', '7', '8', '9', '0'].map(k => `<button data-k="${k}">${k}</button>`).join('')}<button data-k="clr" style="grid-column:span 2">모두 지우기</button><button class="ok" data-k="ok">공격!</button></div>`;
  a.querySelectorAll('[data-s]').forEach(e => e.onclick = () => { Q.slot = e.dataset.s; sfx.tap(); renderAns(); });
  a.querySelectorAll('[data-k]').forEach(e => e.onclick = () => padKey(e.dataset.k));
}
function padKey(k) {
  if (!Q || Q.locked) return; audioOn(); sfx.tap();
  const order = ['w', 'n', 'd'];
  if (Q.p.kind === 'num') {
    const t = Q.input.w;
    if (/^\d$/.test(k)) { if (t.length < 9) Q.input.w = t === '0' ? k : t + k; }
    else if (k === '.') { if (!t.includes('.') && t.length < 8) Q.input.w = (t || '0') + '.'; }
    else if (k === '⌫') Q.input.w = t.slice(0, -1);
    else if (k === 'clr') Q.input.w = '';
    else if (k === 'ok') { const v = U.parseNum(Q.input.w); if (v === null) { $('fb').className = 'fb bad'; $('fb').innerHTML = '답을 수로 써 주세요.'; return; } answer(U.judge(Q.p, v), v); return; }
    renderAns(); return;
  }
  if (/^\d$/.test(k)) { if (Q.input[Q.slot].length < 3) Q.input[Q.slot] += k; }
  else if (k === '⌫') Q.input[Q.slot] = Q.input[Q.slot].slice(0, -1);
  else if (k === '다음 칸') Q.slot = order[(order.indexOf(Q.slot) + 1) % 3];
  else if (k === 'clr') { Q.input = { w: '', n: '', d: '' }; Q.slot = 'w'; }
  else if (k === 'ok') {
    const v = M.parseInput(Q.input.w, Q.input.n, Q.input.d);
    if (!v) { $('fb').className = 'fb bad'; $('fb').innerHTML = Q.input.n || Q.input.d ? '분자와 분모를 모두 써 주세요. (분모는 0이 될 수 없어요)' : '답을 써 주세요.'; return; }
    answer(M.judge(Q.p, v), v); return;
  }
  renderAns();
}
function battleKey(e) {
  if (!Q || Q.locked || Q.p.choices) return;
  if (/^Digit\d$|^Numpad\d$/.test(e.code)) padKey(e.code.slice(-1));
  else if (e.code === 'Backspace') padKey('⌫');
  else if (e.code === 'Period' || e.code === 'NumpadDecimal') padKey('.');
  else if (e.code === 'Tab' || e.code === 'Slash' || e.code === 'NumpadDivide') { e.preventDefault(); padKey('다음 칸'); }
  else if (e.code === 'Enter' || e.code === 'NumpadEnter') padKey('ok');
}
$('bHint').onclick = () => { if (!Q || Q.locked) return; Q.hint = true; sfx.tap(); $('fb').className = 'fb'; $('fb').innerHTML = '힌트: ' + Q.p.hint; };
function closeQuiz() { show(null); Q = null; mode = 'play'; show(null); hud(); }
function rollLoot() { let r = Math.random() * 100; for (const [k, w] of LOOT) { if ((r -= w) < 0) return k; } return null; }
function answer(ok, v) {
  const p = Q.p, t = Q.t; Q.locked = true;
  run.answers.push({ type: p.type, ok, ms: Date.now() - Q.shownAt, hint: Q.hint }); if (t.zid) SM.tries[t.zid] = (SM.tries[t.zid] || 0) + 1;
  $('bHint').style.display = 'none';
  if (ok) {
    sfx.ok(); t.opened = true; run.opened++;
    const neat = v && p.kind === 'frac' ? M.isNeat(v, Q.input.n, Q.input.d) : true;
    const k = t.key ? 'key' : rollLoot(); let got;
    if (k === 'key') { L.keys[t.zid].got = true; got = '<b>🗝️ 열쇠</b>를 찾았어요! 이제 이 층의 출구 문이 열려요.'; }
    else if (k) { P.items[k]++; run.items++; got = `<b>${ITEMS[k].icon} ${ITEMS[k].name}</b>이 나왔어요! (${ITEMS[k].desc})<br><small>아이템 버튼을 눌러 원할 때 써요.</small>`; }
    else got = '반짝이 가루만 나왔어요. <small>(정답이면 77% 확률로 아이템이 나와요)</small>';
    $('fb').className = 'fb good'; $('fb').innerHTML = '정답! ' + (neat ? '' : `약분하면 ${p.ansHtml} 예요. `) + '<br>' + got;
    $('ansArea').innerHTML = `<button class="red" id="bNext" style="width:100%;min-height:64px;font-size:22px">${k ? '받기' : '닫기'}</button>`;
    $('bNext').onclick = () => { sfx.item(); closeQuiz(); openTreasure(t, k); itemBar(); if (k === 'key') { const z = L.zones.find(z => z.id === t.zid); if (z) openGate(z); updateSigns(); refreshMap(); hud(); if (!EF.hound[t.zid]) entTrigger('hound', t.zid, 2); } };
  } else {
    sfx.bad(); t.lock = 20;
    $('fb').className = 'fb bad';
    $('fb').innerHTML = `아쉬워요. 정답은 ${p.choices ? `<span class="ansbox">${p.ansHtml}</span>` : p.ansHtml}${p.unit && !p.choices ? ' ' + p.unit : ''} 예요.<span class="ex">${p.explain}</span><span class="ex" style="font-size:15px">기억하기: ${p.hint}</span><span class="ex" style="font-size:15px">20초 뒤에 새 문제로 다시 열 수 있어요.</span>`;
    $('ansArea').innerHTML = `<button class="red" id="bNext" style="width:100%;min-height:64px;font-size:22px">닫기</button>`;
    $('bNext').onclick = () => { sfx.tap(); closeQuiz(); if (t.zid && !EF.party[t.zid] && Math.random() < 0.5) entTrigger('partygoer', t.zid, 1.5); };
  }
}
// 수학 없이 플레이: 상자를 누르면 바로 열림
function openNoMath(t) {
  if (t.zid) SM.tries[t.zid] = (SM.tries[t.zid] || 0) + 1;
  t.opened = true; run.opened++; sfx.chest(); const k = t.key ? 'key' : rollLoot();
  if (k === 'key') { L.keys[t.zid].got = true; toast('<b>🗝️ 열쇠</b>를 찾았어요! 출구 문이 열려요.', 2200); }
  else if (k) { P.items[k]++; run.items++; toast(`<b>${ITEMS[k].icon} ${ITEMS[k].name}</b>이 나왔어요!`, 1800); }
  else toast('텅 비어 있어요...', 1400);
  openTreasure(t, k); itemBar();
  if (k === 'key') { const z = L.zones.find(z => z.id === t.zid); if (z) openGate(z); updateSigns(); refreshMap(); hud(); if (!EF.hound[t.zid]) entTrigger('hound', t.zid, 2); }
  else if (!k && t.zid && !EF.party[t.zid] && Math.random() < 0.5) entTrigger('partygoer', t.zid, 1.5); // 빈 상자면 가끔 파티고어
}
function openTreasure(t, k) {
  t.halo.visible = false; t.spark.visible = false;
  if (t.g.userData.lid) { t.g.userData.lid.position.y += 0.4; t.g.userData.lid.rotation.x = -0.9; }
  burst(new V3(t.x, t.y, t.z), '#f4c34e', 16);
  if (k) { const o = mesh(new THREE.IcosahedronGeometry(0.25, 1), new THREE.MeshBasicMaterial({ color: { speed: '#5ab0ff', map: '#f4e0a0', jump: '#ff7ad0', key: '#ffd23a' }[k] }), t.x, t.y + 1.2, t.z); fx2.push({ o, life: 1.1, max: 1.1, rise: 2.5 }); }
}
function useItem(k) {
  if (mode !== 'play' || !P.items[k]) return;
  if ((k === 'amulet' || k === 'cross') && !useSealItem(k)) return;
  P.items[k]--; sfx.item(); if (typeof saveInv === 'function') saveInv();
  if (k === 'amulet' || k === 'cross') { itemBar(); return; }
  if (k === 'map') { const z = curArea === 'z2' || (curArea === 'st' && P.pos.y > 0.9) ? 'z2' : 'z1', mz = mazeOf(z); if (mz) mz.seen.forEach(r => r.fill(true)); if (L.keys && L.keys[z]) L.keys[z].shown = true; refreshMap(); }
  else if (k === 'cmap') { P.buff.cmap = 30; refreshMap(); }
  else P.buff[k] = 25;
  toast(`${ITEMS[k].icon} ${ITEMS[k].name}! ${ITEMS[k].desc}`, 1600); itemBar(); hud(); buffBar();
}

/* ---------- 효과 ---------- */
function burst(pos, col, n) {
  const geo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
  for (let i = 0; i < n; i++) { const o = mesh(geo, new THREE.MeshBasicMaterial({ color: i % 3 ? col : '#f6f3ea' }), pos.x, pos.y + 1 + Math.random(), pos.z); fx.push({ o, v: new V3((Math.random() - 0.5) * 7, Math.random() * 6 + 2, (Math.random() - 0.5) * 7), life: 1.0, floor: pos.y }); }
}
function ringFx(x, y, z, r1, r2, col, life = 0.25, start = 0, len = Math.PI * 2, rot = 0) {
  const o = mesh(new THREE.RingGeometry(r1, r2, 24, 1, start, len), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), x, y + 0.25, z);
  o.rotation.x = -Math.PI / 2; o.rotation.z = rot; fx2.push({ o, life, max: life, grow: 0 }); return o;
}
// 보스 공격 경고 원
const teles = [];
function teleClear() { teles.forEach(t => root.remove(t.o)); teles.length = 0; }
function tele(x, y, z, r, dur, then) {
  const o = mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ color: '#ff2020', transparent: true, opacity: 0.25, depthWrite: false, fog: false }), x, y + 0.06, z); o.rotation.x = -Math.PI / 2;
  const edge = mesh(new THREE.RingGeometry(r - 0.15, r, 28), new THREE.MeshBasicMaterial({ color: '#ff5040', transparent: true, opacity: 0.9, depthWrite: false, fog: false }), 0, 0, 0.01, o);
  teles.push({ o, t: 0, dur, then, x, z, r });
}

/* ---------- 플레이어 공격 ---------- */
const allTargets = () => { const a = L.monsters.filter(m => m.alive); if (L.boss && L.boss.alive && curArea === 'boss') a.push(L.boss); return a; };
function aimAssist(range) {
  let best = null, bs = 1e9;
  for (const m of allTargets()) {
    const dx = m.o.position.x - P.pos.x, dz = m.o.position.z - P.pos.z, d = Math.hypot(dx, dz) - m.r;
    if (d > range || Math.abs(m.o.position.y - P.pos.y) > 2.5) continue;
    let a = Math.atan2(dx, dz) - P.rot; a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
    if (range > 4 && !los(P.pos, m.o.position, P.pos.y + 1)) continue;
    if (a > (range < 5 ? 0.95 : 0.55)) continue; // 1인칭: 보고 있는 쪽만 조준 도움
    const s = d + a * 6; if (s < bs) { bs = s; best = m; }
  }
  if (best) P.rot = Math.atan2(best.o.position.x - P.pos.x, best.o.position.z - P.pos.z);
}
const handPos = () => new V3(P.pos.x + Math.sin(P.rot + 0.4) * 0.35, P.pos.y + 1.0, P.pos.z + Math.cos(P.rot + 0.4) * 0.35);
const projGeo = { orb: new THREE.IcosahedronGeometry(0.28, 1), kunai: new THREE.ConeGeometry(0.08, 0.5, 4), star: new THREE.OctahedronGeometry(0.2), arrow: new THREE.CylinderGeometry(0.03, 0.03, 0.9, 5), ball: new THREE.IcosahedronGeometry(0.3, 1) };
function shoot(o) {
  const m = mesh(projGeo[o.kind], new THREE.MeshBasicMaterial({ color: o.col }), o.pos.x, o.pos.y, o.pos.z);
  if (o.kind === 'kunai' || o.kind === 'arrow') { m.rotation.order = 'YXZ'; m.rotation.y = Math.atan2(o.dir.x, o.dir.z); m.rotation.x = Math.PI / 2; }
  const p = Object.assign({ m, vel: o.dir.clone().multiplyScalar(o.spd), hit: new Set(), pierce: 0 }, o); (o.enemy ? eproj : proj).push(p); return p;
}
function tryAttack() {
  if (mode !== 'play' || P.atkCd > 0) return; const C = CLASSES[cls]; P.atkCd = C.cd; P.atkT = 0.28;
  aimAssist(cls === 'sword' ? 3.6 : 15);
  const fwd = new V3(Math.sin(P.rot), 0, Math.cos(P.rot)), h = handPos();
  if (cls === 'sword') {
    sfx.slash(); ringFx(P.pos.x, P.pos.y + 0.6, P.pos.z, 0.6, 2.7, '#e8f0ff', 0.18, -Math.PI / 2 - P.rot - 1.0 + Math.PI, 2.0);
    for (const m of allTargets()) { const dx = m.o.position.x - P.pos.x, dz = m.o.position.z - P.pos.z, d = Math.hypot(dx, dz) - m.r; let a = Math.atan2(dx, dz) - P.rot; a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (d < 2.1 && (a < 1.1 || d < 0.6) && Math.abs(m.o.position.y - P.pos.y) < 2.5) hitMonster(m, 30, P.pos, 0.8); }
    for (const t of L.treasures) { if (t.opened || t.lock > 0 || Math.abs(t.y - P.pos.y) > 1.6) continue; const dx = t.x - P.pos.x, dz = t.z - P.pos.z; let a = Math.atan2(dx, dz) - P.rot; a = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (Math.hypot(dx, dz) < 2.6 && a < 1.0) { setTimeout(() => { if (mode === 'play') startQuiz(t); }, 200); break; } }
  } else if (cls === 'mage') { sfx.magic(); shoot({ pos: h, dir: fwd, spd: 14, dmg: 28, r: 0.4, splash: 1.9, col: '#c9a0ff', kind: 'orb', life: 1.2 }); }
  else if (cls === 'rogue') { sfx.throw(); shoot({ pos: h, dir: fwd, spd: 22, dmg: 13, r: 0.3, col: '#dfe6ee', kind: 'kunai', life: 0.62 }); }
  else { sfx.arrow(); shoot({ pos: h, dir: fwd, spd: 26, dmg: 24, r: 0.32, pierce: 2, col: '#f0e0b0', kind: 'arrow', life: 0.88 }); }
}
function useSkill() {
  if (mode !== 'play' || P.skillCd > 0) return; const C = CLASSES[cls]; P.skillCd = C.skillCd; P.atkT = 0.28;
  if (cls === 'sword') { sfx.spin(); P.spinT = 0.4; ringFx(P.pos.x, P.pos.y + 0.6, P.pos.z, 0.5, 3.7, '#e8f0ff', 0.3); allTargets().forEach(m => { if (Math.hypot(m.o.position.x - P.pos.x, m.o.position.z - P.pos.z) - m.r < 3.7 && Math.abs(m.o.position.y - P.pos.y) < 2.5) hitMonster(m, 55, P.pos, 1.4); }); }
  else if (cls === 'mage') { sfx.frost(); ringFx(P.pos.x, P.pos.y, P.pos.z, 0.3, 5.6, '#9fe6ff', 0.5); burst(P.pos, '#cdeeff', 20); allTargets().forEach(m => { if (Math.hypot(m.o.position.x - P.pos.x, m.o.position.z - P.pos.z) - m.r < 5.6 && Math.abs(m.o.position.y - P.pos.y) < 2.5) { hitMonster(m, 45, P.pos, 0.5); m.slow = 3; } }); }
  else if (cls === 'rogue') { aimAssist(12); sfx.throw(); setTimeout(sfx.throw, 60); for (let i = -3; i <= 3; i++) { const a = P.rot + i * 0.2; shoot({ pos: handPos(), dir: new V3(Math.sin(a), 0, Math.cos(a)), spd: 20, dmg: 16, r: 0.32, col: '#b8c4d6', kind: 'star', life: 0.65, spin: true }); } }
  else { aimAssist(20); [0, 130, 260].forEach(ms => setTimeout(() => { if (mode !== 'play') return; sfx.arrow(); P.atkT = 0.2; shoot({ pos: handPos(), dir: new V3(Math.sin(P.rot), 0, Math.cos(P.rot)), spd: 32, dmg: 40, r: 0.38, pierce: 99, col: '#ffe08a', kind: 'arrow', life: 0.8 }); }, ms)); }
}
function jump() { if (mode !== 'play' || P.air) return; P.vy = P.buff.jump > 0 ? 12.5 : 8.4; P.air = true; sfx.jump(); }
function hitMonster(m, dmg, from, kb = 0.6) {
  if (!m.alive) return; const big = P.buff.power > 0;
  dmg = Math.round(dmg * (big ? 1.5 : 1) * (0.9 + Math.random() * 0.2)); m.hp -= dmg; m.aggro = true; m.hitT = 0.14;
  popNum(new V3(m.o.position.x, m.o.position.y + (m.boss ? 7 : 2.8), m.o.position.z), dmg, m.boss ? '#ffd23a' : big ? '#ffb020' : '#ffffff');
  sfx.mhit();
  if (!m.boss && kb && !(m.atk > 0)) { const dx = m.o.position.x - from.x, dz = m.o.position.z - from.z, l = Math.hypot(dx, dz) || 1; moveCircle(m.o.position, dx / l * kb, dz / l * kb, m.r, 0, true); }
  if (m.boss) bossBar();
  if (m.hp <= 0) killMonster(m);
}
function killMonster(m) {
  m.alive = false; burst(m.o.position, m.boss ? '#ff6a3a' : '#c0392b', m.boss ? 70 : 22); sfx.die(); root.remove(m.o); if (m.bar) root.remove(m.bar);
  if (m.boss) { bossBar(); teleClear(); eproj.forEach(p => root.remove(p.m)); eproj.length = 0; L.monsters.filter(x => x.summon && x.alive).forEach(killMonster); refreshMap(); return setTimeout(victory, 1500); }
  if (!m.summon) run.kills++;
  if (Math.random() < 0.18) dropCandy(m.o.position);
  if (!m.summon) { checkGate(m.zone); updateSigns(); refreshMap(); hud(); }
}
function dropCandy(p) { const g = new THREE.Group(); g.position.set(p.x, p.y + 0.5, p.z); root.add(g); mesh(new THREE.TorusGeometry(0.18, 0.07, 5, 10), new THREE.MeshBasicMaterial({ color: '#ff6a8a' }), 0, 0, 0, g); mesh(new THREE.SphereGeometry(0.12, 6, 4), new THREE.MeshBasicMaterial({ color: '#fff' }), 0, 0, 0, g); L.pickups.push({ g, x: p.x, z: p.z, y: p.y }); }
function hurtPlayer(dmg) {
  if (P.inv > 0 || mode !== 'play') return;
  if (P.buff.shield > 0) dmg *= 0.5; dmg = Math.round(dmg); P.hp -= dmg; P.inv = 0.75; shake = 0.3;
  redFlash(); sfx.hurt(); popNum(new V3(P.pos.x, P.pos.y + 1.9, P.pos.z), '-' + dmg, '#ff5a5a'); player.userData.flinch = 0.35; hud();
  if (P.hp <= 0) die();
}
function die() {
  run.deaths++; mode = 'msg'; hold.atk = false; P.hp = 0; hud();
  modal('<h2>앗, 쓰러졌어요</h2><p>체력이 모두 사라졌어요. 마지막으로 들어온 층의 입구에서 다시 시작해요. 이미 물리친 몬스터와 연 보물은 그대로예요.</p><p style="font-size:15px">팁: 회복 물약은 아이템 버튼으로 써요. 보스의 빨간 원 공격은 점프로 피할 수 있어요.</p>', [{ t: '다시 출발', cls: 'red', f: () => {
    P.hp = P.max; P.pos.copy(L.check); P.rot = L.checkRot; yaw = P.rot + Math.PI; P.vel.set(0, 0, 0); P.vy = 0; P.air = false; P.inv = 2;
    eproj.forEach(p => root.remove(p.m)); eproj.length = 0; teleClear();
    const b = L.boss; if (b && b.alive) { b.hp = b.max; b.o.position.copy(b.home); b.act = null; b.next = 3; b.atk = 0; resetPose(b); L.monsters.filter(x => x.summon && x.alive).forEach(x => { x.alive = false; root.remove(x.o); root.remove(x.bar); }); }
    L.monsters.forEach(m => { if (m.alive && Math.hypot(m.o.position.x - P.pos.x, m.o.position.z - P.pos.z) < 8) { m.o.position.copy(m.home); m.aggro = false; } });
    show(null); mode = 'play'; show(null); hud(); bossBar(); } }]);
}

/* ---------- 몬스터 공격 모션 ---------- */
const ATK = { cookie: 'swing', muffin: 'burn', soldier: 'swing', robot: 'slam', mimic: 'bite', snake: 'bite', bat: 'dive', shade: 'dive', slime: 'slam', iceKnight: 'swing', sootSprite: 'dive', crow: 'peck', ghostCookie: 'dive', candySpider: 'peck', evilElf: 'swing', snowHorror: 'slam', teddy: 'swing', jackBox: 'slam', ornament: 'dive', shadowSanta: 'swing' };
function monsterAttackAnim(m, k) {
  const u = m.o.userData, b = u.b, hit = Math.sin(Math.min(1, k * 1.25) * Math.PI), style = m.boss ? 'boss' : ATK[m.kind] || 'swing';
  b.position.z = hit * (m.boss ? 1.2 : 0.8);
  if (style === 'bite') { if (u.jaw) u.jaw.rotation.x = (u.jawBase || 0) - Math.abs(Math.sin(k * Math.PI * 3)) * 0.9; b.position.y = hit * 0.3; }
  else if (style === 'swing') { b.rotation.x = hit * 0.5; if (u.hand) u.hand.rotation.x = (u.handBase || 0) - hit * 2.2; }
  else if (style === 'dive') { b.position.y = 0.35 + Math.sin(k * Math.PI) * 0.9 - hit * 0.6; b.rotation.x = hit * 0.9; }
  else if (style === 'slam') { b.position.y = Math.sin(Math.min(1, k * 1.4) * Math.PI) * 1.1; b.scale.set(1 + hit * 0.15, 1 - (k > 0.65 ? (1 - k) * 0.9 : 0), 1 + hit * 0.15); }
  else if (style === 'burn') { if (u.flame) u.flame.scale.set(1 + hit * 2, 1 + hit * 3, 1 + hit * 2); b.rotation.x = hit * 0.4; }
  else if (style === 'peck') { b.rotation.x = Math.abs(Math.sin(k * Math.PI * 3)) * 0.9; b.position.y = hit * 0.4; }
  else { (u.arms || []).forEach(a => a.rotation.x = -hit * 2.4); b.rotation.x = hit * 0.25; if (u.flame) u.flame.scale.setScalar(1 + hit); }
}
function resetPose(m) { const u = m.o.userData, b = u.b; b.position.set(0, 0, 0); b.rotation.set(0, 0, 0); b.scale.set(1, 1, 1); if (u.jaw) u.jaw.rotation.x = u.jawBase || 0; if (u.hand) u.hand.rotation.x = u.handBase || 0; if (u.flame) u.flame.scale.set(1, 1, 1); }

/* ---------- 몬스터 길찾기 (미로 칸 단위) ---------- */
const nbr = (i, j) => [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]];
const goalV = new V3();
function pathGoal(m) {
  const mz = mazeOf(m.area); if (!mz) return P.pos;
  const pc = mz.cell(P.pos.x, P.pos.z), mc = mz.cell(m.o.position.x, m.o.position.z);
  if (!pc || !mc || (pc[0] === mc[0] && pc[1] === mc[1])) return P.pos;
  const key = pc[0] + ',' + pc[1]; if (mz.flowKey !== key) { mz.flowKey = key; mz.flow = mazeDist(mz, pc[0], pc[1]); }
  let best = null; for (const [a, b] of nbr(mc[0], mc[1])) if (mz.pass(mc[0], mc[1], a, b) && (!best || mz.flow[a][b] < mz.flow[best[0]][best[1]])) best = [a, b];
  if (!best) return P.pos;
  // 칸 가운데 줄을 따라 움직여야 모서리 장애물에 걸리지 않음
  const p = m.o.position, [i, j] = mc, off = best[0] !== i ? Math.abs(p.z - mz.cz(j)) : Math.abs(p.x - mz.cx(i));
  if (off > 0.25) return goalV.set(best[0] !== i ? p.x + Math.sign(mz.cx(best[0]) - p.x) * 0.15 : mz.cx(i), 0, best[0] !== i ? mz.cz(j) : p.z + Math.sign(mz.cz(best[1]) - p.z) * 0.15);
  return goalV.set(mz.cx(best[0]), 0, mz.cz(best[1]));
}
const areaAt = (x, z) => (L.areas.find(a => a.test(z, x)) || L.areas[0]).id;
function mobTick(m, dt) {
  const o = m.o, u = o.userData, p = o.position;
  const dx = P.pos.x - p.x, dz = P.pos.z - p.z, dist = Math.hypot(dx, dz), near = dist < 34;
  o.visible = near; m.bar.visible = near && m.hp < m.max;
  if (!near) return;
  m.cool -= dt; m.slow = Math.max(0, m.slow - dt);
  if (m.hitT > 0) { m.hitT -= dt; u.b.scale.setScalar(1 + m.hitT * 1.2); if (m.hitT <= 0) u.b.scale.set(1, 1, 1); }
  if (!(m.atk > 0)) { // 걷는 모양
    if (u.walk === 'hop') { u.b.position.y = Math.abs(Math.sin(time * 6 + m.phase)) * 0.35; if (u.flame) u.flame.scale.set(1 + Math.sin(time * 17 + m.phase) * 0.15, 1 + Math.sin(time * 23 + m.phase) * 0.25, 1); }
    else if (u.walk === 'float') { u.b.position.y = 0.35 + Math.sin(time * 2.4 + m.phase) * 0.18; if (u.wings) u.wings.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * (0.3 + Math.sin(time * 14 + m.phase) * 0.5)); }
    else u.b.rotation.z = Math.sin(time * 6 + m.phase) * 0.12;
  }
  if (mode !== 'play') return;
  const same = curArea === m.area || (curArea === 'st' && m.area === 'z1' && P.pos.y < 0.9);
  if (same && dist < (m.aggro ? 24 : 11)) m.aggro = true; if (!same) m.aggro = false;
  if (same && dist < 12) bgmDanger = Math.max(bgmDanger, 1 - dist / 12);
  const reach = m.r + 0.3 + 1.25;
  if (m.atk > 0) {
    m.atk -= dt; const k = 1 - m.atk / 0.8; monsterAttackAnim(m, k);
    if (!m.struck && k >= 0.5) { m.struck = true;
      if (m.K.t === 'melee') { if (dist < reach + 0.4 && Math.abs(P.pos.y - p.y) < 1.1) hurtPlayer(m.dmg); }
      else { sfx.shoot(); const d = new V3(dx, 0, dz).normalize(); shoot({ enemy: true, pos: new V3(p.x + d.x * 1.2, p.y + 0.95, p.z + d.z * 1.2), dir: d, spd: 9, dmg: Math.round(m.dmg * 0.8), r: 0.35, col: m.K.col, kind: 'ball', life: 2.2 }); }
    }
    if (m.atk <= 0) { resetPose(m); m.cool = m.K.t === 'ranged' ? 2.0 + Math.random() * 1.2 : 1.2 + Math.random() * 0.8; }
    o.rotation.y = Math.atan2(dx, dz);
    return;
  }
  let goal = null, sp = 0.9;
  if (m.aggro) {
    sp = m.K.spd * (m.slow > 0 ? 0.5 : 1);
    m.losT -= dt; if (m.losT <= 0) { m.losT = 0.3; m.los = los(p, P.pos, p.y + 1); }
    if (m.K.t === 'ranged') {
      if (m.cool <= 0 && dist < 11 && m.los) { m.atk = 0.8; m.struck = false; }
      else if (dist > 6 || !m.los) goal = pathGoal(m);
    } else {
      if (dist < reach && m.cool <= 0 && Math.abs(P.pos.y - p.y) < 1.4) { m.atk = 0.8; m.struck = false; }
      else if (dist > reach * 0.92) goal = pathGoal(m);
    }
  } else {
    m.t -= dt; if (m.t <= 0 || Math.hypot(p.x - m.target.x, p.z - m.target.z) < 0.4) { m.t = 2 + Math.random() * 2; m.target.set(m.home.x + (Math.random() - 0.5) * 4, 0, m.home.z + (Math.random() - 0.5) * 4); }
    goal = m.target;
  }
  if (goal) {
    const gx = goal.x - p.x, gz = goal.z - p.z, gl = Math.hypot(gx, gz), k = slowAt(p.x, p.z), onIce = (L.areas.find(a => a.id === m.area) || {}).ice;
    const wx = gl > 0.05 ? gx / gl * sp * k : 0, wz = gl > 0.05 ? gz / gl * sp * k : 0;
    if (onIce) { m.vel.x += (wx - m.vel.x) * Math.min(1, dt * 1.5); m.vel.z += (wz - m.vel.z) * Math.min(1, dt * 1.5); } else m.vel.set(wx, 0, wz);
    const ox = p.x, oz = p.z; moveCircle(p, m.vel.x * dt, m.vel.z * dt, m.r, 0, true);
    for (const q of L.push) if (p.x > q.x1 && p.x < q.x2 && p.z > q.z1 && p.z < q.z2) moveCircle(p, q.vx * 0.8 * dt, q.vz * 0.8 * dt, m.r, 0, true);
    if (areaAt(p.x, p.z) !== m.area) { p.x = ox; p.z = oz; }
    p.y = groundAt(p.x, p.z);
    if (gl > 0.05) { let dr = Math.atan2(gx, gz) - o.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); o.rotation.y += dr * Math.min(1, dt * 8); if (u.lL) { const s = Math.sin(time * 10 + m.phase) * 0.6; u.lL.rotation.x = s; u.lR.rotation.x = -s; } }
  } else if (m.aggro) o.rotation.y = Math.atan2(dx, dz);
}

/* ---------- 보스 ---------- */
function bossTick(m, dt) {
  const o = m.o, u = o.userData, p = o.position;
  if (!(m.atk > 0)) { u.b.position.y = Math.abs(Math.sin(time * 1.6)) * 0.12 + (u.hover || 0); (u.arms || []).forEach((a, i) => a.rotation.x = Math.sin(time * 2 + i * 3) * 0.4); if (u.flame) u.flame.scale.y = 1 + Math.sin(time * 20) * 0.2; if (u.wings) u.wings.forEach((w, i) => w.rotation.z = (i ? -1 : 1) * (0.2 + Math.sin(time * 5) * 0.35)); }
  if (u.spin) u.spin.rotation.y += dt * (m.act ? 8 : 1.4);
  if (m.hitT > 0) { m.hitT -= dt; u.b.scale.setScalar(1 + m.hitT * 0.5); if (m.hitT <= 0) u.b.scale.set(1, 1, 1); }
  if (L.bossLight) L.bossLight.intensity = 0.8 + Math.sin(time * 3) * 0.4;
  if (mode !== 'play' || curArea !== 'boss') return;
  if (!m.awake) { m.awake = true; sfx.roar(); shake = 0.5; toast(`${josa(m.name, '이', '가')} 깨어났어요!<br><small style="font-size:.6em">빨간 원이 보이면 피하거나 점프하세요</small>`, 2600); bossBar(); }
  bgmDanger = 1;
  const dx = P.pos.x - p.x, dz = P.pos.z - p.z, dist = Math.hypot(dx, dz), fast = m.hp < m.max * 0.5 ? 1.35 : 1;
  if (fast > 1 && !m.angry) { m.angry = true; sfx.roar(); shake = 0.5; toast(`${josa(m.name, '이', '가')} 화가 났어요! 더 빨라져요`, 2200); }
  m.summonT -= dt;
  const A = m.act;
  if (A) {
    A.t += dt * fast; const k = Math.min(1, A.t / A.dur);
    if (A.type === 'swipe') { m.atk = 1; monsterAttackAnim(m, k); o.rotation.y = Math.atan2(dx, dz); if (!A.done && k > 0.55) { A.done = true; sfx.boom(); shake = 0.25; ringFx(p.x, p.y, p.z, m.r, m.r + 3, '#ff6040', 0.3); if (dist < m.r + 3.0) hurtPlayer(m.dmg * 0.85); } }
    else if (A.type === 'volley') { m.atk = 1; monsterAttackAnim(m, k * 0.6); o.rotation.y = Math.atan2(dx, dz); if (!A.done && k > 0.6) { A.done = true; sfx.shoot(); const n = m.angry ? 14 : 7, base = Math.atan2(dx, dz); for (let i = 0; i < n; i++) { const a = m.angry ? base + i / n * Math.PI * 2 : base + (i - (n - 1) / 2) * 0.22; const d = new V3(Math.sin(a), 0, Math.cos(a)); shoot({ enemy: true, pos: new V3(p.x + d.x * 2.4, p.y + 0.95, p.z + d.z * 2.4), dir: d, spd: 8, dmg: m.dmg * 0.55, r: 0.45, col: '#ff7a3a', kind: 'ball', life: 3.5 }); } } }
    else if (A.type === 'charge') {
      if (A.t < 0.8) { o.rotation.y = Math.atan2(dx, dz); A.dir = new V3(dx, 0, dz).normalize(); u.b.position.x = Math.sin(time * 60) * 0.12; }
      else { u.b.position.x = 0; const b = moveCircle(p, A.dir.x * 13 * dt * fast, A.dir.z * 13 * dt * fast, m.r * 0.9, 0, true); p.y = groundAt(p.x, p.z); if (!A.hit && dist < m.r + 0.6) { A.hit = true; hurtPlayer(m.dmg * 1.1); } if (b.bx || b.bz) { A.t = A.dur; sfx.boom(); shake = 0.4; } }
    }
    else if (A.type === 'summon') { if (!A.done && k > 0.5) { A.done = true; sfx.roar(); const z = L.zones[1]; for (let i = 0; i < 2; i++) { const a = Math.random() * 6.28, ks = [z.kind, ...(z.mix || [])], sm = addMob(z, p.x + Math.sin(a) * 5, p.z + Math.cos(a) * 5, 'boss', ks[Math.floor(Math.random() * ks.length)]); sm.summon = true; sm.aggro = true; sm.hp = sm.max = Math.round(sm.max * 0.7); burst(sm.o.position, '#8a3aff', 14); } } }
    if (k >= 1) { m.act = null; m.atk = 0; resetPose(m); m.next = (m.angry ? 1.0 : 1.6) + Math.random() * 1.0; }
    return;
  }
  o.rotation.y = Math.atan2(dx, dz);
  if (dist > m.r + 2) { moveCircle(p, dx / dist * 1.8 * fast * dt, dz / dist * 1.8 * fast * dt, m.r * 0.9, 0, true); p.y = groundAt(p.x, p.z); }
  m.next -= dt * fast;
  if (m.next <= 0) {
    const sums = L.monsters.filter(x => x.summon && x.alive).length;
    let type; if (dist < m.r + 3) type = 'swipe'; else if (m.angry && m.summonT <= 0 && sums < 3) { type = 'summon'; m.summonT = 18; } else type = ['slam', 'volley', 'charge', 'slam'][Math.floor(Math.random() * 4)];
    if (type === 'slam') { sfx.warn(); const n = m.angry ? 2 : 1; for (let i = 0; i < n; i++) setTimeout(() => { if (!m.alive || mode !== 'play' && mode !== 'quiz') return; tele(P.pos.x, groundAt(P.pos.x, P.pos.z), P.pos.z, 3.2, 1.15, t => { sfx.boom(); shake = 0.45; burst(new V3(t.x, Y2, t.z), '#6a4a3a', 12); const air = P.pos.y - groundAt(P.pos.x, P.pos.z) > 0.35; if (Math.hypot(P.pos.x - t.x, P.pos.z - t.z) < t.r && !air) hurtPlayer(m.dmg); else if (air && Math.hypot(P.pos.x - t.x, P.pos.z - t.z) < t.r && !S.jumpTip) { S.jumpTip = 1; toast('점프로 피했어요!', 1200); } }); }, i * 650); m.next = 2.2 + (m.angry ? 0.4 : 0); }
    else m.act = { type, t: 0, dur: { swipe: 0.9, volley: 0.9, charge: 1.6, summon: 1.0 }[type] };
  }
}

/* ---------- 깜짝 효과 (중간보다 살짝 약하게) ---------- */
let scareObj = null;
let blackT = 0;
const scareState = { area: '', inT: 0, since: 0, count: {} };
function resetScares() { scareState.area = ''; scareState.inT = 0; scareState.since = 25; scareState.count = {}; }
function doScare(kind) {
  flickT = 1.1; sfx.flicker(); setTimeout(sfx.flicker, 500);
  setTimeout(() => { if (mode === 'play') { blackT = 0.45; flickT = 0; sfx.whisper(); } }, 1100); // 손전등이 완전히 꺼짐
  setTimeout(() => {
    if (mode !== 'play' || scareObj) return; blackT = 0;
    const o = MONSTERS[kind](); camera.add(o); o.position.set(0, -1.5, -9); o.scale.setScalar(1.7); o.rotation.x = 0.15; scareObj = { o, t: 0 };
    scareLight.intensity = 4.5; sfx.scare(); shake = 0.6; scareFlash();
  }, 1550);
}
function scareFlash() {
  const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:11;pointer-events:none;background:radial-gradient(ellipse at center,rgba(0,0,0,0) 25%,rgba(120,0,0,.75) 70%,rgba(0,0,0,.95));transition:opacity .9s';
  document.body.appendChild(d); setTimeout(() => d.style.opacity = '0', 500); setTimeout(() => d.remove(), 1500);
  if (navigator.vibrate) try { navigator.vibrate([90, 40, 160]); } catch (e) {}
}
function scareTick(dt) {
  if (blackT > 0) blackT -= dt;
  if (scareObj) { const s = scareObj, k = s.t += dt; // 멀리서 얼굴 앞까지 확 달려듦 → 덜덜 떨다가 사라짐
    s.o.position.z = k < 0.13 ? -9 + k / 0.13 * 6.8 : -2.2 + Math.sin(k * 9) * 0.08; s.o.position.x = Math.sin(k * 55) * 0.06 * (k < 0.8 ? 1 : 0);
    s.o.position.y = -1.5 + Math.sin(k * 47) * 0.05; s.o.scale.setScalar(k < 0.85 ? 1.7 : Math.max(0.01, 1.7 - (k - 0.85) * 9));
    scareLight.intensity = 3 + Math.random() * 3;
    if (k > 1.05) { camera.remove(s.o); scareObj = null; scareLight.intensity = 0; } }
  // 정해진 곳이 아니라 확률로: 층에 들어오고 20초 뒤부터, 직전 깜짝 효과와 40초 이상 떨어져서, 층마다 최대 3번
  return; // 깜짝 효과는 Kay 요청으로 없앰
  const st = scareState; if (st.area !== curArea) { st.area = curArea; st.inT = 0; if (!st.count[curArea]) st.count[curArea] = 0; }
  st.inT += dt; st.since += dt;
  if (st.inT < 20 || st.since < 40 || st.count[curArea] >= 3 || scareObj || blackT > 0 || flickT > 0) return;
  if (L.monsters.some(m => m.alive && Math.hypot(m.o.position.x - P.pos.x, m.o.position.z - P.pos.z) < 8)) return; // 싸우는 중엔 안 나옴
  if (Math.random() < dt * 0.025) { st.since = 0; st.count[curArea]++; const z = L.zones.find(z => z.id === curArea) || L.zones[0], ks = [z.kind, ...(z.mix || [])]; doScare(ks[Math.floor(Math.random() * ks.length)]); }
}

/* ---------- 엔티티: 정해진 때에 나타나 쫓아옴 (한 번에 하나만) ---------- */
const ENT_INFO = {
  smiler: { name: '스마일러', where: '모든 백룸', when: '한 층에서 수학 문제를 2개쯤 풀면(또는 2분 반쯤 지나면) 천장 전등이 깜빡이다 모두 꺼지고, 손전등이 켜진 뒤 3~4초 후에 나타나요.', look: '어둠 속에 떠 있는 비스듬한 하얀 눈과 귀까지 찢어진 이빨 가득한 웃음. 몸은 그림자라서 잘 안 보여요.', act: '15~20초 동안 쫓아오다 사라지고, 그때 천장 전등이 한 번에 탁 켜져요.', tip: '멈추지 말고 달려요. 다른 층으로 도망가도 사라져요.', danger: '잡히면 던전 입구로' },
  hound: { name: '하운드', where: '모든 백룸', when: '열쇠 상자를 열어 열쇠를 얻으면, 멀리서 울부짖는 소리와 함께 나타나요.', look: '네 발로 기어 다니는 창백한 사람 모양. 긴 검은 머리카락이 얼굴을 덮고 있어요.', act: '빠르게 기어서 그 층을 나갈 때까지 계속 쫓아와요.', tip: '열쇠를 얻으면 바로 출구 문으로 달려요. 다른 층으로 가면 따라오지 못해요.', danger: '잡히면 던전 입구로' },
  partygoer: { name: '파티고어', where: '모든 백룸', when: '수학 문제를 틀리면(수학 없이 플레이할 때는 빈 상자를 열면) 가끔 "빵!" 하는 소리와 함께 나타나요.', look: '노란 몸에 고깔모자를 쓰고 빨간 풍선을 든, 크게 그린 웃는 얼굴.', act: '성큼성큼 걸어서 14초 동안 따라와요.', tip: '다른 엔티티보다는 조금 느려요. 모퉁이를 돌며 피해요.', danger: '잡히면 던전 입구로' },
  deathmoth: { name: '데스모스', where: '모든 백룸', when: '한 자리에 12초 넘게 가만히 서 있으면 날개 소리와 함께 날아와요.', look: '사람만 한 나방. 날개에 커다란 눈알 무늬가 있어요.', act: '아주 빠르게 날아와 8초 동안 쫓아와요.', tip: '백룸에서는 한곳에 오래 서 있지 말아요.', danger: '잡히면 던전 입구로' },
  bacteria: { name: '박테리아', where: '모든 백룸', when: '한 층에서 80초 넘게 헤매면, 무언가 꺾이는 듯한 딱딱 소리와 함께 복도 끝에서 나타나요.', look: '구불구불한 검은 철사로 만든 것 같은 키 크고 마른 몸. 관절마다 철사가 매듭처럼 감겨 있고, 머리는 구겨진 검은 덩어리예요. 얼굴이 없고, 팔이 바닥까지 늘어져 있어요.', act: '몸을 딱딱 꺾으며 아주 빠르게 10초 동안 쫓아와요.', tip: '층에 들어가면 열쇠 상자부터 빨리 찾아요. 지도 조각이 있으면 써요.', danger: '잡히면 던전 입구로' },
  scp173: { name: 'SCP-173', where: '모든 백룸', when: '한 층에 45초 넘게 있으면 가끔, 어느새 복도 끝에 조각상이 서 있어요.', look: '콘크리트와 철근으로 만든 조각상. 빨간색과 초록색 스프레이로 얼굴이 칠해져 있어요.', act: '눈으로 보고 있으면 절대 움직이지 않아요. 고개를 돌리면 엄청 빠르게 다가와요. 25초 뒤에 사라져요.', tip: '계속 쳐다보면서 뒷걸음질해요! 등을 보이면 안 돼요.', danger: '잡히면 던전 입구로' },
  scp096: { name: 'SCP-096', where: '모든 백룸의 2층', when: '2층을 조용히 돌아다녀요. 얼굴을 똑바로 보면 비명을 지르며 화가 나요.', look: '아주 키 크고 마른 창백한 사람. 팔이 무릎 아래까지 내려오고 입이 길게 벌어져 있어요.', act: '얼굴을 본 사람을 20초 동안 아주 빠르게 쫓아와요.', tip: '2층에서는 하얗고 키 큰 사람이 보이면 얼굴을 보지 말고 고개를 돌려요.', danger: '잡히면 던전 입구로' },
  faceling: { name: '페이스링', where: '3번 백룸 (빈 사무실, 낡은 호텔)', when: '언제나 조용히 돌아다녀요.', look: '양복을 입은 사람인데 얼굴에 눈, 코, 입이 없어요.', act: '공격하지 않아요. 가까이 가면 스르르 사라져요.', tip: '무서워 보여도 괜찮아요.', danger: '안전해요' }
};
function glitchSnd() { for (let i = 0; i < 6; i++) tone(200 + Math.random() * 1800, i * 0.025, 0.03, 'square', 0.035); hit(0, 0.12, 0.12, 'highpass', 3000, 0.7); }
function screenGlitch(dur = 140) { // 화면이 잠깐 찢어지고 색이 갈라짐
  const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:11;pointer-events:none;mix-blend-mode:screen';
  for (let i = 0; i < 6; i++) { const b = document.createElement('div'), y = Math.random() * 100, h = 1 + Math.random() * 6; b.style.cssText = `position:absolute;left:${(Math.random() - 0.5) * 20}%;right:0;top:${y}%;height:${h}%;background:${['rgba(255,0,40,.35)', 'rgba(0,220,255,.35)', 'rgba(255,255,255,.25)'][i % 3]}`; d.appendChild(b); }
  document.body.appendChild(d); view.style.transform = `translateX(${(Math.random() - 0.5) * 16}px)`; setTimeout(() => { d.remove(); view.style.transform = ''; }, dur);
}
function seeEnt(k) { if (!S.seenEnt.includes(k)) { S.seenEnt.push(k); persist(); toast(`📖 도감에 <b>${ENT_INFO[k].name}</b>이(가) 기록됐어요`, 2200); } }
const SM = { phase: 'idle', t: 0, area: '', done: {}, tries: {}, armT: -1, floorT: 0, torch: false };
let CH = null, EF = {}, idleT = 0, faces = [];
let entCool = 0, S96 = null; // 엔티티가 겹치지 않게: 한 엔티티가 끝나면 25초 쉬는 시간
const entBusy = () => SM.phase !== 'idle' || !!CH || entCool > 0 || !!(S96 && S96.phase === 'rage');
function smReset() {
  if (CH) { (CH.cam ? camera : root).remove(CH.o); CH = null; } faces.forEach(f => root.remove(f.o)); faces = []; if (S96) { root.remove(S96.o); S96 = null; } entCool = 0;
  Object.assign(SM, { phase: 'idle', t: 0, area: '', done: {}, tries: {}, armT: -1, floorT: 0, torch: false, skip: {} }); EF = { hound: {}, party: {}, moth: {}, bact: {}, bt: {}, s173: {}, t173: {} }; idleT = 0;
}
const DARK = true; // 모든 백룸을 어둡게 (손전등 늘 켬). false면 예전처럼 밝음
function smLights(on, k = 1) { // on=false면 모든 불을 끔. DARK면 켜진 상태도 어두운 기본 밝기
  const T = L.look || {}, dk = on && DARK;
  (L.fluoros || []).forEach(im => im.visible = on && !DARK);
  (L.ceils || []).forEach(c => c.m.color.copy(c.col).multiplyScalar(on ? (DARK ? 0.08 : 1) : 0.02));
  (L.lampL || []).forEach(l => l.intensity = on ? (DARK ? 0.14 : 0.7) : 0);
  // 벽·바닥이 스스로 빛나는 정도(emissive)도 같이 줄여야 진짜 어두워짐
  if (!L.emMats) { L.emMats = new Set(); root.traverse(o => { const m = o.isMesh && o.material; if (m && m.emissive && !Array.isArray(m)) { if (!m.userData.em0) m.userData.em0 = m.emissive.clone(); const e = m.userData.em0; if (Math.max(e.r, e.g, e.b) > 0 && Math.max(e.r, e.g, e.b) < 0.4) L.emMats.add(m); } }); }
  if (!L.ptL) { L.ptL = []; root.traverse(o => { if (o.isPointLight && !(L.lampL || []).includes(o)) { o.userData.i0 = o.intensity; L.ptL.push(o); } }); }
  L.ptL.forEach(l => { const f = L.flick.find(f => f.l === l), b = l.userData.i0 * (on ? (DARK ? 0.14 : 1) : 0); if (f) f.base = b; else l.intensity = b; });
  const ek = on ? (DARK ? 0.045 : 1) : 0.04; L.emMats.forEach(m => m.emissive.copy(m.userData.em0).multiplyScalar(ek));
  hemi.intensity = on ? (DARK ? 0.07 : 1.05) * k : 0.035; moon.intensity = on ? (DARK ? 0.02 : 0.35) * k : 0;
  const fc = dk ? new THREE.Color(T.fog || '#888888').multiplyScalar(0.04) : on ? new THREE.Color(T.fog || '#888888') : new THREE.Color('#000000');
  scene.background.copy(fc); scene.fog.color.copy(fc); scene.fog.near = dk ? 2 : on ? 18 : 2; scene.fog.far = dk ? 21 : on ? 75 : 17;
}
function spawnCell(mz, want) {
  const pc = mz.cell(P.pos.x, P.pos.z); if (!pc) return null; const d = mazeDist(mz, pc[0], pc[1]); let best = null, bs = 1e9;
  for (let i = 0; i < mz.nx; i++) for (let j = 0; j < mz.nz; j++) { if (d[i][j] > 60) continue; const s = Math.abs(d[i][j] - want) + Math.random() * 0.8; if (d[i][j] >= Math.min(want, 3) && s < bs) { bs = s; best = [i, j]; } }
  return best;
}
function startChase(kind, want, spdK, dur, area, pos) {
  const mz = mazeOf(area), c = mz && (pos ? [0, 0] : spawnCell(mz, want)); if (!c) return false;
  const o = kind === 'smiler' ? makeSmiler() : ENT_MODEL[kind](); if (pos) o.position.copy(pos); else o.position.set(mz.cx(c[0]), mz.y, mz.cz(c[1])); root.add(o);
  CH = { kind, o, area, t: 0, dur, k: spdK, speed: CLASSES[cls].speed * spdK, beatT: 0 }; seeEnt(kind); return true;
}
function endChase() { if (!CH) return; const c = CH; CH = null; entCool = 25; root.remove(c.o); burst(c.o.position, '#222', 10); if (c.kind === 'smiler') { SM.done[SM.area] = true; SM.phase = 'fade'; SM.t = 0; } }
function animEnt(o, moving, spd) {
  const u = o.userData;
  if (u.legs) u.legs.forEach((l, i) => l.rotation.x = moving ? Math.sin(time * spd * 2.4 + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI / 2 : 0)) * 0.6 : 0);
  if (u.wings) { const f = Math.sin(time * 18) * 0.6; u.wings[0].rotation.z = -0.45 + f; u.wings[1].rotation.z = 0.45 - f; u.fly.position.y = 2.0 + Math.sin(time * 4) * 0.25; }
  if (u.head && u.gait === 'crawl') u.head.rotation.z = Math.sin(time * 7) * 0.15;
  if (u.hairs) u.hairs.forEach(h => { const w = moving ? 1 : 0.4; h.rotation.z = h.userData.rz + Math.sin(time * 6 + h.userData.ph) * 0.18 * w; h.rotation.x = Math.sin(time * 4.3 + h.userData.ph * 1.7) * 0.22 * w + (moving ? 0.15 : 0); }); // 머리카락이 흔들림
  if (u.jerk) { if (Math.random() < 0.08) { u.head.rotation.set((Math.random() - 0.5) * 0.9, (Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 1.2); o.children[0].rotation.z = (Math.random() - 0.5) * 0.25; } } // 딱딱 꺾이는 움직임
  if (u.bob) u.bob.position.y = 1.3 + Math.abs(Math.sin(time * spd * 1.2)) * 0.08;
  if (u.face && o.userData.head && !u.gait) { u.head.position.y = 1.75 + Math.sin(time * 2.2) * 0.12; if (glitchTick(o, 0.016) && o.parent === root && CH && CH.o === o) { glitchSnd(); if (Math.random() < 0.5) screenGlitch(); } }
}
function chaseTick(dt) {
  const c = CH; if (!c || mode !== 'play') return; c.t += dt;
  if (c.gone > 0) { c.gone -= dt; if (c.gone <= 0) entReturn(c); if (c.t > c.dur || (curArea !== c.area && c.t > 2 && c.gone <= 0)) endChase(); return; } // 부적·십자가로 봉인된 동안
  const o = c.o, p = o.position, dx = P.pos.x - p.x, dz = P.pos.z - p.z, dist = Math.hypot(dx, dz);
  if (c.dormant) { // 봉인이 풀린 뒤: 다시 마주칠 때까지 제자리에서 기다림 (쫓지 않음)
    c.t -= dt;
    if (curArea === c.area && dist < 7 && Math.abs(P.pos.y - p.y) < 1.6) { c.dormant = false; c.speed = CLASSES[cls].speed * c.k * 0.85; shake = 0.25; noise(0, 0.5, 0.14, 300, 'lowpass', 90); toast(`😱 ${ENT_INFO[c.kind] ? ENT_INFO[c.kind].name : '엔티티'}와(과) 다시 마주쳤어요! 도망쳐요!`, 2000); }
    else { if (curArea !== c.area && c.t > 2) endChase(); return; }
  }
  c.speed = Math.min(CLASSES[cls].speed * (c.k + 0.12), c.speed + dt * 0.08);
  const goal = (dist < 3 || curArea !== c.area) ? P.pos : pathGoal({ o, area: c.area });
  const gx = goal.x - p.x, gz = goal.z - p.z, gl = Math.hypot(gx, gz) || 1;
  let sp = c.speed;
  if (c.kind === 'scp173') { sp = looking(p, 1.0, 0.72) ? 0 : CLASSES[cls].speed * 1.4; c.scr = (c.scr || 0) - dt; if (sp > 0 && c.scr <= 0) { c.scr = 0.22; hit(0, 0.25, 0.12, 'bandpass', 380, 2, 250, 0.03); } } // 보고 있으면 멈춤, 안 보면 돌 긁히는 소리와 함께 빠르게
  if (curArea === c.area && sp > 0) moveCircle(p, gx / gl * sp * dt, gz / gl * sp * dt, 0.5, p.y, true);
  if (sp > 0) o.rotation.y = Math.atan2(dx, dz); animEnt(o, sp > 0, sp);
  bgmDanger = Math.max(bgmDanger, 1 - dist / 16);
  c.beatT -= dt; if (c.beatT <= 0) { c.beatT = 0.35 + Math.min(1, dist / 18) * 0.6; const v = 0.12 + (1 - Math.min(1, dist / 18)) * 0.2; noise(0, 0.12, v, 130); noise(0.13, 0.1, v * 0.7, 110); }
  // 엔티티마다 원래 이야기에 맞는 소리
  if (c.kind === 'smiler') { if (Math.random() < dt * 0.12) sfx.giggle(0.12); else if (Math.random() < dt * 0.06) sfx.whisper(); } // 조용히 키득
  if (c.kind === 'deathmoth') { if (Math.random() < dt * 1.5) sfx.flutter(); if (Math.random() < dt * 0.3) sfx.buzz(0.8, 0.12); } // 붕붕 파닥
  if (c.kind === 'hound') { if (Math.random() < dt * 0.3) sfx.growl(0.15); else if (Math.random() < dt * 0.05) sfx.howl(0.14); } // 으르렁, 가끔 울부짖음
  if (c.kind === 'partygoer') { c.vt = (c.vt === undefined ? 3 : c.vt) - dt; if (c.vt <= 0) { c.vt = 4 + Math.random() * 2; sfx.partyVoice(0.28); } else if (Math.random() < dt * 0.1) sfx.partyLaugh(0.12); else if (Math.random() < dt * 0.05) sfx.horn(0.05); } // 쫓아오면서 4~6초마다 "파티에 와" // 웃음, 나팔, "파티에 와"
  if (c.kind === 'bacteria' && Math.random() < dt * 0.08) sfx.roar(0.2);
  if (c.kind === 'scp096' && Math.random() < dt * 0.5) sfx.wail(0.16); // 096은 쫓는 내내 울부짖음 // 끼이익 포효
  if (c.kind === 'bacteria' && Math.random() < dt * 0.8) ping(120 + Math.random() * 100, 0, 0.05, 0.08, 60, 'square');
  if (curArea === c.area && dist < 1.65 && Math.abs(P.pos.y - p.y) < 1.5 && typeof autoSeal === 'function' && autoSeal(c)) return; // 부적·십자가 자동 봉인
  if (curArea === c.area && dist < 1.3 && Math.abs(P.pos.y - p.y) < 1.5) return catchBy(c);
  if (c.t > c.dur || (curArea !== c.area && c.t > 2)) endChase(); // 끝까지 버티거나 다른 층으로 도망치면 사라짐
}
function blackout(ms) { const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:98;background:#000;pointer-events:none'; document.body.appendChild(d); setTimeout(() => d.remove(), ms); }
const JS_D = { hound: 2.75, deathmoth: 2.2, bacteria: 1.9, scp173: 1.7, scp096: 1.5 };
const JS_Y = { smiler: -1.75, hound: -1.0, partygoer: -2.95, deathmoth: -2.3, bacteria: -2.5, scp173: -2.05, scp096: -2.35 };
function catchBy(c) { if (typeof MP !== 'undefined') { MP.caught++; MP.lastEnt = c.kind; } // 잡히면: 순간 깜깜 → 얼굴이 눈앞에 쾅
  mode = 'msg'; hold.atk = false; run.deaths++; blackout(320); sfx.jsPre();
  const o = c.o; root.remove(o); camera.add(o); c.cam = true; o.rotation.set(0, 0, 0); o.visible = false; const oy = JS_Y[c.kind] || -1.75, t0 = performance.now(); let hitDone = false;
  const lunge = () => { const k = (performance.now() - t0) / 1000 - 0.32; if (!c.cam || k > 1.25) return; requestAnimationFrame(lunge); if (k < 0) return;
    if (!hitDone) { hitDone = true; o.visible = true; sfx.jscare(c.kind); shake = 1.0; scareFlash(); screenGlitch(140); }
    if (c.kind === 'smiler') glitchTick(o, 0.016, true); if (Math.random() < 0.1) screenGlitch(70);
    o.position.set(Math.sin(k * 70) * 0.06, oy + Math.sin(k * 53) * 0.05, k < 0.09 ? -6 + k / 0.09 * (6 - (JS_D[c.kind] || 1.6)) : -(JS_D[c.kind] || 1.6) + Math.sin(k * 11) * 0.08); o.rotation.z = (Math.random() - 0.5) * 0.08; o.scale.setScalar(1 + Math.sin(k * 30) * 0.03); }; lunge(); // 멀리서 눈앞까지 쾅 달려듦
  setTimeout(() => {
    c.cam = false; camera.remove(o); o.visible = true; CH = null; entCool = 25; const wasSm = c.kind === 'smiler';
    if (wasSm) { SM.phase = 'idle'; SM.torch = false; SM.armT = -1; SM.floorT = 0; SM.tries[SM.area] = 0; }
    fade(() => { if (wasSm) smLights(true); idleT = 0; P.pos.copy(L.spawn); P.rot = L.spawnRot; yaw = P.rot + Math.PI; P.vel.set(0, 0, 0); P.vy = 0; P.air = false; curArea = ''; mode = 'play'; show(null); toast(`${ENT_INFO[c.kind].name}에게 잡혔어요!<br><small style="font-size:.65em">던전 입구에서 다시 시작해요. 찾은 열쇠는 그대로예요.</small>`, 3200); });
  }, 1550);
}
function entTrigger(kind, zid, delay = 1.5, tries = 0) { // 하운드·파티고어: 사건이 생긴 뒤 잠깐 있다가 (다른 엔티티가 있으면 끝날 때까지 기다림)
  setTimeout(() => {
    if (L.id === 'hub' || curArea !== zid) return;
    if (mode !== 'play' || entBusy()) { if (kind === 'hound' && tries < 60) entTrigger(kind, zid, 1, tries + 1); return; }
    if (kind === 'hound' && startChase('hound', 6, 1.0, 9999, zid)) { EF.hound[zid] = true; sfx.howl(); toast('🐾 멀리서 울부짖는 소리가 들려요...', 1800); }
    if (kind === 'partygoer' && startChase('partygoer', 4, 0.82, 14, zid)) { EF.party[zid] = true; sfx.party(); toast('🎈 빵! 파티고어가 나타났어요!', 1800); }
  }, delay * 1000);
}
// 플레이어가 그 위치를 보고 있나? (화면 가운데 근처 + 거리)
function looking(p, h, cone, maxD = 30) { const v = new THREE.Vector3(); camera.getWorldDirection(v); const d = new THREE.Vector3(p.x, (p.y || 0) + h, p.z).sub(camera.getWorldPosition(new THREE.Vector3())); const len = d.length(); if (len > maxD) return false; return v.dot(d.normalize()) > Math.cos(cone); }
// SCP-096: 2층을 조용히 돌아다니다 얼굴을 보면 화를 냄
function spawn096() { const mz = mazeOf('z2'); if (!mz || !run) return; const p = mz.take(); if (!p) return; const o = ENT_MODEL.scp096(); o.position.set(mz.cx(p[0]), mz.y, mz.cz(p[1])); root.add(o); S96 = { o, mz, phase: 'idle', t: 0, goal: o.position.clone(), wt: 0, sob: 2 }; }
function tick096(dt) {
  const s = S96; if (!s || mode !== 'play') return; const o = s.o, p = o.position, d = Math.hypot(P.pos.x - p.x, P.pos.z - p.z), same = curArea === 'z2' && Math.abs(P.pos.y - p.y) < 1.5;
  if (s.phase === 'idle') {
    s.wt -= dt; const mc = s.mz.cell(p.x, p.z);
    if (mc && (s.wt <= 0 || Math.hypot(s.goal.x - p.x, s.goal.z - p.z) < 0.3)) { s.wt = 4 + Math.random() * 4; const n = nbr(mc[0], mc[1]).filter(([a, b]) => s.mz.pass(mc[0], mc[1], a, b)); const q = n.length && Math.random() < 0.7 ? n[Math.floor(Math.random() * n.length)] : mc; s.goal.set(s.mz.cx(q[0]), p.y, s.mz.cz(q[1])); }
    const gx = s.goal.x - p.x, gz = s.goal.z - p.z, gl = Math.hypot(gx, gz), mv = gl > 0.1; if (mv) { moveCircle(p, gx / gl * 0.6 * dt, gz / gl * 0.6 * dt, 0.4, p.y, true); o.rotation.y = Math.atan2(gx, gz); } animEnt(o, mv, 0.8);
    if (same && d < 14) { s.sob -= dt; if (s.sob <= 0) { s.sob = 2.5 + Math.random() * 2; sfx.sob(0.1 * (1 - d / 14) + 0.03); } } // 훌쩍이는 소리
    const facing = Math.cos(o.rotation.y - Math.atan2(P.pos.x - p.x, P.pos.z - p.z)) > -0.3; // Kay: 인식 범위 조금 넓힘 // 096이 내 쪽을 보고 있고
    if (same && d < 19 && facing && looking(p, 2.38, 0.28, 19) && !entBusy()) { // 내가 얼굴을 똑바로 봄
      s.phase = 'rage'; s.t = 0; seeEnt('scp096'); sfx.wail(0.4); shake = 0.4; toast('😱 얼굴을 봤어요! SCP-096이 비명을 질러요. 도망쳐요!', 2400);
      o.userData.arms.forEach((a, i) => { a.rotation.x = -2.7; a.rotation.z = (i ? -1 : 1) * 0.5; }); o.rotation.y = Math.atan2(P.pos.x - p.x, P.pos.z - p.z); }
  } else if (s.phase === 'rage') { // 3.5초 동안 얼굴을 감싸고 비명 → 쫓아옴
    s.t += dt; o.position.x += (Math.random() - 0.5) * 0.04; if (Math.random() < dt * 1.2) sfx.wail(0.3);
    if (s.t > 3.5) { root.remove(o); S96 = null; if (!startChase('scp096', 0, 1.15, 20, 'z2', p)) entCool = 0; }
  }
}
function spawnFaces() { // 3번 백룸에서 돌아다니는 페이스링
  if (L.id !== 'd3') return;
  L.mazes.forEach(mz => { for (let k = 0; k < 4; k++) { const p = mz.take(); if (!p) break; const o = ENT_MODEL.faceling(); o.position.set(mz.cx(p[0]), mz.y, mz.cz(p[1])); root.add(o); faces.push({ o, mz, goal: o.position.clone(), t: 0, fade: 0 }); } });
}
function facesTick(dt) {
  for (let i = faces.length - 1; i >= 0; i--) {
    const f = faces[i], p = f.o.position, d = Math.hypot(P.pos.x - p.x, P.pos.z - p.z);
    if (f.fade > 0) { f.fade += dt; f.o.scale.y = Math.max(0.01, 1 - f.fade); f.o.scale.x = f.o.scale.z = 1 + f.fade * 0.5; if (f.fade > 1) { root.remove(f.o); faces.splice(i, 1); } continue; }
    if (d < 12 && Math.abs(P.pos.y - p.y) < 1.5) seeEnt('faceling');
    if (d < 3.2 && Math.abs(P.pos.y - p.y) < 1.5) { f.fade = 0.01; hit(0, 0.8, 0.06, 'bandpass', 1500, 2, 400, 0.2); continue; }
    f.t -= dt; const mc = f.mz.cell(p.x, p.z);
    if (mc && (f.t <= 0 || Math.hypot(f.goal.x - p.x, f.goal.z - p.z) < 0.3)) { f.t = 3 + Math.random() * 3; const n = nbr(mc[0], mc[1]).filter(([a, b]) => f.mz.pass(mc[0], mc[1], a, b)); const q = n.length && Math.random() < 0.7 ? n[Math.floor(Math.random() * n.length)] : mc; f.goal.set(f.mz.cx(q[0]), p.y, f.mz.cz(q[1])); }
    const gx = f.goal.x - p.x, gz = f.goal.z - p.z, gl = Math.hypot(gx, gz); const mv = gl > 0.1;
    if (mv) { moveCircle(p, gx / gl * 0.9 * dt, gz / gl * 0.9 * dt, 0.35, p.y, true); f.o.rotation.y = Math.atan2(gx, gz); }
    animEnt(f.o, mv, 1.2);
  }
}
function smTick(dt) {
  if (L.id === 'hub' || !run || !L.zones || !L.zones.length) return;
  facesTick(dt); chaseTick(dt); tick096(dt); if (mode === 'play') entCool = Math.max(0, entCool - dt);
  // SCP-173: 한 층에 오래 있으면 가끔 조각상이 나타남
  if (mode === 'play' && (curArea === 'z1' || curArea === 'z2') && !EF.s173[curArea]) { EF.t173[curArea] = (EF.t173[curArea] || 0) + dt; if (EF.t173[curArea] > 45) { EF.s173[curArea] = true; if (Math.random() < 0.4 && !entBusy() && startChase('scp173', 5, 1, 25, curArea)) { hit(0, 0.6, 0.2, 'bandpass', 300, 2, 150, 0.05); toast('🗿 어디선가 돌이 긁히는 소리가... 뒤를 조심해요', 2000); } } }
  const inFloor = curArea === 'z1' || curArea === 'z2';
  // 데스모스: 한 자리에 오래 서 있으면
  if (mode === 'play' && inFloor && !entBusy()) { idleT = (Math.hypot(P.vel.x, P.vel.z) > 0.3 || P.air) ? 0 : idleT + dt; if (idleT > 12 && !EF.moth[curArea] && startChase('deathmoth', 3, 1.05, 8, curArea)) { EF.moth[curArea] = true; idleT = 0; sfx.flutter(); toast('🦋 커다란 날갯짓 소리가...', 1600); } }
  // 박테리아: 한 층에서 오래 헤매면
  if (mode === 'play' && inFloor && !EF.bact[curArea]) { EF.bt[curArea] = (EF.bt[curArea] || 0) + dt; if (EF.bt[curArea] > 80 && !entBusy() && startChase('bacteria', 6, 1.03, 10, curArea)) { EF.bact[curArea] = true; sfx.strings(); setTimeout(() => sfx.roar(0.18), 600); toast('🕸️ 딱, 딱... 철사가 꺾이는 듯한 소리가 들려요', 1800); } }
  if (SM.phase === 'idle') {
    if (!inFloor || mode !== 'play') return; SM.floorT += dt;
    if (SM.done[curArea] || entBusy()) return;
    if (SM.skip[curArea] === undefined) SM.skip[curArea] = Math.random() < 0.4; if (SM.skip[curArea]) return; // 층마다 60%만 나옴
    if (SM.armT < 0 && ((SM.tries[curArea] || 0) >= 4 || SM.floorT > 240)) SM.armT = 3 + Math.random() * 4; // 문제를 2개쯤 풀고 나면
    if (SM.armT >= 0 && (SM.armT -= dt) <= 0) { SM.phase = 'flicker'; SM.t = 0; SM.area = curArea; SM.armT = -1; sfx.flicker(); }
    return;
  }
  if (mode !== 'play') return; SM.t += dt;
  if (SM.phase === 'flicker') { // 천장 전등이 깜빡깜빡
    const on = Math.random() < 0.45; smLights(on, on ? 0.5 + Math.random() * 0.5 : 1); if (Math.random() < dt * 5) sfx.flicker();
    if (SM.t > 1.8) { SM.phase = 'dark'; SM.t = 0; smLights(false); noise(0, 0.3, 0.2, 200); tone(120, 0, 0.4, 'square', 0.05, 40); } // 탁! 모두 꺼짐
  } else if (SM.phase === 'dark') { // 완전히 깜깜 (3~4초)
    if (SM.t > 1.6 && !SM.wh) { SM.wh = true; sfx.whisper(); }
    if (SM.t > 3.5) { SM.wh = false; SM.phase = 'torch'; SM.t = 0; SM.torch = true; SM.wait = 3 + Math.random(); tone(2200, 0, 0.05, 'square', 0.04); } // 손전등 딸깍
  } else if (SM.phase === 'torch') { // 손전등이 켜지고 3~4초 뒤에 나타남
    if (SM.t > SM.wait) {
      if (!startChase('smiler', 5, 0.9, 15 + Math.random() * 5, SM.area)) { SM.done[SM.area] = true; SM.phase = 'fade'; SM.t = 0; return; }
      SM.phase = 'chase'; SM.t = 0;
      setTimeout(() => { if (SM.phase === 'chase') { tone(1400, 0, 0.9, 'sine', 0.03, 700); tone(1460, 0.05, 0.9, 'sine', 0.02, 760); } }, 300); // 키득거리는 소리
    }
  } else if (SM.phase === 'fade') { // 스마일러가 사라지고 잠깐 뒤 천장 전등이 한 번에 탁 켜짐
    if (SM.t > 1.0) { SM.phase = 'idle'; SM.torch = false; smLights(true); noise(0, 0.12, 0.25, 900, 'bandpass'); tone(120, 0, 0.25, 'square', 0.05); }
  }
}
/* ---------- 엔티티 도감 ---------- */
function entIcon(k) {
  const c = document.createElement('canvas'); c.width = c.height = 120; const g = c.getContext('2d'); g.fillStyle = k === 'smiler' ? '#000' : '#2a2618'; g.fillRect(0, 0, 120, 120);
  if (k === 'smiler') g.drawImage(smilerFace.image, 0, 0, 120, 120);
  else if (k === 'partygoer') { g.fillStyle = '#f2d22a'; g.beginPath(); g.ellipse(60, 72, 34, 42, 0, 0, 7); g.fill(); g.drawImage(partyFace.image, 30, 42, 60, 60); g.fillStyle = '#ff4fa0'; g.beginPath(); g.moveTo(48, 34); g.lineTo(72, 34); g.lineTo(62, 4); g.fill(); g.fillStyle = '#e8333a'; g.beginPath(); g.arc(18, 30, 11, 0, 7); g.fill(); }
  else if (k === 'deathmoth') { g.save(); g.translate(60, 60); g.drawImage(mothWing.image, 0, -40, 58, 58); g.scale(-1, 1); g.drawImage(mothWing.image, 0, -40, 58, 58); g.restore(); g.fillStyle = '#7a6a54'; g.beginPath(); g.ellipse(60, 64, 9, 30, 0, 0, 7); g.fill(); }
  else if (k === 'hound') { g.fillStyle = '#b8b0a8'; g.fillRect(28, 56, 62, 20); [30, 44, 74, 86].forEach(x => g.fillRect(x, 70, 6, 34)); g.beginPath(); g.arc(94, 58, 13, 0, 7); g.fill(); g.fillStyle = '#0a0a0a'; for (let i = 0; i < 9; i++) g.fillRect(84 + i * 2.4, 50, 2, 26); g.fillStyle = '#ddd'; g.fillRect(90, 58, 3, 3); g.fillRect(97, 58, 3, 3); }
  else if (k === 'scp173') { g.fillStyle = '#dcd2b8'; g.beginPath(); g.ellipse(60, 78, 22, 30, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(60, 36, 17, 20, 0, 0, 7); g.fill(); g.fillRect(46, 100, 10, 18); g.fillRect(64, 100, 10, 18); g.fillStyle = '#a01e14'; g.beginPath(); g.ellipse(53, 34, 6, 4, 0, 0, 7); g.ellipse(67, 34, 6, 4, 0, 0, 7); g.fill(); g.fillStyle = '#285a28'; g.fillRect(51, 33, 3, 3); g.fillRect(65, 33, 3, 3); g.strokeStyle = '#a01e14'; g.lineWidth = 2; g.beginPath(); g.moveTo(52, 46); g.quadraticCurveTo(60, 43, 68, 47); g.stroke(); }
  else if (k === 'scp096') { g.fillStyle = '#e6e1d8'; g.fillRect(52, 40, 16, 40); g.fillRect(53, 80, 5, 36); g.fillRect(62, 80, 5, 36); g.fillRect(44, 40, 4, 62); g.fillRect(72, 40, 4, 62); g.beginPath(); g.ellipse(60, 26, 10, 13, 0, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.ellipse(60, 31, 3, 7, 0, 0, 7); g.fill(); g.fillRect(56, 21, 2, 2); g.fillRect(62, 21, 2, 2); }
  else if (k === 'bacteria') { g.strokeStyle = '#000'; g.lineWidth = 1.2; for (let i = 0; i < 60; i++) { g.beginPath(); const x = 60 + (Math.random() - 0.5) * 14; g.moveTo(x, 30 + Math.random() * 10); g.lineTo(60 + (Math.random() - 0.5) * 20, 80); g.stroke(); } [[-1], [1]].forEach(([sx]) => { for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(60 + sx * 10, 40); g.lineTo(60 + sx * (24 + Math.random() * 8), 110); g.stroke(); g.beginPath(); g.moveTo(60 + sx * 4, 80); g.lineTo(60 + sx * (8 + Math.random() * 6), 118); g.stroke(); } }); g.fillStyle = '#000'; g.beginPath(); g.arc(60, 22, 10, 0, 7); g.fill(); }
  else { g.fillStyle = '#3a4250'; g.fillRect(44, 50, 32, 40); g.fillRect(46, 88, 12, 28); g.fillRect(62, 88, 12, 28); g.fillStyle = '#e8e8e0'; g.fillRect(56, 52, 8, 26); g.fillStyle = '#d8b89a'; g.beginPath(); g.ellipse(60, 34, 13, 16, 0, 0, 7); g.fill(); }
  return c.toDataURL();
}
function openDex(back) {
  mode = 'msg';
  const html = `<h2>📖 엔티티 도감</h2><p style="font-size:15px">만난 엔티티 ${S.seenEnt.length} / ${Object.keys(ENT_INFO).length}</p><div class="dex">${Object.entries(ENT_INFO).map(([k, e]) => { const seen = S.seenEnt.includes(k); return `<div class="dexc"><img src="${entIcon(k)}" alt="${e.name}"><div><b>${e.name}</b> <span class="tag ${e.danger.startsWith('안전') ? 'safe' : ''}">${e.danger}</span>${seen ? ' <span class="tag seen">만남</span>' : ''} <button class="view3d" data-ent="${k}">👀 게임 속 모습 보기</button>${k !== 'faceling' ? `<button class="view3d js" data-js="${k}">😱 잡힐 때 점프스케어 보기</button>` : ''}<p><small>나오는 곳</small> ${e.where}</p><p><small>나오는 때</small> ${e.when}</p><p><small>모습</small> ${e.look}</p><p><small>하는 일</small> ${e.act}</p><p><small>살아남기</small> ${e.tip}</p></div></div>`; }).join('')}</div>`;
  modal(html, [{ t: '닫기', cls: 'red', f: back }], true);
  $('msgCard').querySelectorAll('[data-ent]').forEach(b => b.onclick = () => { audioOn(); sfx.tap(); viewEnt(b.dataset.ent, back); });
  $('msgCard').querySelectorAll('[data-js]').forEach(b => b.onclick = () => { audioOn(); viewEnt(b.dataset.js, back, true); });
}
// 도감: 게임 속 3D 모습을 돌려 보기 (끌어서 돌리기)
let entView = null;
function viewEnt(k, back, autoJs) {
  const e = ENT_INFO[k];
  modal(`<h2>${e.name}</h2><p style="font-size:14px">손가락이나 마우스로 끌면 돌아가요. 게임에서 만나는 모습 그대로예요.</p><canvas id="entCv" style="width:100%;height:min(60vh,520px);border-radius:12px;background:#000;touch-action:none"></canvas>`,
    [{ t: '도감으로', cls: 'red', f: () => { stopEntView(); openDex(back); } }, ...(k !== 'faceling' ? [{ t: '😱 점프스케어 보기', f: () => playJs() }] : [])], true);
  $('msgCard').querySelectorAll('[data-i]').forEach(e => { if (e.textContent.includes('점프스케어')) e.onclick = () => { audioOn(); countJs(); }; });
  const cv = $('entCv'), w = cv.clientWidth, h = cv.clientHeight, r = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); r.setPixelRatio(Math.min(2, devicePixelRatio)); r.setSize(w, h, false);
  const sc = new THREE.Scene(), dark = k === 'smiler'; sc.background = new THREE.Color(dark ? '#000000' : '#6f6a58');
  sc.add(new THREE.HemisphereLight('#fff4d8', '#3a3428', dark ? 0.05 : 1.0)); const dl = new THREE.DirectionalLight('#ffffff', dark ? 0 : 0.5); dl.position.set(3, 6, 5); sc.add(dl);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshLambertMaterial({ map: rep(L.look ? L.look.f1 : TEX.carpet, 5, 5) })); fl.rotation.x = -Math.PI / 2; sc.add(fl);
  const o = k === 'smiler' ? makeSmiler() : ENT_MODEL[k](); sc.add(o);
  const cam = new THREE.PerspectiveCamera(50, w / h, 0.1, 50), H = { smiler: 1.8, hound: 0.9, partygoer: 2.2, deathmoth: 2.2, faceling: 1.3, bacteria: 1.7, scp173: 1.3, scp096: 1.6 }[k] || 1.5, D = { partygoer: 6.5, deathmoth: 7.5, hound: 5, bacteria: 6.5, scp173: 5, scp096: 6.5 }[k] || 5;
  let ang = 0, drag = null; cv.onpointerdown = ev => { drag = ev.clientX; cv.setPointerCapture(ev.pointerId); }; cv.onpointermove = ev => { if (drag !== null) { ang -= (ev.clientX - drag) * 0.01; drag = ev.clientX; } }; cv.onpointerup = () => drag = null;
  const t0 = performance.now(); entView = { r, run: true }; let js = null;
  let jsHit = false; const playJs = () => { js = performance.now(); jsHit = false; blackout(320); sfx.jsPre(); };
  let cdT = null; // 무서우니까 3초 세고 나서 나옴
  const countJs = () => { if (cdT || js) return; let n = 3; const d = document.createElement('div'); d.id = 'jsCount';
    d.style.cssText = 'position:fixed;left:50%;top:42%;transform:translate(-50%,-50%);z-index:99;color:#fff;font:bold 22px sans-serif;text-align:center;text-shadow:0 2px 8px #000;pointer-events:none';
    document.body.appendChild(d); const step = () => { if (!entView) { d.remove(); cdT = null; return; } if (n === 0) { d.remove(); cdT = null; playJs(); return; } d.innerHTML = `<div style="font-size:90px">${n}</div>${n}초 뒤에 나와요`; sfx.tap(); n--; cdT = setTimeout(step, 1000); }; step(); };
  if (autoJs) setTimeout(countJs, 400);
  const loopV = () => { if (!entView || !entView.run) return; const t = (performance.now() - t0) / 1000; if (drag === null) ang += 0.006;
    cam.position.set(Math.sin(ang) * D, 1.1, Math.cos(ang) * D); cam.lookAt(0, H, 0); o.position.set(0, 0, 0);
    if (js) { const q = (performance.now() - js) / 1000 - 0.32; ang = 0; const fy = -(JS_Y[k] || -1.5); o.rotation.y = 0;
      if (q < 0) { o.visible = false; } else {
        if (!jsHit) { jsHit = true; o.visible = true; sfx.jscare(k); scareFlash(); screenGlitch(140); }
        cam.position.set((Math.random() - 0.5) * 0.16 * (q < 0.9), fy + (Math.random() - 0.5) * 0.14 * (q < 0.9), D); cam.lookAt(0, fy, 0);
        const jd = JS_D[k] || 1.6; o.position.z = q < 0.09 ? -6 + q / 0.09 * (D - jd + 6) : D - jd + Math.sin(q * 11) * 0.08; o.position.x = Math.sin(q * 70) * 0.06; o.rotation.z = (Math.random() - 0.5) * 0.08 * (q < 1); o.scale.setScalar(1 + Math.sin(q * 30) * 0.03 * (q < 1));
        if (k === 'smiler') glitchTick(o, 0.016, true); if (Math.random() < 0.1) screenGlitch(70);
        if (q > 1.5) { js = null; o.position.set(0, 0, 0); o.rotation.z = 0; o.scale.setScalar(1); } } } const keep = time; time = t; animEnt(o, k !== 'smiler', 3); time = keep; if (o.userData.face && k === 'smiler') o.userData.head.position.y = 1.75 + Math.sin(t * 2.2) * 0.12;
    r.render(sc, cam); requestAnimationFrame(loopV); }; loopV();
}
function stopEntView() { const c = $('jsCount'); if (c) c.remove(); if (entView) { entView.run = false; entView.r.dispose(); entView = null; } }

/* ---------- 승리·엔딩 ---------- */
function showCredits() {
  mode = 'msg'; show(null); $('hud').classList.remove('on'); bgmTarget = 0; bgmFast = false;
  const c = $('credits'), roll = [['Backrooms', 'h'], ['', ''], ['감독', '민제, 이팝'], ['기획 · 편집', '민제, 이팝'], ['게임 아이디어', '민제, 이팝'], ['백룸 · 직업 아이디어', '민제, 이팝'], ['캐릭터 꾸미기 디자인', '민제, 이팝'], ['테스트 플레이어', '민제, 이팝'], ['', ''], ['게임 도우미', 'Claude'], ['프로그래밍', 'Claude'], ['3D 백룸 만들기', 'Claude'], ['배경음 · 발소리', 'Claude'], ['수학 문제 만들기', 'Claude'], ['', ''], ['Backrooms 아이디어 참고', '인터넷 백룸 이야기 (Backrooms 위키, CC BY-SA)'], ['박테리아 아이디어 참고', 'Kane Pixels의 The Backrooms 영상'], ['SCP-173 · SCP-096 · SCP-106 아이디어 참고', 'SCP 재단 (CC BY-SA 3.0)'], ['SCP-173 얼굴 그림', '참고 사진에서 가져옴 (학교 과제용)'], ['', ''], ['여섯 개의 백룸을 모두 빠져나왔어요!', 'h'], ['메리 크리스마스!', 'h']];
  c.innerHTML = `<div class="roll">${roll.map(([a, b]) => b === 'h' ? `<h2>${a}</h2>` : a ? `<p><small>${a}</small><b>${b}</b></p>` : '<br>').join('')}</div><button class="ghost" id="bCredEnd">처음 화면으로</button>`;
  c.classList.add('on'); sfx.win();
  $('bCredEnd').onclick = () => { c.classList.remove('on'); goTitle(); };
}
function victory() { if (typeof MP !== 'undefined') MP.won++; if (typeof resetLoot === 'function') resetLoot(); // 던전 하나가 끝나면 골드·아이템 모두 없앰
  mode = 'msg'; sfx.win(); hold.atk = false; bgmFast = false;
  const A = run.answers, ok = A.filter(a => a.ok).length, rate = A.length ? Math.round(ok / A.length * 100) : null;
  const min = Math.max(1, Math.round((Date.now() - run.start) / 60000)), stars = rate === null || rate >= 85 ? 3 : rate >= 60 ? 2 : 1;
  const rw = L.reward, newItem = rw && !run.test && !S.unlocked.includes(rw.item); if (newItem) S.unlocked.push(rw.item);
  const prev = S.progress[L.id]; if (!run.test) S.progress[L.id] = { stars: Math.max(stars, prev ? prev.stars : 0), best: Math.max(rate || 0, prev ? prev.best : 0) };
  const d = new Date(), date = `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
  const byType = {}; A.forEach(a => { const t = byType[a.type] || (byType[a.type] = { n: 0, ok: 0, ms: 0 }); t.n++; if (a.ok) t.ok++; t.ms += a.ms; });
  if (!run.test) { S.runs.push({ level: L.id, date, clear: true, stars, rate, min, deaths: run.deaths, kills: run.kills, cls, byType }); S.runs = S.runs.slice(-20); persist(); }
  const weak = Object.entries(byType).filter(([, t]) => t.ok < t.n).map(([k]) => QT(k).name);
  modal(`<h2>Backrooms 탈출!</h2><div class="stars">${[1, 2, 3].map(i => `<span class="${i <= stars ? '' : 'off'}">★</span>`).join('')}</div>
    <div class="big"><div>연 상자<b>${run.opened}</b></div><div>걸린 시간<b>${min}분</b></div></div>
    <div class="big" style="margin-top:8px"><div>푼 수학 문제<b>${A.length}</b></div><div>정답률<b>${rate === null ? '-' : rate + '%'}</b></div><div>얻은 아이템<b>${run.items}</b></div></div>
    <p style="margin-top:12px">${run.test ? '테스트 모드라 보상과 기록은 저장하지 않았어요.' : rw ? (newItem ? `보상으로 <b>${rw.name}</b>을 얻었어요! 캐릭터 꾸미기에서 써 볼 수 있어요.` : `${rw.name}은 이미 가지고 있어요.`) : ''}</p>
    ${A.length ? (weak.length ? `<p>다시 연습하면 좋은 유형: <b>${weak.join(', ')}</b></p>` : '<p>틀린 수학 문제가 없어요. 아주 훌륭해요!</p>') + `<table class="stat"><tr><th>유형</th><th>맞힘 / 시도</th></tr>${Object.entries(byType).map(([k, t]) => `<tr><td>${QT(k).level} ${QT(k).name}</td><td>${t.ok} / ${t.n}</td></tr>`).join('')}</table>` : '<p>이번엔 수학 보물을 하나도 열지 않았어요. 다음엔 반짝이는 상자를 찾아 보세요!</p>'}`,
    [...(L.id === 'd6' ? [{ t: '엔딩 보기', cls: 'red', f: showCredits }] : []), { t: '중앙 홀로', cls: L.id === 'd6' ? '' : 'red', f: () => enter('hub', L.id) }, { t: '다시 하기', f: () => enter(L.id) }, { t: '꾸미기', cls: 'ghost', f: () => { if (newItem) { AV.hat = rw.item; AV.preset = -1; } goTitle(); mode = 'select'; renderSelect(); buildPlayer(); show('select'); } }]);
}

/* ---------- 미니맵 ---------- */
function markSeen() {
  const mz = mazeOf(curArea); if (!mz) return; const c = mz.cell(P.pos.x, P.pos.z); if (!c) return;
  const [i, j] = c; mz.seen[i][j] = true; for (const [a, b] of nbr(i, j)) if (mz.pass(i, j, a, b)) mz.seen[a][b] = true;
}
function drawMaze(g, mz, x0, y0, s, live) {
  const X = x => x0 + (x - mz.ox) / mz.cs * s, Y = z => y0 + (mz.z0 - z) / mz.cs * s;
  g.strokeStyle = 'rgba(216,195,154,.25)'; g.lineWidth = 2; g.strokeRect(x0, y0, mz.nx * s, mz.nz * s);
  for (let i = 0; i < mz.nx; i++) for (let j = 0; j < mz.nz; j++) if (mz.seen[i][j]) { g.fillStyle = '#2c3346'; g.fillRect(x0 + i * s, y0 + j * s, s + 0.5, s + 0.5); }
  g.strokeStyle = '#d8c39a'; g.lineWidth = Math.max(1.5, s * 0.12); g.beginPath();
  for (let i = 0; i < mz.nx; i++) for (let j = 0; j < mz.nz; j++) if (mz.seen[i][j]) {
    const x = x0 + i * s, y = y0 + j * s;
    if (!mz.pass(i, j, i, j - 1) && !(j === 0 && i === mz.mid)) { g.moveTo(x, y); g.lineTo(x + s, y); }
    if (!mz.pass(i, j, i, j + 1) && !(j === mz.nz - 1 && i === mz.mid)) { g.moveTo(x, y + s); g.lineTo(x + s, y + s); }
    if (!mz.pass(i, j, i - 1, j)) { g.moveTo(x, y); g.lineTo(x, y + s); }
    if (!mz.pass(i, j, i + 1, j)) { g.moveTo(x + s, y); g.lineTo(x + s, y + s); }
  }
  g.stroke();
  const z = L.zones.find(q => q.id === mz.id); // 출구 문
  g.fillStyle = z && z.gate.on ? '#e8333a' : '#4fd07a'; g.fillRect(x0 + mz.mid * s, y0 + mz.nz * s - 2, s, 4);
  const allC = P.buff.cmap > 0; for (const t of L.treasures) { const c = mz.cell(t.x, t.z); if (!c || Math.abs(t.y - mz.y) > 0.5 || (!mz.seen[c[0]][c[1]] && !allC)) continue; g.fillStyle = t.opened ? '#777' : allC && t.key ? '#ff8a1a' : '#ffd23a'; g.beginPath(); g.arc(X(t.x), Y(t.z), Math.max(3, s * 0.16), 0, 7); g.fill(); }
  const kk = L.keys && L.keys[mz.id]; if (kk && kk.shown && !kk.got) { g.font = `${Math.max(12, s * 0.8)}px sans-serif`; g.textAlign = 'center'; g.fillText('🗝️', X(kk.x), Y(kk.z) + s * 0.3); }
  if (live) {
    for (const m of L.monsters) if (m.alive && m.area === mz.id && Math.hypot(m.o.position.x - P.pos.x, m.o.position.z - P.pos.z) < 12) { g.fillStyle = '#ff3b3b'; g.beginPath(); g.arc(X(m.o.position.x), Y(m.o.position.z), Math.max(2.5, s * 0.13), 0, 7); g.fill(); }
    if (typeof MP !== 'undefined' && MP.room) for (const r of MP.others.values()) { // 같은 던전 친구 위치 (색 동그라미 + 이름 첫 글자)
      if (r.lv !== L.id || Math.abs(r.pos.y - mz.y) > 1.6 || !mz.cell(r.pos.x, r.pos.z)) continue;
      const fx_ = X(r.pos.x), fy = Y(r.pos.z), rr = Math.max(5, s * 0.3);
      g.fillStyle = r.col; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.arc(fx_, fy, rr, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#000'; g.font = `bold ${Math.round(rr * 1.2)}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText((r.n || '?').slice(0, 1), fx_, fy + 0.5); g.textBaseline = 'alphabetic';
    }
    if (curArea === mz.id || (curArea === 'in' && mz.id === 'z1')) arrow(g, X(P.pos.x), Math.min(Y(P.pos.z), y0 + mz.nz * s + 6), Math.max(5, s * 0.32));
  }
}
function arrow(g, x, y, r) { const a = Math.atan2(-Math.cos(P.rot), Math.sin(P.rot)); g.fillStyle = '#ffe24a'; g.strokeStyle = '#000'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a + 2.5) * r, y + Math.sin(a + 2.5) * r); g.lineTo(x + Math.cos(a - 2.5) * r, y + Math.sin(a - 2.5) * r); g.closePath(); g.fill(); g.stroke(); }
function drawMini() {
  const c = $('mini'), g = c.getContext('2d'), W = c.width, H = c.height; g.clearRect(0, 0, W, H);
  g.fillStyle = 'rgba(5,8,15,.78)'; g.fillRect(0, 0, W, H);
  if (L.id === 'hub') { const s = (W - 20) / 25; g.fillStyle = '#3a2a2a'; g.fillRect(10, 10, 25 * s, 23 * s); L.doors.forEach(d => { g.fillStyle = d.open ? '#ffd23a' : '#666'; g.fillRect(10 + (d.x + 12.5) * s - 4, 10 + (d.z + 12.5) * s - 4, 8, 8); }); arrow(g, 10 + (P.pos.x + 12.5) * s, 10 + (P.pos.z + 12.5) * s, 7); return; }
  if (curArea === 'boss') { const br = L.bossRoom, s = (W - 20) / (br.hw * 2); g.strokeStyle = '#d8c39a'; g.lineWidth = 2; g.strokeRect(10, 10, br.hw * 2 * s, (br.zt - br.zb) * s); const X = x => 10 + (x + br.hw) * s, Y = z => 10 + (br.zt - z) * s;
    if (L.boss && L.boss.alive) { g.fillStyle = '#ff3b3b'; g.beginPath(); g.arc(X(L.boss.o.position.x), Y(L.boss.o.position.z), 8, 0, 7); g.fill(); }
    L.monsters.forEach(m => { if (m.alive && m.area === 'boss') { g.fillStyle = '#ff7b7b'; g.beginPath(); g.arc(X(m.o.position.x), Y(m.o.position.z), 4, 0, 7); g.fill(); } });
    L.treasures.forEach(t => { if (t.y > 1 && t.z < br.zt) { g.fillStyle = t.opened ? '#777' : '#ffd23a'; g.beginPath(); g.arc(X(t.x), Y(t.z), 4, 0, 7); g.fill(); } });
    arrow(g, X(P.pos.x), Y(P.pos.z), 7); return; }
  const mz = mazeOf(curArea === 'st' ? (P.pos.y > 0.9 ? 'z2' : 'z1') : curArea === 'in' ? 'z1' : curArea); if (!mz) return;
  const s = Math.min((W - 14) / mz.nx, (H - 20) / mz.nz), x0 = (W - s * mz.nx) / 2, y0 = (H - s * mz.nz) / 2;
  drawMaze(g, mz, x0, y0, s, true);
  g.fillStyle = '#cfc8b6'; g.font = '12px Jua, sans-serif'; g.textAlign = 'left'; g.fillText(mz.id === 'z1' ? '1층' : '2층', 4, 12);
}
function drawDungeonMap(cv) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height;
  g.fillStyle = '#0d1220'; g.fillRect(0, 0, W, H); g.strokeStyle = '#5a4a3a'; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8);
  g.fillStyle = '#f4c34e'; g.font = '40px Jua, sans-serif'; g.textAlign = 'center'; g.fillText(`${L.title} 지도`, W / 2, 50);
  L.mazes.forEach((mz, k) => {
    const bw = W / 2 - 50, bh = H - 210, s = Math.min(bw / mz.nx, bh / mz.nz), x0 = 30 + k * (W / 2) + (bw - s * mz.nx) / 2, y0 = 100;
    const z = L.zones[k], tr = L.treasures.filter(t => Math.abs(t.y - mz.y) < 0.5 && mz.cell(t.x, t.z));
    g.fillStyle = '#fff'; g.font = '26px Jua, sans-serif'; g.fillText(`${k ? '2층' : '1층'} · 열쇠 ${L.keys && L.keys[z.id] && L.keys[z.id].got ? '찾음' : '못 찾음'} · 상자 ${tr.filter(t => t.opened).length}/${tr.length}`, x0 + s * mz.nx / 2, 88);
    drawMaze(g, mz, x0, y0, s, true);
  });
  g.font = '22px Jua, sans-serif'; g.fillStyle = '#cfc8b6';
  g.fillText('빨간 선 = 잠긴 출구, 초록 선 = 열린 출구, 노란 점 = 상자, 🗝️ = 열쇠 상자(지도 조각으로 보임)', W / 2, H - 66); g.fillText('노란 화살표 = 나' + (typeof MP !== 'undefined' && MP.room ? ', 색 동그라미 = 친구 (이름 첫 글자)' : ''), W / 2, H - 34);
}

/* ---------- 루프 ---------- */
const clock = new THREE.Clock(); let time = 0, miniT = 0;
const tmpV = new V3(), camTarget = new V3();
function stepKind() { const T = L.look; if (!T || L.id === 'hub') return 'wood'; return (curArea === 'z2' || curArea === 'out' || (curArea === 'st' && P.pos.y > 0.9)) ? T.step2 : curArea === 'st' ? 'concrete' : T.step1; }
function update(dt) {
  time += dt; if (typeof mpTick === 'function') mpTick(dt); if (typeof shopTick === 'function') shopTick(dt);
  L.flick.forEach(f => f.l.intensity = f.base * (1 - f.f * 0.5 + Math.sin(time * 9 + f.base * 7) * f.f * 0.3 + Math.random() * f.f * 0.3));
  L.gates.forEach(g => { if (g.opening) { g.g.position.y = Math.max(g.y - 3.8, g.g.position.y - dt * 2.4); if (g.g.position.y <= g.y - 3.8) g.opening = false; } });
  dustTick(dt);
  L.tick.forEach(f => f(dt, time));
  if (mode === 'title' || mode === 'select') {
    if (vm) vm.g.visible = false; player.visible = true;
    player.scale.setScalar(1);
    const wide = innerWidth > 760 && innerWidth > innerHeight, low = mode === 'select' && !wide, sz = low ? -1.2 : 1.6;
    player.rotation.y += dt * (mode === 'select' ? 0.6 : 0.25); player.position.set(0.6, 0, sz);
    const off = mode === 'select' ? (wide ? 1.0 : 0) : (wide ? -1.25 : 0);
    camera.position.set(0.6 + off * 0.5, low ? 2.0 : 1.8, sz + (low ? 7.4 : 4.5)); camera.lookAt(0.6 + off, 1.1, sz);
    if (low) camera.setViewOffset(innerWidth, innerHeight, 0, innerHeight * 0.26, innerWidth, innerHeight); else if (camera.view && camera.view.enabled) camera.clearViewOffset();
    const u = player.userData; u.aL.rotation.x = u.aR.rotation.x = Math.sin(time * 2) * 0.1; u.lL.rotation.x = u.lR.rotation.x = 0;
    return;
  }
  if (camera.view && camera.view.enabled) camera.clearViewOffset();
  player.scale.setScalar(PS);
  bgmDanger *= Math.pow(0.3, dt);
  let mag = 0, jy = 0;
  if (mode === 'play') {
    let jx = joy.x; jy = joy.y;
    if (keys.KeyW || keys.ArrowUp) jy = -1; if (keys.KeyS || keys.ArrowDown) jy = 1; if (keys.KeyA || keys.ArrowLeft) jx = -1; if (keys.KeyD || keys.ArrowRight) jx = 1;
    if (keys.KeyQ) yaw += dt * 2; if (keys.KeyE) yaw -= dt * 2;
    mag = Math.min(1, Math.hypot(jx, jy)); const area = L.areas.find(a => a.id === curArea) || {};
    let mx = 0, mz = 0;
    if (mag > 0.12) { const fx_ = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw); mx = fx_ * -jy + rx * jx; mz = fz * -jy + rz * jx; const l = Math.hypot(mx, mz) || 1; mx /= l; mz /= l; }
    const slow = slowAt(P.pos.x, P.pos.z), sp = CLASSES[cls].speed * (P.air ? 1 : slow) * (P.buff.speed > 0 ? 1.45 : 1);
    if (area.ice && !P.air) {
      P.vel.x += mx * mag * 8 * dt; P.vel.z += mz * mag * 8 * dt; const v = Math.hypot(P.vel.x, P.vel.z), vmax = sp * 1.2; if (v > vmax) P.vel.multiplyScalar(vmax / v); P.vel.multiplyScalar(1 - Math.min(1, dt * 0.6));
      const b = moveCircle(P.pos, P.vel.x * dt, P.vel.z * dt, 0.32, P.pos.y); if (b.bx) P.vel.x *= -0.4; if (b.bz) P.vel.z *= -0.4;
    } else if (!(area.ice && P.air)) { P.vel.set(mx * sp * mag, 0, mz * sp * mag); moveCircle(P.pos, P.vel.x * dt, P.vel.z * dt, 0.32, P.pos.y); }
    else moveCircle(P.pos, P.vel.x * dt, P.vel.z * dt, 0.32, P.pos.y);
    if (!P.air) for (const q of L.push) if (P.pos.x > q.x1 && P.pos.x < q.x2 && P.pos.z > q.z1 && P.pos.z < q.z2) moveCircle(P.pos, q.vx * dt, q.vz * dt, 0.32, P.pos.y);
    if (slow < 1 && mag > 0.12 && !P.air && Math.random() < dt * 3) sfx.squish();
    P.rot = yaw + Math.PI; // 1인칭: 몸은 늘 보는 방향
    // 점프·떨어지기
    const gnd = groundUnder(P.pos.x, P.pos.z, P.pos.y);
    if (P.air) { P.vy -= 22 * dt; P.pos.y += P.vy * dt; if (P.pos.y <= gnd && P.vy <= 0) { P.pos.y = gnd; P.air = false; P.vy = 0; sfx.land(); } }
    else if (gnd < P.pos.y - 0.4) { P.air = true; P.vy = 0; } else P.pos.y = gnd;
    // 공격·기술 쿨타임
    P.atkCd = Math.max(0, P.atkCd - dt); P.skillCd = Math.max(0, P.skillCd - dt); P.inv = Math.max(0, P.inv - dt);
    if (hold.atk) tryAttack();
    let bchg = false; for (const k in P.buff) if (P.buff[k] > 0) { const b = Math.ceil(P.buff[k]); P.buff[k] = Math.max(0, P.buff[k] - dt); if (Math.ceil(P.buff[k]) !== b) bchg = true; } if (bchg) buffBar();
    $('skCd').style.height = (P.skillCd / CLASSES[cls].skillCd * 100) + '%';
    // 구역 바뀜
    const na = areaAt(P.pos.x, P.pos.z);
    if (na !== curArea) {
      const first = curArea === ''; curArea = na; hud(); refreshMap(); bossBar(); const A = L.areas.find(a => a.id === na); bgmFast = na === 'boss' && L.boss && L.boss.alive;
      if (!first && L.id !== 'hub' && na !== 'boss') toast(`${A.name}<br><small style="font-size:.65em">${A.sub}</small>`, 2000);
      if (L.floorStart && L.floorStart[na] && (na === 'z2' || na === 'boss') && !L['cp' + na]) { L['cp' + na] = true; L.check.copy(L.floorStart[na]); L.checkRot = Math.PI; }
    }
    if (L.id !== 'hub') markSeen();
    for (const d of L.doors) if (d.open && Math.hypot(P.pos.x - d.x, P.pos.z - d.z) < 1.0) { sfx.door(); enter(d.target, L.id); break; }
    if (L.exit && mode === 'play' && Math.abs(P.pos.y - L.exit.y) < 1.2 && Math.hypot(P.pos.x - L.exit.x, P.pos.z - L.exit.z) < 1.3) { if (!(typeof mpExitGate === 'function' && mpExitGate())) { sfx.door(); victory(); } }
    // 회복 사탕 줍기
    for (let i = L.pickups.length - 1; i >= 0; i--) { const c = L.pickups[i]; c.g.rotation.y += dt * 3; c.g.position.y = c.y + 0.5 + Math.sin(time * 4 + i) * 0.1; if (Math.hypot(P.pos.x - c.x, P.pos.z - c.z) < 0.9) { root.remove(c.g); L.pickups.splice(i, 1); P.hp = Math.min(P.max, P.hp + 15); sfx.item(); popNum(new V3(P.pos.x, P.pos.y + 2, P.pos.z), '+15', '#7fff9a'); hud(); } }
  }
  // 플레이어 모양
  walkAnim(player, time, mode === 'play' && mag > 0.12 && !P.air ? mag : 0);
  const u = player.userData;
  if (P.air) { u.lL.rotation.x = -0.6; u.lR.rotation.x = 0.3; u.aL.rotation.x = -0.5; }
  if (cls === 'archer') { u.aL.rotation.x = Math.min(u.aL.rotation.x, -0.5); }
  if (P.atkT > 0) { P.atkT = Math.max(0, P.atkT - dt); const k = 1 - P.atkT / 0.28;
    if (cls === 'sword') { u.aR.rotation.x = -2.2 + k * 2.8; u.aR.rotation.z = 0.6 - k * 1.2; }
    else if (cls === 'mage') u.aR.rotation.x = -1.6 * Math.sin(k * Math.PI);
    else if (cls === 'rogue') u.aR.rotation.x = k < 0.4 ? -k / 0.4 * 2.6 : -2.6 + (k - 0.4) / 0.6 * 3.2;
    else { u.aL.rotation.x = -1.55; u.aR.rotation.x = -1.4 + k * 0.4; }
  } else u.aR.rotation.z = 0;
  if (u.orb) u.orb.scale.setScalar(1 + Math.sin(time * 6) * 0.15);
  player.position.copy(P.pos); player.rotation.y = P.rot + (P.spinT > 0 ? (1 - P.spinT / 0.4) * Math.PI * 2 : 0); P.spinT = Math.max(0, P.spinT - dt);
  if (u.flinch > 0) { u.flinch = Math.max(0, u.flinch - dt); player.rotation.x = -Math.sin(u.flinch / 0.35 * Math.PI) * 0.3; } else player.rotation.x = 0;
  player.visible = false; // 1인칭이라 내 몸은 안 보임
  vmTick(dt, mode === 'play' && mag > 0.12 && !P.air);
  // 손전등
  if (L.id !== 'hub') {
    let fk = 1; if (flickT > 0) { flickT -= dt; fk = Math.random() < 0.5 ? 0.05 : 1; } if (blackT > 0) fk = 0;
    const tOn = P.torchOn && (SM.torch || DARK); torch.intensity = tOn ? (SM.torch ? TORCH : 1.55) * fk * (window.FEAR_TK || 1) : 0; glow.intensity = tOn ? 0.05 : 0; // 평소엔 밝아서 끄고, 스마일러가 나오면 손전등을 켬
    const cp = Math.cos(pitch); torch.position.set(P.pos.x + Math.sin(P.rot) * 0.1 + Math.cos(yaw) * 0.2, P.pos.y + EYE - 0.15, P.pos.z + Math.cos(P.rot) * 0.1 - Math.sin(yaw) * 0.2);
    torch.target.position.set(P.pos.x + Math.sin(P.rot) * 8 * cp, P.pos.y + EYE + Math.sin(pitch) * 8 - 0.4, P.pos.z + Math.cos(P.rot) * 8 * cp);
    glow.position.set(P.pos.x, P.pos.y + 2.2, P.pos.z);
  }
  // 긴장도 (음악)
  if (L.id === 'hub' || !run) { bgmTarget = 0.05; ambKind = ''; }
  else { bgmTarget = 0.3; ambKind = SM.phase !== 'idle' && SM.phase !== 'fade' || (CH && CH.kind === 'smiler') ? 'dark' : L.amb ? L.amb[curArea === 'z2' || curArea === 'out' || (curArea === 'st' && P.pos.y > 0.9) ? 1 : 0] : ''; }
  // 보물
  nearT = null;
  for (const t of L.treasures) {
    if (t.opened) continue; t.lock = Math.max(0, t.lock - dt);
    t.spark.rotation.y += dt * 2; t.spark.position.y = (t.kind === 'tree' ? 2.6 : 2.3) + Math.sin(time * 3 + t.x) * 0.12;
    t.halo.material.opacity = t.lock > 0 ? 0.25 : 0.6 + Math.sin(time * 4 + t.z) * 0.3;
    if (mode === 'play' && Math.abs(t.y - P.pos.y) < 1.6 && Math.hypot(P.pos.x - t.x, P.pos.z - t.z) < 2.1) nearT = t;
  }
  $('bOpen').style.display = nearT && mode === 'play' && !entBusy() ? 'block' : 'none';
  if (nearT) $('bOpen').textContent = nearT.lock > 0 ? `🔒 ${Math.ceil(nearT.lock)}초` : '🎁 문제 풀고 열기';
  // 몬스터
  for (const m of L.monsters) if (m.alive) mobTick(m, dt);
  for (const m of L.monsters) if (m.alive && Math.abs(m.o.position.y - P.pos.y) < 1.5) { const dx = m.o.position.x - P.pos.x, dz = m.o.position.z - P.pos.z, d = Math.hypot(dx, dz) || 0.01; if (d < 1.7) moveCircle(m.o.position, dx / d * (1.7 - d), dz / d * (1.7 - d), m.r, m.o.position.y, true); } // 1인칭: 몬스터가 카메라를 뚫고 들어오지 않게
  if (L.boss && L.boss.alive) bossTick(L.boss, dt);
  if (L.boss && L.boss.alive && curArea === 'boss') { const o = L.boss.o.position, dx = o.x - P.pos.x, dz = o.z - P.pos.z, d = Math.hypot(dx, dz) || 0.01, md = L.boss.r + 0.9; if (d < md) moveCircle(P.pos, -dx / d * (md - d), -dz / d * (md - d), 0.32, P.pos.y); }
  for (const m of L.monsters) if (m.alive && m.bar.visible) { m.bar.position.set(m.o.position.x, m.o.position.y + 2.9, m.o.position.z); m.bar.quaternion.copy(camera.quaternion); const k = Math.max(0, m.hp / m.max); m.bar.userData.fg.scale.x = k; m.bar.userData.fg.position.x = -(1 - k) * 0.65; }
  scareTick(dt); if (!(typeof PD !== 'undefined' && PD)) smTick(dt); // 주머니 차원에 있는 동안은 다른 엔티티 멈춤
  // 내 발사체
  if (mode === 'play') {
    for (let i = proj.length - 1; i >= 0; i--) {
      const p = proj[i]; p.life -= dt; p.pos.addScaledVector(p.vel, dt); p.m.position.copy(p.pos); if (p.spin) p.m.rotation.y += dt * 20; if (p.kind === 'orb') p.m.rotation.x += dt * 8;
      let dead = p.life <= 0 || hits(p.pos.x, p.pos.z, 0.08, p.pos.y);
      if (!dead) for (const t of L.treasures) if (!t.opened && t.lock <= 0 && Math.abs(t.y - P.pos.y) < 1.6 && Math.hypot(t.x - p.pos.x, t.z - p.pos.z) < 0.9) { dead = true; burst(new V3(t.x, t.y, t.z), '#ffe08a', 6); setTimeout(() => { if (mode === 'play') startQuiz(t); }, 150); break; }
      if (!dead) for (const m of allTargets()) { if (p.hit.has(m)) continue; if (Math.hypot(m.o.position.x - p.pos.x, m.o.position.z - p.pos.z) < m.r + p.r && Math.abs(m.o.position.y - P.pos.y) < 2.5) { p.hit.add(m); hitMonster(m, p.dmg, p.pos, 0.35); if (p.pierce-- <= 0) { dead = true; break; } } }
      if (dead) { if (p.splash) { ringFx(p.pos.x, p.pos.y - 0.9, p.pos.z, 0.2, p.splash, '#c9a0ff', 0.3); allTargets().forEach(m => { if (!p.hit.has(m) && Math.hypot(m.o.position.x - p.pos.x, m.o.position.z - p.pos.z) < m.r + p.splash) hitMonster(m, p.dmg * 0.5, p.pos, 0.3); }); } root.remove(p.m); proj.splice(i, 1); }
    }
    for (let i = eproj.length - 1; i >= 0; i--) {
      const p = eproj[i]; p.life -= dt; p.pos.addScaledVector(p.vel, dt); p.m.position.copy(p.pos); p.m.rotation.x += dt * 6;
      let dead = p.life <= 0 || hits(p.pos.x, p.pos.z, 0.1, p.pos.y);
      if (!dead && Math.hypot(P.pos.x - p.pos.x, P.pos.z - p.pos.z) < p.r + 0.35 && p.pos.y > P.pos.y - 0.1 && p.pos.y < P.pos.y + 1.5) { hurtPlayer(p.dmg); dead = true; }
      if (dead) { root.remove(p.m); eproj.splice(i, 1); }
    }
    for (let i = teles.length - 1; i >= 0; i--) { const t = teles[i]; t.t += dt; const k = t.t / t.dur; t.o.material.opacity = 0.15 + k * 0.4 + Math.sin(time * 25) * 0.05; if (k >= 1) { root.remove(t.o); teles.splice(i, 1); t.then(t); } }
  }
  // 효과
  for (let i = fx.length - 1; i >= 0; i--) { const f = fx[i]; f.life -= dt; f.v.y -= 14 * dt; f.o.position.addScaledVector(f.v, dt); if (f.o.position.y < f.floor + 0.06) { f.o.position.y = f.floor + 0.06; f.v.multiplyScalar(0.5); } f.o.scale.setScalar(Math.max(0.01, f.life)); if (f.life <= 0) { root.remove(f.o); fx.splice(i, 1); } }
  for (let i = fx2.length - 1; i >= 0; i--) { const f = fx2[i]; f.life -= dt; const k = 1 - f.life / f.max; if (f.rise) { f.o.position.y += dt * f.rise; f.o.rotation.y += dt * 6; } else { f.o.scale.setScalar(1 + k * 0.25); f.o.material.opacity = 0.8 * (1 - k); } if (f.life <= 0) { root.remove(f.o); fx2.splice(i, 1); } }
  for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; tmpV.copy(p.p); tmpV.y += p.t * 1.6; tmpV.project(camera); p.d.style.transform = `translate(${(tmpV.x + 1) / 2 * innerWidth}px,${(1 - tmpV.y) / 2 * innerHeight}px) translate(-50%,-50%)`; p.d.style.opacity = Math.max(0, 1 - p.t / 0.9); if (p.t > 0.9 || tmpV.z > 1) { p.d.remove(); pops.splice(i, 1); } }
  // 카메라: 1인칭. 키가 작은 아이 눈높이라 몬스터를 올려다보게 됨
  const moving = mode === 'play' && mag > 0.12 && !P.air; const pb = bobT; bobT += moving ? dt * 9 * (P.buff.speed > 0 ? 1.3 : 1) : 0;
  if (moving && Math.floor(bobT / Math.PI) !== Math.floor(pb / Math.PI)) sfx.step(stepKind());
  camera.position.set(P.pos.x, P.pos.y + EYE + (moving ? Math.abs(Math.sin(bobT)) * 0.05 - 0.025 : 0), P.pos.z);
  if (shake > 0) { shake = Math.max(0, shake - dt); camera.position.x += (Math.random() - 0.5) * shake * 0.5; camera.position.y += (Math.random() - 0.5) * shake * 0.35; }
  const cp2 = Math.cos(pitch);
  camera.lookAt(camera.position.x - Math.sin(yaw) * cp2, camera.position.y + Math.sin(pitch), camera.position.z - Math.cos(yaw) * cp2);
  miniT -= dt; if (miniT <= 0 && $('hud').classList.contains('on')) { miniT = 0.15; drawMini(); }
}
// 떠다니는 먼지 (캐릭터 주변)
const dust = (() => { const n = 300, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = (Math.random() - 0.5) * 20; p[i * 3 + 1] = Math.random() * 5; p[i * 3 + 2] = (Math.random() - 0.5) * 20; } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const o = new THREE.Points(g, new THREE.PointsMaterial({ color: '#dfe8ff', size: 0.07, transparent: true, opacity: 0.6 })); scene.add(o); return o; })();
function dustTick(dt) { dust.position.set(P.pos.x, P.pos.y, P.pos.z); const dp = dust.geometry.attributes.position; for (let i = 0; i < dp.count; i++) { let y = dp.getY(i) - dt * 0.25; if (y < 0) y = 5; dp.setY(i, y); } dp.needsUpdate = true; }
function loop() { const dt = Math.min(clock.getDelta(), 0.05); update(dt); renderer.render(scene, camera); requestAnimationFrame(loop); }

/* ---------- 시작 ---------- */
$('bSound').onclick = () => { soundOn = !soundOn; $('bSound').textContent = soundOn ? '소리 켬' : '소리 끔'; audioOn(); if (master) master.gain.value = soundOn ? 0.55 : 0; };
loadLevel('hub');
$('loading').remove(); show('title'); loop();
if (document.fonts) document.fonts.ready.then(() => { if (mode === 'title') loadLevel('hub'); else { updateSigns(); refreshMap(); } });
window.__game = { M, get mode() { return mode; }, get Q() { return Q; }, get L() { return L; }, P, enter, padKey, openMap, tryAttack, useSkill, jump, startQuiz, useItem, hurtPlayer, get run() { return run; }, setCls: c => { cls = c; AV.cls = c; buildPlayer(); } };
