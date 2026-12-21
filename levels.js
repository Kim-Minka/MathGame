/* 레벨: 저택 중앙 홀, 던전들 */
const DUNGEONS = [
  { id: 'd1', name: 'Backrooms', unit: '분수의 나눗셈', color: '#a8642f' },
  { id: 'd2', name: 'Backrooms', unit: '소수의 나눗셈', color: '#2d5fb8' },
  { id: 'd3', name: 'Backrooms', unit: '비와 비율 · 비례식', color: '#c4262e' },
  { id: 'd4', name: 'Backrooms', unit: '그래프 · 공간과 입체', color: '#7a4bb0' },
  { id: 'd5', name: 'Backrooms', unit: '각기둥 · 겉넓이와 부피', color: '#3d8fd0' },
  { id: 'd6', name: 'Backrooms', unit: '원 · 원기둥 · 원뿔 · 구', color: '#55555f' }
];
const LEVELS = {};
const isBuilt = id => !!LEVELS[id];
// 단원 차례대로: 앞 던전을 깨야 다음 던전이 열림
const isOpen = id => { const i = DUNGEONS.findIndex(d => d.id === id); return isBuilt(id) && (i === 0 || !!S.progress[DUNGEONS[i - 1].id]); };
const dInfo = id => DUNGEONS.find(d => d.id === id);

/* 문: 열린 문은 빛나는 문, 닫힌 문은 자물쇠 */
function door(x, z, rotY, target, open, lines, col) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; root.add(g);
  const frame = mat('#3a2212');
  mesh(new THREE.BoxGeometry(0.35, 3.4, 0.5), frame, -1.2, 1.7, 0, g); mesh(new THREE.BoxGeometry(0.35, 3.4, 0.5), frame, 1.2, 1.7, 0, g);
  mesh(new THREE.BoxGeometry(2.9, 0.4, 0.55), frame, 0, 3.5, 0, g);
  if (open) {
    mesh(new THREE.PlaneGeometry(2.1, 3.2), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85 }), 0, 1.6, 0.05, g);
    mesh(new THREE.PlaneGeometry(1.5, 2.6), new THREE.MeshBasicMaterial({ color: '#fff6d8', transparent: true, opacity: 0.35 }), 0, 1.5, 0.07, g);
    const l = plight(col, 1.2, 7, x + Math.sin(rotY) * 1.2, 2, z + Math.cos(rotY) * 1.2, 0.2);
  } else {
    mesh(new THREE.BoxGeometry(2.1, 3.2, 0.12), texMat(rep(TEX.wood, 1, 1.5)), 0, 1.6, 0.02, g);
    mesh(new THREE.BoxGeometry(0.4, 0.5, 0.15), mat('#8a8a95'), 0, 1.5, 0.12, g);
  }
  const sp = signSprite(x + Math.sin(rotY) * 0.4, 4.35, z + Math.cos(rotY) * 0.4, 3.4, 1.1); sp.userData.set(lines, open ? col : '#3a3a44');
  const d = { x: x + Math.sin(rotY) * 0.9, z: z + Math.cos(rotY) * 0.9, target, open };
  L.doors.push(d); return d;
}

/* ---------- 저택 중앙 홀 ---------- */
LEVELS.hub = () => {
  newLevel('hub');
  L.title = '저택 중앙 홀'; L.spawn.set(0, 0, 6); L.spawnRot = Math.PI;
  floor(-12, 10, 12, -12, 0, TEX.wood, 3);
  wall(-12.5, 10, 12.5, 10.5, 0, TEX.paper, '#c99a3c'); wall(-12.5, -12, 12.5, -12.5, 0, TEX.paper, '#c99a3c');
  wall(-12.5, 10.5, -12, -12.5, 0, TEX.paper, '#c99a3c'); wall(12, 10.5, 12.5, -12.5, 0, TEX.paper, '#c99a3c');
  // 둥근 양탄자와 별
  mesh(new THREE.CylinderGeometry(4.2, 4.2, 0.04, 20), mat('#7a1d22'), 0, 0.02, 0);
  mesh(new THREE.CylinderGeometry(3.6, 3.6, 0.05, 20), mat('#a8272e'), 0, 0.03, 0);
  const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 1.1 : 2.6, a = i / 10 * Math.PI * 2 - Math.PI / 2; i ? star.lineTo(Math.cos(a) * r, Math.sin(a) * r) : star.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
  mesh(new THREE.ShapeGeometry(star), mat('#f4c34e', '#4a3a08'), 0, 0.06, 0).rotation.x = -Math.PI / 2;
  xmasTree(-9, -9, 1.1); xmasTree(9, -9, 1.1);
  [[-11.4, 9.4], [11.4, 9.4], [-11.4, -11.4], [11.4, -11.4]].forEach(([x, z]) => candy(x, z));
  windowAt(-6, 0, 9.8, Math.PI); windowAt(6, 0, 9.8, Math.PI);
  // 샹들리에
  [[-4, 0], [4, 0]].forEach(([x, z]) => { mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 4), mat('#222'), x, 4.2, z); mesh(new THREE.TorusGeometry(0.6, 0.06, 4, 10), mat('#c99a3c'), x, 3.6, z).rotation.x = Math.PI / 2; for (let i = 0; i < 5; i++) mesh(new THREE.ConeGeometry(0.06, 0.18, 4), mat('#ffcf5a', '#ff9a1a'), x + Math.cos(i * 1.26) * 0.6, 3.78, z + Math.sin(i * 1.26) * 0.6); plight('#ffcf8a', 1.0, 12, x, 3.4, z, 0.08); });
  // 지도
  wallMap(0, 2.5, -11.85, 0, 3.2);
  // 던전 문 6개
  const pos = { d1: [-11.75, -5, Math.PI / 2], d2: [-11.75, 3, Math.PI / 2], d3: [-6, -11.75, 0], d4: [6, -11.75, 0], d5: [11.75, -5, -Math.PI / 2], d6: [11.75, 3, -Math.PI / 2] };
  DUNGEONS.forEach((d, i) => {
    const [x, z, r] = pos[d.id], open = isOpen(d.id), pr = S.progress[d.id];
    const status = pr ? `클리어 ${'★'.repeat(pr.stars)}${'☆'.repeat(3 - pr.stars)}` : open ? d.unit : `${i}번을 깨면 열려요`;
    door(x, z, r, d.id, open, [`${i + 1}. ${d.name}`, status], d.color);
  });
  L.areas = [{ id: 'hub', name: '저택 중앙 홀', sub: '빛나는 문으로 들어가세요', test: () => true }];
};

