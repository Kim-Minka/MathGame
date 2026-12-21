/* 분수의 나눗셈 문제 생성기 (6학년 1학기·2학기). 정답은 정확한 분수 계산으로 만들고 verify()로 다시 검사한다. */
(function (root) {
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const F = (n, d = 1) => { if (d === 0) throw new Error('분모 0'); if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); return { n: n / g, d: d / g }; };
  const raw = (n, d) => ({ n, d }); // 약분하지 않은 분수(문제 표시용)
  const mul = (a, b) => F(a.n * b.n, a.d * b.d);
  const div = (a, b) => F(a.n * b.d, a.d * b.n);
  const eq = (a, b) => a.n * b.d === b.n * a.d;
  const val = a => a.n / a.d;
  const ri = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];

  // 분수 → HTML (대분수로 표시). mixed=false면 가분수 그대로.
  function html(f, mixed = true) {
    const n = f.n, d = f.d;
    if (d === 1) return `<span class="num">${n}</span>`;
    const w = Math.floor(n / d), r = n % d;
    if (mixed && w > 0) return `<span class="num">${w}</span>${fr(r, d)}`;
    return fr(n, d);
  }
  const fr = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
  function text(f) { const w = Math.floor(f.n / f.d), r = f.n % f.d; if (f.d === 1) return String(f.n); return w ? `${w} ${r}/${f.d}` : `${f.n}/${f.d}`; }

  // 문제에 보이는 수: {f: 값, mixed: 대분수로 보일지}
  const show = (f, mixed) => html(f, mixed);
  const op = '<span class="op">÷</span>';

  const properFrac = (dLo, dHi) => { for (;;) { const d = ri(dLo, dHi), n = ri(1, d - 1); if (gcd(n, d) === 1) return raw(n, d); } };
  const mixedFrac = (wHi, dLo, dHi) => { const w = ri(1, wHi), p = properFrac(dLo, dHi); return raw(w * p.d + p.n, p.d); };

  const T = {
    A1: { name: '(자연수)÷(자연수)', level: '6-1',
      hint: '나누어지는 수를 분자, 나누는 수를 분모로 써요. 예: 3÷4 = 3/4',
      make() { const b = ri(2, 9); let a; do a = ri(1, 12); while (a % b === 0); return { a: raw(a, 1), b: raw(b, 1), q: `${a}${op}${b}의 몫을 분수로 나타내세요.` }; } },
    A2: { name: '(분수)÷(자연수) 분자가 나누어떨어짐', level: '6-1',
      hint: '분자가 자연수로 나누어떨어지면 분자만 나누면 돼요. 예: 6/7÷3 = (6÷3)/7',
      make() { for (;;) { const b = ri(2, 5), n = b * ri(1, 3), d = ri(n + 1, n + 8); if (gcd(n, d) === 1) return { a: raw(n, d), b: raw(b, 1), q: `${show(raw(n, d))}${op}${b}` }; } } },
    A3: { name: '(분수)÷(자연수)', level: '6-1',
      hint: '(분수)÷(자연수)는 (분수)×(1/자연수)로 바꾸어 계산해요.',
      make() { for (;;) { const a = properFrac(5, 16), b = ri(3, 12); if (a.n % b) return { a, b: raw(b, 1), q: `${show(a)}${op}${b}` }; } } },
    A4: { name: '(대분수)÷(자연수)', level: '6-1',
      hint: '대분수를 가분수로 바꾼 다음 ×(1/자연수)를 해요.',
      make() { const a = mixedFrac(7, 3, 12), b = ri(3, 12); return { a, b: raw(b, 1), q: `${show(a, true)}${op}${b}` }; } },
    A6: { name: '(가분수)÷(자연수)', level: '6-1',
      hint: '가분수는 그대로 두고 ×(1/자연수)를 해요. 답은 대분수로 바꿔도 돼요.',
      make() { for (;;) { const d = ri(3, 12), n = ri(d + 1, d * 6), b = ri(3, 11); if (gcd(n, d) === 1 && n % d) return { a: raw(n, d), b: raw(b, 1), q: `${show(raw(n, d), false)}${op}${b}` }; } } },
    A5: { name: '문장제: 똑같이 나누기', level: '6-1', word: true,
      hint: '식을 먼저 세워요: (전체 양) ÷ (나누는 수)',
      make() {
        const a = Math.random() < 0.25 ? properFrac(5, 15) : mixedFrac(6, 3, 12), b = ri(3, 12);
        const t = pick([
          ['리본', 'm', `리본 ${show(a)} m를 ${b}명이 똑같이 나누어 가지면 한 명은 몇 m를 가지나요?`],
          ['반죽', 'kg', `쿠키 반죽 ${show(a)} kg을 틀 ${b}개에 똑같이 나누어 담으면 한 틀에 몇 kg을 담나요?`],
          ['주스', 'L', `코코아 ${show(a)} L를 컵 ${b}개에 똑같이 나누어 따르면 한 컵에 몇 L인가요?`],
          ['설탕', 'kg', `설탕 ${show(a)} kg을 진저브레드 ${b}판에 똑같이 뿌리면 한 판에 몇 kg인가요?`]]);
        return { a, b: raw(b, 1), q: t[2], unit: t[1] };
      } },
    A7: { name: '문장제: 둘레로 한 변 구하기', level: '6-1', word: true,
      hint: '정다각형의 둘레 ÷ 변의 수 = 한 변의 길이',
      make() { const n = pick([3, 4, 5, 6]), a = Math.random() < 0.3 ? properFrac(5, 15) : mixedFrac(7, 3, 12), nm = { 3: '정삼각형', 4: '정사각형', 5: '정오각형', 6: '정육각형' }[n];
        return { a, b: raw(n, 1), q: `둘레가 ${show(a)} m인 ${nm} 모양 쿠키 틀이 있어요. 한 변의 길이는 몇 m인가요?`, unit: 'm' }; } },
    B7: { name: '문장제: 1 m(1 L)만큼의 양', level: '6-2', word: true,
      hint: '전체 양 ÷ 길이(들이) = 1 m(1 L)만큼의 양',
      make() { const a = Math.random() < 0.3 ? properFrac(4, 12) : mixedFrac(6, 3, 10), b = Math.random() < 0.5 ? properFrac(3, 9) : mixedFrac(2, 2, 6), t = pick([[`길이가 ${show(b)} m인 초콜릿 막대의 무게가 ${show(a)} kg이에요. 1 m의 무게는 몇 kg인가요?`, 'kg'], [`페인트 ${show(b)} L로 벽 ${show(a)} m²를 칠했어요. 1 L로는 몇 m²를 칠할 수 있나요?`, 'm²']]);
        return { a, b, q: t[0], unit: t[1] }; } },
    B1: { name: '분모가 같은 (분수)÷(분수)', level: '6-2',
      hint: '분모가 같으면 분자끼리 나누면 돼요: (분자)÷(분자)',
      make() { for (;;) { const d = ri(7, 15), bn = ri(2, 6), an = Math.random() < 0.35 ? bn * ri(2, 4) : ri(1, d - 1); if (an < d && an !== bn && gcd(an, d) === 1 && gcd(bn, d) === 1) return { a: raw(an, d), b: raw(bn, d), q: `${show(raw(an, d))}${op}${show(raw(bn, d))}` }; } } },
    B2: { name: '분모가 다른 (분수)÷(분수)', level: '6-2',
      hint: '나누는 분수를 뒤집어서 곱해요: ÷(b/c) → ×(c/b)',
      make() { for (;;) { const a = properFrac(4, 16), b = properFrac(4, 16); if (a.d !== b.d && a.d % b.d && b.d % a.d) return { a, b, q: `${show(a)}${op}${show(b)}` }; } } },
    B3: { name: '(자연수)÷(분수)', level: '6-2',
      hint: '(자연수)÷(분수)는 (자연수)×(뒤집은 분수)예요.',
      make() { const b = properFrac(3, 9), a = Math.random() < 0.5 ? b.n * ri(2, 5) : ri(3, 12); return { a: raw(a, 1), b, q: `${a}${op}${show(b)}` }; } },
    B4: { name: '대분수가 있는 (분수)÷(분수)', level: '6-2',
      hint: '대분수를 가분수로 바꾼 뒤, 나누는 수를 뒤집어 곱해요.',
      make() { const a = mixedFrac(6, 3, 11), b = Math.random() < 0.3 ? properFrac(3, 10) : mixedFrac(3, 2, 8); return { a, b, q: `${show(a, true)}${op}${show(b, true)}` }; } },
    B5: { name: '문장제: 몇 번 담을 수 있나', level: '6-2', word: true,
      hint: '식을 먼저 세워요: (전체 양) ÷ (한 번에 쓰는 양)',
      make() {
        const b = Math.random() < 0.6 ? properFrac(4, 15) : mixedFrac(2, 2, 7), k = ri(4, 15), a = mul(b, raw(k, 1));
        const t = pick([
          `설탕 ${show(a)} kg을 한 봉지에 ${show(b)} kg씩 담으면 몇 봉지가 되나요?`,
          `포장 끈 ${show(a)} m로 선물 하나에 ${show(b)} m씩 쓰면 선물 몇 개를 묶을 수 있나요?`,
          `코코아 ${show(a)} L를 한 컵에 ${show(b)} L씩 따르면 몇 컵이 되나요?`]);
        return { a, b, q: t };
      } },
    B6: { name: '문장제: 넓이로 길이 구하기', level: '6-2', word: true,
      hint: '(직사각형의 넓이) = (가로) × (세로) 이니까 (가로) = (넓이) ÷ (세로)',
      make() { const a = mixedFrac(6, 3, 10), b = Math.random() < 0.4 ? properFrac(3, 10) : mixedFrac(2, 2, 7); return { a, b, q: `넓이가 ${show(a)} m²인 직사각형 쿠키 판의 세로가 ${show(b)} m예요. 가로는 몇 m인가요?`, unit: 'm' }; } }
  };

  const POOLS = { // 계산 문제는 조금, 문장제를 많이
    zone1: ['A3', 'A4', 'A6', 'A5', 'A5', 'A5', 'A7', 'A7', 'A7'],
    zone2: ['B2', 'B4', 'B5', 'B5', 'B6', 'B6', 'B7', 'B7'],
    boss: ['A5', 'A7', 'B5', 'B6', 'B7', 'B4', 'A4']
  };

  function explain(a, b, ans) {
    const flip = b.d === 1 ? raw(1, b.n) : raw(b.d, b.n);
    const prod = raw(a.n * flip.n, a.d * flip.d);
    let s = `${html(a, false)}${op}${html(b, false)} = ${html(a, false)}<span class="op">×</span>${html(flip, false)} = ${html(prod, false)}`;
    if (prod.n !== ans.n || prod.d !== ans.d || (ans.d !== 1 && ans.n > ans.d)) s += ` = ${html(ans)}`;
    return s;
  }

  function distractors(a, b, ans) {
    const c = [mul(a, b), div(b, a), F(a.n * b.n, a.d * b.d * 2), F(ans.n + 1, ans.d), F(Math.max(1, ans.n - 1), ans.d), F(a.n, a.d * b.n), F(ans.n * 2, ans.d)];
    if (b.d !== 1) c.unshift(F(a.n * b.n, a.d * b.d) /* 그냥 곱함 */, F(a.d * b.n, a.n * b.d) /* 앞을 뒤집음 */);
    const out = [];
    for (const f of c) if (f.n > 0 && !eq(f, ans) && !out.some(o => eq(o, f))) out.push(f);
    while (out.length < 3) { const f = F(ri(1, 20), ri(2, 12)); if (!eq(f, ans) && !out.some(o => eq(o, f))) out.push(f); }
    return out.slice(0, 3);
  }

  let seq = 0;
  function make(type, opts = {}) {
    const t = T[type], m = t.make(), ans = div(m.a, m.b);
    const p = { id: ++seq, type, name: t.name, level: t.level, q: m.q, a: m.a, b: m.b, ans, unit: m.unit || '', hint: t.hint, explain: explain(m.a, m.b, ans) };
    const choice = opts.choice ?? (!t.word && Math.random() < 0.15);
    if (choice) {
      const opts4 = [ans, ...distractors(m.a, m.b, ans)].sort(() => Math.random() - 0.5);
      p.choices = opts4; p.correct = opts4.findIndex(f => eq(f, ans));
    }
    return p;
  }
  function fromPool(pool, opts) { return make(pick(POOLS[pool]), opts); }

  // 사용자 입력(자연수, 분자, 분모) → 분수 또는 null
  function parseInput(w, n, d) {
    w = w === '' ? 0 : +w; const hasF = n !== '' || d !== '';
    if (!hasF) return w > 0 ? F(w, 1) : null;
    if (n === '' || d === '' || +d === 0) return null;
    return F(w * +d + +n, +d);
  }
  function judge(p, input) { return !!input && eq(input, p.ans); }
  function isNeat(input, rawN, rawD, w) { // 기약분수·대분수로 썼는지
    if (rawN === '' && rawD === '') return true; const n = +rawN, d = +rawD; return gcd(n, d) === 1 && n < d;
  }

  // 독립 검사: 문제의 a, b를 소수로 나눈 값이 정답과 같은지, 보기에 정답이 정확히 하나인지
  function verify(p) {
    const ok = Math.abs(val(p.a) / val(p.b) - val(p.ans)) < 1e-9 && p.ans.n > 0 && gcd(p.ans.n, p.ans.d) === 1;
    if (!ok) return false;
    if (p.choices) { const c = p.choices.filter(f => eq(f, p.ans)).length; if (c !== 1 || !eq(p.choices[p.correct], p.ans) || p.choices.length !== 4) return false; }
    return true;
  }

  root.FracMath = { F, raw, mul, div, eq, val, html, text, T, POOLS, make, fromPool, parseInput, judge, isNeat, verify };
})(typeof window !== 'undefined' ? window : globalThis);
