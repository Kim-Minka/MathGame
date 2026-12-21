/* 공포·긴장감 연출 (12/20, Kay 요청): 화면 가장자리 어둠, 손전등 깜빡임, 멀리서 나는 소리, 그림자 언뜻 보임.
   큰 점프스케어는 넣지 않음(예전에 Kay가 뺌). 그림자는 메뉴의 "깜짝 효과 끄기"로 끌 수 있음. */
const FEAR = { vig: null, grey: null, nextGl: 8, nextSnd: 18, nextFlick: 35, shadow: null, shadowDone: {}, inArea: 0, area: '', pulse: 0 };
function fearVig() {
  if (FEAR.vig) return FEAR.vig;
  const d = document.createElement('div'); d.id = 'fearVig';
  d.style.cssText = 'position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity .4s;background:radial-gradient(ellipse at 50% 55%,rgba(0,0,0,0) 38%,rgba(0,0,0,.55) 72%,rgba(0,0,0,.92) 100%)';
  const cv = renderer.domElement; if (cv.parentNode) cv.parentNode.insertBefore(d, cv.nextSibling); else document.body.appendChild(d); FEAR.vig = d; return d; // 캔버스 바로 뒤: 버튼·글자는 가리지 않음
}
// 소리: 왼쪽·오른쪽·뒤에서 들리게 (StereoPanner)
function fearPan(pan, vol) { const p = AC.createStereoPanner ? AC.createStereoPanner() : null, g = AC.createGain(); g.gain.value = vol; if (p) { p.pan.value = pan; g.connect(p); p.connect(master); const w = AC.createGain(); w.gain.value = 0.5; p.connect(w); w.connect(bus); } else g.connect(master); return g; }
function fearNoise(out, at, dur, type, freq, vol, f2, q = 1) {
  if (!NB) hit(0, 0.01, 0.0001, 'lowpass', 100);
  const t = AC.currentTime + at, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = NB; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(freq, t); if (f2) f.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.8); s.stop(t + dur + 0.05);
}
function fearOsc(out, at, dur, type, f1, vol, f2) {
  const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f1, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.2, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.05);
}
const FEAR_SND = {
  steps(pan) { const o = fearPan(pan, 1); const n = 3 + Math.floor(Math.random() * 3), gap = 0.55 + Math.random() * 0.2; // 뒤에서 누가 걸어오는 발소리
    for (let i = 0; i < n; i++) { fearNoise(o, i * gap, 0.12, 'lowpass', 520, 0.09 + i * 0.015); fearNoise(o, i * gap + 0.02, 0.06, 'bandpass', 1400, 0.025); } },
  knock(pan) { const o = fearPan(pan, 1); [0, 0.32, 0.64].forEach(t => { fearNoise(o, t, 0.16, 'lowpass', 300, 0.22); fearOsc(o, t, 0.14, 'sine', 95, 0.12, 60); }); },
  creak(pan) { const o = fearPan(pan, 1); const f = 140 + Math.random() * 80; fearOsc(o, 0, 1.6, 'sawtooth', f, 0.018, f * 0.62); fearNoise(o, 0, 1.4, 'bandpass', 900, 0.02, 500, 4); },
  slam(pan) { const o = fearPan(pan, 1); fearNoise(o, 0, 0.9, 'lowpass', 220, 0.3, 60); fearOsc(o, 0, 0.7, 'sine', 70, 0.2, 38); },
  whisper(pan) { const o = fearPan(pan, 1); for (let i = 0; i < 5; i++) fearNoise(o, i * 0.17 + Math.random() * 0.05, 0.16, 'bandpass', 1500 + Math.random() * 1500, 0.05, null, 3); },
  breath(pan) { const o = fearPan(pan, 1); fearNoise(o, 0, 1.1, 'bandpass', 700, 0.05, 420, 1.5); fearNoise(o, 1.4, 0.9, 'bandpass', 520, 0.04, 800, 1.5); },
  drone() { const o = fearPan(0, 1); fearOsc(o, 0, 5, 'sine', 41, 0.07, 36); fearOsc(o, 0, 5, 'sine', 43.5, 0.05, 37); }, // 아주 낮은 웅 소리 (긴장)
  sting() { const o = fearPan(0, 1); fearOsc(o, 0, 1.2, 'sawtooth', 220, 0.025, 207); fearOsc(o, 0, 1.2, 'sawtooth', 233, 0.02, 220); fearNoise(o, 0, 0.8, 'highpass', 3000, 0.025, 6000); }
};
function fearPlay() {
  if (!AC) return;
  const near = CH ? Math.hypot(CH.o.position.x - P.pos.x, CH.o.position.z - P.pos.z) : 99;
  const ks = near < 25 ? ['breath', 'whisper', 'drone'] : ['steps', 'steps', 'knock', 'creak', 'slam', 'whisper', 'breath', 'drone'];
  const k = ks[Math.floor(Math.random() * ks.length)];
  const pan = k === 'steps' || k === 'breath' ? (Math.random() < 0.5 ? -0.85 : 0.85) : Math.random() * 1.6 - 0.8; // 발소리·숨소리는 바로 옆·뒤에서
  FEAR_SND[k](pan); FEAR.last = k;
}
// 그림자: 복도 끝에 사람 모양 그림자가 잠깐 서 있다가 사라짐
function fearShadowModel() {
  const g = new THREE.Group(), blk = new THREE.MeshBasicMaterial({ color: '#030303', fog: true });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.24, 1.55, 10), blk); body.position.y = 0.95; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), blk); head.position.y = 1.86; head.scale.y = 1.2; g.add(head);
  [-0.06, 0.06].forEach(x => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 5), new THREE.MeshBasicMaterial({ color: '#d8d8c8', fog: false })); e.position.set(x, 1.9, 0.15); g.add(e); });
  [-1, 1].forEach(s => { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.035, 1.05, 6), blk); a.position.set(s * 0.25, 1.05, 0); a.rotation.z = s * 0.08; g.add(a); });
  return g;
}
function fearShadowTry() {
  const mz = mazeOf(curArea); if (!mz) return false;
  const pc = mz.cell(P.pos.x, P.pos.z); if (!pc) return false;
  const d = mazeDist(mz, pc[0], pc[1]);
  const fx = Math.sin(P.rot), fz = Math.cos(P.rot); // 보고 있는 방향과 가장 가까운 칸 방향
  const di = Math.abs(fx) > Math.abs(fz) ? Math.sign(fx) : 0, dz = Math.abs(fx) > Math.abs(fz) ? 0 : Math.sign(fz);
  if (Math.max(Math.abs(fx), Math.abs(fz)) < 0.85) return false; // 비스듬히 볼 때는 안 함
  let best = 0;
  for (let k = 1; k <= 6; k++) { // 곧은 복도인지: 한 칸씩 갈수록 걸음 수가 1씩 늘어야 함
    const i = pc[0] + di * k, j = pc[1] - dz * k; // z가 커질수록 j는 작아짐 (mz.cell 참고)
    if (i < 0 || j < 0 || i >= mz.nx || j >= mz.nz || d[i][j] !== k) break; best = k;
  }
  if (best < 3) return false;
  const i = pc[0] + di * best, j = pc[1] - dz * best, o = fearShadowModel();
  o.position.set(mz.cx(i), mz.y, mz.cz(j)); o.rotation.y = Math.atan2(P.pos.x - o.position.x, P.pos.z - o.position.z);
  root.add(o); FEAR.shadow = { o, t: 0 }; return true;
}