/* ---------- 지도 그리기 ---------- */
function drawMap(cv, live) {
  const g = cv.getContext('2d'), W = cv.width, H = cv.height;
  g.fillStyle = '#efe2c4'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#8a5a2c'; g.lineWidth = 10; g.strokeRect(8, 8, W - 16, H - 16);
  g.fillStyle = '#5a2f1d'; g.font = '44px Jua, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('크리스마스 저택 지도', W / 2, 52);
  const hall = { x: W / 2 - 150, y: 230, w: 300, h: 230 };
  const R = { d1: [70, 250], d2: [70, 410], d3: [W / 2 - 290, 100], d4: [W / 2 + 20, 100], d5: [W - 330, 250], d6: [W - 330, 410] };
  // 복도
  g.strokeStyle = '#b89a6a'; g.lineWidth = 18;
  DUNGEONS.forEach(d => { const [x, y] = R[d.id]; g.beginPath(); g.moveTo(W / 2, hall.y + hall.h / 2); g.lineTo(x + 130, y + 55); g.stroke(); });
  // 홀
  g.fillStyle = '#7a1d22'; g.fillRect(hall.x, hall.y, hall.w, hall.h);
  g.fillStyle = '#f4c34e'; g.font = '38px Jua, sans-serif'; g.fillText('중앙 홀', W / 2, hall.y + hall.h / 2 - 10);
  if (live.where === 'hub') { g.fillStyle = '#fff'; g.font = '26px Jua, sans-serif'; g.fillText('★ 지금 여기', W / 2, hall.y + hall.h / 2 + 34); }
  DUNGEONS.forEach((d, i) => {
    const [x, y] = R[d.id], pr = S.progress[d.id], built = isOpen(d.id), here = live.where === d.id;
    g.fillStyle = built ? d.color : '#9a958a'; g.fillRect(x, y, 260, 110);
    if (here) { g.strokeStyle = '#ff2a2a'; g.lineWidth = 8; g.strokeRect(x - 4, y - 4, 268, 118); }
    g.fillStyle = '#fff'; g.font = '30px Jua, sans-serif'; g.fillText(`${i + 1}. ${d.name}`, x + 130, y + 30);
    g.font = '21px Jua, sans-serif'; g.fillText(d.unit, x + 130, y + 62);
    g.fillText(here ? '★ 지금 여기' : pr ? `클리어 ${'★'.repeat(pr.stars)}${'☆'.repeat(3 - pr.stars)}` : built ? '열림' : '잠김', x + 130, y + 90);
  });
  // 현재 던전 진행
  if (live.floors) {
    const y = H - 110; g.fillStyle = '#5a2f1d'; g.font = '26px Jua, sans-serif'; g.fillText(`${live.title} 진행 상황`, W / 2, y - 32);
    const n = live.floors.length, bw = (W - 80) / n;
    live.floors.forEach((f, i) => {
      const x = 40 + i * bw; g.fillStyle = f.done ? '#2f8a4a' : f.here ? '#d42b33' : '#8a7a62'; g.fillRect(x + 6, y, bw - 12, 70);
      g.fillStyle = '#fff'; g.font = '22px Jua, sans-serif'; g.fillText(f.name, x + bw / 2, y + 24); g.font = '19px Jua, sans-serif'; g.fillText(f.info, x + bw / 2, y + 52);
    });
  }
}