// 화면을 조금 회색으로 (색을 빼고 대비를 살짝 올림) + 가끔 약하게 지지직
// CSS filter는 태블릿에서 화면이 끊길 수 있어서, WebGL로 한 번 더 그리며 색을 뺌 (가벼움)
const FPOST = { rt: null, sc: null, cam: null, on: false };
function fearPostInit() {
  if (FPOST.sc) return;
  const RT = renderer.capabilities.isWebGL2 && THREE.WebGLMultisampleRenderTarget ? THREE.WebGLMultisampleRenderTarget : THREE.WebGLRenderTarget;
  FPOST.rt = new RT(4, 4, { minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, format: THREE.RGBAFormat });
  const mat = new THREE.ShaderMaterial({ uniforms: { t: { value: FPOST.rt.texture } }, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: 'uniform sampler2D t; varying vec2 vUv; void main(){ vec3 c = texture2D(t, vUv).rgb; float l = dot(c, vec3(0.299, 0.587, 0.114)); vec3 r = mix(vec3(l), c, 0.42); r = (r - 0.5) * 1.07 + 0.5; gl_FragColor = vec4(r * 0.8, 1.0); }' });
  FPOST.sc = new THREE.Scene(); const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); q.frustumCulled = false; FPOST.sc.add(q);
  FPOST.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const orig = renderer.render.bind(renderer), sz = new THREE.Vector2();
  renderer.render = function (s, c) {
    if (!FPOST.on || s !== scene || renderer.getRenderTarget() !== null) return orig(s, c);
    renderer.getDrawingBufferSize(sz); if (FPOST.rt.width !== sz.x || FPOST.rt.height !== sz.y) FPOST.rt.setSize(sz.x, sz.y);
    renderer.setRenderTarget(FPOST.rt); orig(s, c); renderer.setRenderTarget(null); orig(FPOST.sc, FPOST.cam);
  };
}
function fearGrey(on) { fearPostInit(); FPOST.on = !!on; FEAR.grey = on ? 'post' : ''; }
function fearGlitch() {
  const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;pointer-events:none;mix-blend-mode:screen;opacity:.35';
  const n = 2 + Math.floor(Math.random() * 3);
  for (let i = 0; i < n; i++) { const b = document.createElement('div'), y = Math.random() * 100, h = 0.4 + Math.random() * 2.5;
    b.style.cssText = `position:absolute;left:${(Math.random() - 0.5) * 8}%;right:0;top:${y}%;height:${h}%;background:${['#ff2a2a', '#2affff', '#ffffff'][i % 3]}`; d.appendChild(b); }
  const cv = renderer.domElement; cv.parentNode.insertBefore(d, (FEAR.vig || cv).nextSibling);
  const dx = (Math.random() - 0.5) * 8; cv.style.transform = `translateX(${dx}px)`;
  if (AC) { const o = fearPan(Math.random() - 0.5, 1); fearNoise(o, 0, 0.09, 'highpass', 2500, 0.035); }
  setTimeout(() => { d.remove(); cv.style.transform = ''; }, 70 + Math.random() * 70);
}
function fearTick(dt) {
  const vig = fearVig();
  const play = mode === 'play' && L && L.id && L.id !== 'hub' && !(typeof PD !== 'undefined' && PD);
  fearGrey((mode === 'play' || mode === 'msg') && L && L.id && L.id !== 'hub');
  if (!play) { vig.style.opacity = '0'; window.FEAR_TK = 1; if (FEAR.shadow) { root.remove(FEAR.shadow.o); FEAR.shadow = null; } return; }
  if (FEAR.area !== curArea) { FEAR.area = curArea; FEAR.inArea = 0; }
  FEAR.inArea += dt;
  // 엔티티가 가까울수록 화면 가장자리가 더 어두워지고 두근거림처럼 움직임, 손전등이 흔들림
  const near = CH ? Math.hypot(CH.o.position.x - P.pos.x, CH.o.position.z - P.pos.z) : 99, nk = Math.max(0, Math.min(1, (22 - near) / 18));
  FEAR.pulse += dt * (1.2 + nk * 4);
  vig.style.opacity = String(Math.min(1, 0.62 + nk * 0.3 + Math.sin(FEAR.pulse * Math.PI) * 0.05 * (0.4 + nk)));
  window.FEAR_TK = nk > 0.25 ? (Math.random() < 0.05 * nk ? 0.25 : 1 - nk * 0.25 + Math.sin(time * 23) * 0.05 * nk) : 1;
  // 가끔 손전등이 스스로 깜빡임
  FEAR.nextFlick -= dt * (1 + nk * 2);
  if (FEAR.nextFlick <= 0) { FEAR.nextFlick = 40 + Math.random() * 50; if (P.torchOn && flickT <= 0) { flickT = 0.35 + Math.random() * 0.5; if (sfx.flicker) sfx.flicker(); } }
  // 약한 글리치: 6~15초마다 아주 잠깐 (엔티티가 가까우면 더 자주)
  FEAR.nextGl -= dt * (1 + nk * 2);
  if (FEAR.nextGl <= 0) { FEAR.nextGl = 6 + Math.random() * 9; fearGlitch(); }
  // 멀리서 나는 소리
  FEAR.nextSnd -= dt;
  if (FEAR.nextSnd <= 0) { FEAR.nextSnd = 16 + Math.random() * 22; fearPlay(); }
  // 그림자: 층(구역)마다 한 번, 들어오고 45초 뒤부터, 엔티티가 없을 때, 손전등이 켜져 있을 때
  if (FEAR.shadow) {
    const s = FEAR.shadow; s.t += dt; const dd = Math.hypot(s.o.position.x - P.pos.x, s.o.position.z - P.pos.z);
    if (s.t > 0.15 && !s.stung) { s.stung = true; FEAR_SND.sting(); }
    if (s.t > 1.5 || dd < 6 || CH) { root.remove(s.o); FEAR.shadow = null; if (AC) FEAR_SND.whisper(0); }
  } else if (S.scare !== false && !CH && P.torchOn && FEAR.inArea > 45 && !FEAR.shadowDone[L.id + curArea] && Math.random() < dt * 0.02) {
    if (fearShadowTry()) FEAR.shadowDone[L.id + curArea] = true;
  }
}
{ const _st = shopTick; shopTick = function (dt) { _st(dt); fearTick(dt); }; }
{ const _ss = shopSetup; shopSetup = function () { _ss(); FEAR.shadowDone = {}; FEAR.nextSnd = 12 + Math.random() * 10; FEAR.area = ''; if (FEAR.shadow) { root.remove(FEAR.shadow.o); FEAR.shadow = null; } }; }
