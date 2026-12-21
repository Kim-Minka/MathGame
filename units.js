/* 6학년 나머지 단원 문제 생성기. 답은 정수 계산으로 만들고, check()가 다른 방법으로 다시 계산해 검사한다.
   문제 종류(kind): 'num' 숫자 입력(소수점 가능), 'choice' 보기 고르기. 분수의 나눗셈은 math.js(FracMath)가 맡는다. */
(function (root) {
  const ri = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const r6 = x => Math.round(x * 1e6) / 1e6;
  const fmt = x => { x = r6(x); return String(x); };           // 6.50 → "6.5"
  const dstr = (n, k) => fmt(n / 10 ** k);                       // 정수 n을 소수 k자리로
  const op = s => `<span class="op">${s}</span>`;
  const SV = (w, h, inner) => `<svg class="fig" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
  const tx = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 15}" text-anchor="${o.anchor || 'middle'}" fill="${o.fill || '#24170d'}" font-family="Gowun Dodum, sans-serif" font-weight="700">${s}</text>`;
  const PAL = ['#d42b33', '#2f8a4a', '#f4c34e', '#2d5fb8', '#8a5530', '#7a4bb0'];
  const hasB = w => { w = String(w).replace(/<[^>]+>/g, '').trim(); const c = w.charCodeAt(w.length - 1); if (c >= 0xAC00 && c <= 0xD7A3) return (c - 0xAC00) % 28 !== 0; if (/[0-9]$/.test(w)) return '013678'.includes(w.slice(-1)); return false; };
  const J = (w, a, b) => w + (hasB(w) ? a : b); // 받침에 맞는 조사
  const NG = ['', '', '', '삼', '사', '오', '육', '칠', '팔', '구', '십'];

  /* 보기 4개 만들기: 정답과 겹치지 않는 오답을 key로 구분 */
  function choices(right, wrongs, key = String, render = String) {
    const out = [right], seen = new Set([key(right)]);
    for (const w of wrongs) { const k = key(w); if (!seen.has(k) && out.length < 4) { seen.add(k); out.push(w); } }
    if (out.length < 4) return null;
    const s = shuffle(out);
    return { choices: s.map(render), correct: s.findIndex(c => key(c) === key(right)), keys: s.map(key) };
  }

  const T = {};
  const def = (id, o) => { T[id] = Object.assign({ id }, o); };

  /* ================= 던전 2: 소수의 나눗셈 ================= */
  def('C1', { name: '(소수)÷(자연수)', level: '6-1', hint: '자연수의 나눗셈처럼 계산하고, 몫의 소수점은 나누어지는 수의 소수점 위치에 맞춰 찍어요.',
    make() { const b = ri(3, 14), k = pick([1, 2, 2]), q = ri(k === 1 ? 21 : 101, k === 1 ? 199 : 999); return { kind: 'num', p: { a: q * b, b, k }, q: `${dstr(q * b, k)}${op('÷')}${b}`, ans: q / 10 ** k, ex: `${q * b}÷${b}=${q} 이므로 ${dstr(q * b, k)}÷${b}=${dstr(q, k)}` }; },
    check: p => p.a / 10 ** p.k / p.b });
  def('C2', { name: '몫이 1보다 작은 (소수)÷(자연수)', level: '6-1', hint: '나누어지는 수가 나누는 수보다 작으면 몫의 일의 자리에 0을 써요.',
    make() { const b = ri(3, 9); let q; do q = ri(11, 99); while (q * b >= 100 || q % 10 === 0); return { kind: 'num', p: { a: q * b, b, k: 2 }, q: `${dstr(q * b, 2)}${op('÷')}${b}`, ans: q / 100, ex: `${q * b}÷${b}=${q} 이므로 ${dstr(q * b, 2)}÷${b}=${dstr(q, 2)}` }; },
    check: p => p.a / 100 / p.b });
  def('C3', { name: '소수점 아래 0을 내려 계산하기', level: '6-1', hint: '나누어떨어지지 않으면 소수점 아래 끝자리에 0이 있다고 생각하고 계속 나눠요.',
    make() { for (;;) { const b = pick([4, 5, 8]), a = ri(11, 99); if (a % b && (a * 100) % b === 0 && a % 10) return { kind: 'num', p: { a, b }, q: `${dstr(a, 1)}${op('÷')}${b}`, ans: r6(a / 10 / b), ex: `${J(dstr(a, 1), '을', '를')} ${dstr(a, 1)}0, ${dstr(a, 1)}00으로 보고 나누면 ${fmt(a / 10 / b)}` }; } },
    check: p => p.a / 10 / p.b });
  def('C4', { name: '(자연수)÷(자연수)의 몫을 소수로', level: '6-1', hint: '나누어떨어질 때까지 소수점 아래에 0을 붙여 가며 나눠요.',
    make() { for (;;) { const b = pick([2, 4, 5, 8, 20, 25]), a = ri(3, 40); if (a % b) return { kind: 'num', p: { a, b }, q: `${a}${op('÷')}${b}의 몫을 소수로 나타내세요.`, ans: a / b, ex: `${a}÷${b}=${fmt(a / b)}` }; } },
    check: p => p.a / p.b });
  def('C5', { name: '문장제: 소수를 똑같이 나누기', level: '6-1', word: true, hint: '(전체 양)÷(나누는 수)로 식을 세워요.',
    make() { const b = ri(4, 15), q = ri(23, 299), a = q * b; const t = pick([['m', `리본 ${dstr(a, 2)} m를 ${b}명이 똑같이 나누면 한 명은 몇 m를 가지나요?`], ['L', `장난감 기차 기름 ${dstr(a, 2)} L를 기차 ${b}대에 똑같이 넣으면 한 대에 몇 L인가요?`], ['kg', `블록 ${dstr(a, 2)} kg을 상자 ${b}개에 똑같이 담으면 한 상자에 몇 kg인가요?`]]);
      return { kind: 'num', p: { a, b }, q: t[1], unit: t[0], ans: q / 100, ex: `${dstr(a, 2)}÷${b}=${dstr(q, 2)}` }; },
    check: p => p.a / 100 / p.b });
  def('C6', { name: '문장제: 한 개의 무게·길이', level: '6-1', word: true, hint: '똑같은 것 여러 개의 양을 개수로 나누면 한 개의 양이에요.',
    make() { const b = ri(4, 15), q = ri(23, 499), a = q * b; const t = pick([['kg', `똑같은 나무 블록 ${b}개의 무게가 ${dstr(a, 2)} kg이에요. 블록 한 개의 무게는 몇 kg인가요?`], ['m', `똑같은 길이의 기차 레일 ${b}개를 이었더니 ${dstr(a, 2)} m가 되었어요. 레일 한 개의 길이는 몇 m인가요?`], ['L', `물감 ${dstr(a, 2)} L를 병 ${b}개에 똑같이 나누어 담았어요. 한 병에 몇 L씩 담았나요?`]]);
      return { kind: 'num', p: { a, b }, q: t[1], unit: t[0], ans: q / 100, ex: `${dstr(a, 2)}÷${b}=${dstr(q, 2)}` }; },
    check: p => p.a / 100 / p.b });
  def('D6', { name: '문장제: (소수)÷(소수)', level: '6-2', word: true, hint: '전체 양 ÷ 한 번에 쓰는 양, 소수점을 똑같이 옮겨 계산해요.',
    make() { const b = ri(13, 89), q = ri(6, 35); if (b % 10 === 0) return this.make(); const a = b * q; const t = pick([['개', `리본 ${dstr(a, 1)} m를 ${dstr(b, 1)} m씩 자르면 리본 몇 개가 되나요?`], ['일', `장난감 공장에서 페인트를 하루에 ${dstr(b, 1)} L씩 써요. 페인트 ${dstr(a, 1)} L는 며칠 동안 쓸 수 있나요?`], ['km', `썰매 자동차가 연료 ${dstr(b, 1)} L로 ${dstr(a, 1)} km를 가요. 연료 1 L로는 몇 km를 가나요?`]]);
      return { kind: 'num', p: { a, b }, q: t[1], unit: t[0], ans: q, ex: `${dstr(a, 1)}÷${dstr(b, 1)} = ${a}÷${b} = ${q}` }; },
    check: p => (p.a / 10) / (p.b / 10) });
  def('D1', { name: '자릿수가 같은 (소수)÷(소수)', level: '6-2', hint: '두 수의 소수점을 똑같이 오른쪽으로 옮겨 자연수의 나눗셈으로 바꿔요.',
    make() { const k = pick([1, 2, 2]), b = ri(k === 1 ? 3 : 12, k === 1 ? 19 : 89), q = ri(4, k === 1 ? 35 : 25); return { kind: 'num', p: { a: q * b, b, k }, q: `${dstr(q * b, k)}${op('÷')}${dstr(b, k)}`, ans: q, ex: `${dstr(q * b, k)}÷${dstr(b, k)} = ${q * b}÷${b} = ${q}` }; },
    check: p => p.a / p.b });
  def('D2', { name: '자릿수가 다른 (소수)÷(소수)', level: '6-2', hint: '나누는 수가 자연수가 되도록 두 수의 소수점을 똑같이 옮겨요.',
    make() { const b = ri(13, 89), q = ri(21, 99); if (b % 10 === 0) return this.make(); return { kind: 'num', p: { a: q * b, b }, q: `${dstr(q * b, 2)}${op('÷')}${dstr(b, 1)}`, ans: q / 10, ex: `${dstr(q * b, 2)}÷${dstr(b, 1)} = ${dstr(q * b, 1)}÷${b} = ${dstr(q, 1)}` }; },
    check: p => p.a / 100 / (p.b / 10) });
  def('D3', { name: '(자연수)÷(소수)', level: '6-2', hint: '나누는 소수를 자연수로 만들려고 옮긴 만큼 자연수 뒤에 0을 붙여요.',
    make() { for (;;) { const b = pick([2, 4, 5, 8, 12, 15, 25, 35, 45]), k = b >= 10 ? 2 : 1, q = ri(2, 30), a = q * b; if (a % 10 ** k === 0) return { kind: 'num', p: { a, b, k }, q: `${a / 10 ** k}${op('÷')}${dstr(b, k)}`, ans: q, ex: `${a / 10 ** k}÷${dstr(b, k)} = ${a}÷${b} = ${q}` }; } },
    check: p => p.a / 10 ** p.k / (p.b / 10 ** p.k) });
  def('D4', { name: '몫을 반올림하여 나타내기', level: '6-2', hint: '구하려는 자리보다 한 자리 아래까지 계산한 뒤 반올림해요.',
    make() { for (;;) { const a = ri(21, 99), b = pick([3, 6, 7, 9]); if ((a * 100) % b) { const q2 = Math.floor(a * 10 / b), q3 = Math.floor(a * 100 / b), ans1 = Math.floor((q2 + 5) / 10);
          return { kind: 'num', p: { a, b }, q: `${dstr(a, 1)}${op('÷')}${b}의 몫을 반올림하여 소수 첫째 자리까지 나타내세요.`, ans: ans1 / 10, ex: `${dstr(a, 1)}÷${b}=${dstr(q3, 3)}… → 소수 둘째 자리에서 반올림하면 ${dstr(ans1, 1)}` }; } } },
    check: p => Math.round(p.a / 10 / p.b * 10 + 1e-9) / 10 });
  def('D5', { name: '문장제: 나누어 담고 남는 양', level: '6-2', word: true, hint: '몫은 자연수까지만 구하고, 남는 양 = 전체 - (담은 수 × 한 번에 담는 양)',
    make() { const b = ri(3, 9), n = ri(4, 15), rem = ri(1, b * 10 - 1), a = n * b * 10 + rem; if (rem % 10 === 0) return this.make(); const askRem = Math.random() < 0.5;
      return { kind: 'num', p: { a, b, askRem }, unit: askRem ? 'L' : '병', q: `포도 주스 ${dstr(a, 1)} L를 한 병에 ${b} L씩 담으려고 해요. ${askRem ? '담고 남는 주스는 몇 L인가요?' : '몇 병까지 가득 담을 수 있나요?'}`, ans: askRem ? rem / 10 : n, ex: `${dstr(a, 1)}÷${b} → ${n}병을 담고 ${dstr(rem, 1)} L가 남아요.` }; },
    check: p => p.askRem ? r6(p.a / 10 - Math.floor(p.a / 10 / p.b) * p.b) : Math.floor(p.a / 10 / p.b) });

  /* ================= 던전 3: 비와 비율 / 비례식과 비례배분 ================= */
  const things = [['사탕', '초콜릿'], ['빨간 리본', '파란 리본'], ['곰 인형', '로봇'], ['쿠키', '머핀'], ['장갑', '목도리']];
  const ratioKey = r => r.join(':'), ratioTxt = r => `${r[0]} : ${r[1]}`;
  def('E1', { name: '비로 나타내기', level: '6-1', hint: '"□에 대한 ○의 비"는 ○ : □ 예요. 기준량(□)을 뒤에 써요.',
    make() { const [x, y] = pick(things), a = ri(3, 25); let b; do b = ri(3, 25); while (b === a); const ask = pick([0, 1, 2]);
      const right = ask === 0 ? [a, b] : ask === 1 ? [b, a] : [a, a + b];
      const q = `선물 상자에 ${x} ${a}개, ${y} ${b}개가 있어요. ${ask === 0 ? `${y} 수에 대한 ${x} 수의 비는?` : ask === 1 ? `${x} 수에 대한 ${y} 수의 비는?` : `전체 수에 대한 ${x} 수의 비는?`}`;
      const c = choices(right, shuffle([[right[1], right[0]], [a, b], [b, a], [a, a + b], [b, a + b], [a + b, a]]), ratioKey, ratioTxt); if (!c) return this.make();
      return Object.assign({ kind: 'choice', word: true, p: { a, b, ask, key: ratioKey(right) }, q, ex: `기준량을 뒤에 써서 ${ratioTxt(right)}` }, c); },
    check: p => ratioKey(p.ask === 0 ? [p.a, p.b] : p.ask === 1 ? [p.b, p.a] : [p.a, p.a + p.b]) });
  def('E2', { name: '비율을 소수로 나타내기', level: '6-1', hint: '비율 = (비교하는 양) ÷ (기준량)',
    make() { for (;;) { const b = pick([2, 4, 5, 8, 10, 20, 25, 40, 50]), a = ri(1, b * 2); if (a % b) return { kind: 'num', p: { a, b }, q: `${a} : ${b}의 비율을 소수로 나타내세요.`, ans: a / b, ex: `${a}÷${b}=${fmt(a / b)}` }; } },
    check: p => p.a / p.b });
  def('E3', { name: '비율을 백분율로 나타내기', level: '6-1', unit: '%', hint: '비율에 100을 곱하고 % 를 붙여요.',
    make() { const FR = { 25: [1, 4], 50: [1, 2], 75: [3, 4], 20: [1, 5], 40: [2, 5], 60: [3, 5], 80: [4, 5], 12.5: [1, 8], 5: [1, 20], 35: [7, 20] };
      const asFrac = Math.random() < 0.35, pc = asFrac ? +pick(Object.keys(FR)) : (Math.random() < 0.2 ? ri(1, 199) / 2 : ri(1, 99)), v = r6(pc / 100), fr = FR[pc];
      const shown = asFrac ? `<span class="fr"><span>${fr[0]}</span><span>${fr[1]}</span></span>` : fmt(v);
      return { kind: 'num', p: { v }, unit: '%', q: `비율 ${asFrac ? shown + '을' : J(shown, '을', '를')} 백분율로 나타내면 몇 %인가요?`, ans: r6(pc), ex: `${fmt(v)} × 100 = ${fmt(pc)} (%)` }; },
    check: p => p.v * 100 });
  def('E4', { name: '문장제: 비율과 백분율', level: '6-1', word: true, unit: '%', hint: '(비교하는 양) ÷ (기준량) × 100',
    make() { const t = pick([0, 1, 2]);
      if (t === 0) { const n = pick([20, 25, 40, 50]), k = ri(1, n - 1); return { kind: 'num', p: { a: k, b: n }, unit: '%', q: `친구가 눈덩이를 ${n}번 던져서 ${k}번 맞혔어요. 맞힌 비율은 몇 %인가요?`, ans: r6(k / n * 100), ex: `${k}÷${n}×100 = ${fmt(k / n * 100)} (%)` }; }
      if (t === 1) { const price = ri(4, 30) * 1000, off = pick([10, 20, 25, 30, 40, 50]) * price / 100; return { kind: 'num', p: { a: off, b: price }, unit: '%', q: `${price}원짜리 장난감을 ${price - off}원에 샀어요. 할인율은 몇 %인가요?`, ans: r6(off / price * 100), ex: `할인 금액 ${off}원 ÷ ${price}원 × 100 = ${fmt(off / price * 100)} (%)` }; }
      const total = pick([200, 250, 400, 500]), salt = pick([10, 20, 25, 30, 40, 50]); return { kind: 'num', p: { a: salt, b: total }, unit: '%', q: `설탕물 ${total} g에 설탕 ${salt} g이 녹아 있어요. 설탕물의 진하기는 몇 %인가요?`, ans: r6(salt / total * 100), ex: `${salt}÷${total}×100 = ${fmt(salt / total * 100)} (%)` }; },
    check: p => p.a / p.b * 100 });
  def('F1', { name: '비의 성질로 □ 구하기', level: '6-2', hint: '비의 전항과 후항에 0이 아닌 같은 수를 곱하거나 나누어도 비율은 같아요.',
    make() { const a = ri(2, 12), b = ri(3, 13), k = ri(3, 15); if (gcd(a, b) !== 1 || a === b) return this.make(); const pos = pick([0, 1]);
      return { kind: 'num', p: { a, b, k, pos }, q: pos ? `${a} : ${b} = ${a * k} : □` : `${a} : ${b} = □ : ${b * k}`, ans: pos ? b * k : a * k, ex: `양쪽에 ${J(String(k), '을', '를')} 곱했어요. ${a * k} : ${b * k}` }; },
    check: p => p.pos ? p.a * p.k * p.b / p.a : p.b * p.k * p.a / p.b });
  def('F2', { name: '간단한 자연수의 비로 나타내기', level: '6-2', hint: '소수는 10, 100을 곱하고, 분수는 분모의 공배수를 곱한 다음 최대공약수로 나눠요.',
    make() { const a = ri(1, 9), b = ri(1, 9); if (gcd(a, b) !== 1 || a === b) return this.make(); const k = pick([1, 2, 3]), form = pick(['dec', 'int', 'frac']);
      let shown; if (form === 'dec') shown = `${fmt(a * k / 10)} : ${fmt(b * k / 10)}`; else if (form === 'int') { const m = ri(2, 9); shown = `${a * m} : ${b * m}`; } else { // 1/b' : 1/a' 꼴
        if (a > 6 || b > 6) return this.make(); shown = `<span class="fr"><span>1</span><span>${b}</span></span> : <span class="fr"><span>1</span><span>${a}</span></span>`; }
      const right = [a, b], c = choices(right, shuffle([[b, a], [a * 2, b * 2], [a + 1, b], [a, b + 1], [Math.max(1, a - 1), b], [a * k, b * k]]).filter(r => gcd(r[0], r[1]) === 1 || r[0] === a * 2), ratioKey, ratioTxt); if (!c) return this.make();
      return Object.assign({ kind: 'choice', p: { a, b, key: ratioKey(right) }, q: `${shown}${form === 'frac' ? '를' : (hasB(String(b * (form === 'dec' ? k : 1))) ? '을' : '를')} 가장 간단한 자연수의 비로 나타내세요.`, ex: `가장 간단한 자연수의 비는 ${ratioTxt(right)}` }, c); },
    check: p => ratioKey([p.a, p.b]) });
  def('F3', { name: '비례식에서 □ 구하기', level: '6-2', hint: '비례식에서 외항의 곱과 내항의 곱은 같아요.',
    make() { const a = ri(3, 15), b = ri(3, 20), k = pick([3, 4, 5, 6, 7, 8, 1.5, 2.5, 3.5]); const c = r6(a * k), d = r6(b * k); if (c % 1 || d % 1 || a === b) return this.make(); const pos = pick([0, 1, 2]);
      const parts = [a, b, c, d], hide = [1, 2, 3][pos]; const show = parts.map((v, i) => i === hide ? '□' : v);
      return { kind: 'num', p: { parts, hide }, q: `${show[0]} : ${show[1]} = ${show[2]} : ${show[3]}`, ans: parts[hide], ex: `외항의 곱 ${a}×${d} = 내항의 곱 ${b}×${c} = ${a * d}` }; },
    check: p => { const [a, b, c, d] = p.parts; return p.hide === 1 ? a * d / c : p.hide === 2 ? a * d / b : b * c / a; } });
  def('F4', { name: '비례배분', level: '6-2', word: true, hint: '전체 × (내 몫의 비 / 비의 합)',
    make() { const a = ri(1, 7), b = ri(1, 7); if (a === b || gcd(a, b) !== 1) return this.make(); const unit = ri(4, 15), total = (a + b) * unit, who = pick([0, 1]);
      const t = pick([['사탕', '개', '형', '동생'], ['색종이', '장', '친구', '짝꿍'], ['구슬', '개', '언니', '동생']]);
      return { kind: 'num', p: { a, b, total, who }, unit: t[1], q: `${t[0]} ${J(total + t[1], '을', '를')} ${J(t[2], '과', '와')} ${J(t[3], '이', '가')} ${a} : ${b}로 나누어 가지려고 해요. ${J(who ? t[3] : t[2], '은', '는')} 몇 ${J(t[1], '을', '를')} 가지나요?`, ans: (who ? b : a) * unit, ex: `${total} × ${who ? b : a}/${a + b} = ${(who ? b : a) * unit}` }; },
    check: p => p.total * (p.who ? p.b : p.a) / (p.a + p.b) });
  def('F5', { name: '문장제: 비례식 세우기', level: '6-2', word: true, hint: '같은 비율로 늘어나는 두 양을 비례식으로 써요. 예: 2 : 3 = 8 : □',
    make() { const a = ri(2, 8), b = ri(3, 15), k = ri(3, 12); if (a === b) return this.make(); const t = pick([[`쿠키 반죽에 밀가루 ${a}컵마다 설탕 ${b}숟가락을 넣어요. 밀가루 ${a * k}컵에는 설탕 몇 숟가락을 넣어야 하나요?`, '숟가락'], [`장난감 기차가 ${a}분에 ${b} m를 가요. 같은 빠르기로 ${a * k}분 동안 가면 몇 m를 가나요?`, 'm'], [`리본 ${a} m의 값이 ${b * 100}원이에요. 리본 ${a * k} m의 값은 몇 원인가요?`, '원']]);
      const mult = t[1] === '원' ? 100 : 1; return { kind: 'num', word: true, p: { a, b: b * mult, n: a * k }, unit: t[1], q: t[0], ans: b * mult * k, ex: `${a} : ${b * mult} = ${a * k} : □ → □ = ${b * mult * k}` }; },
    check: p => p.b * p.n / p.a });

  /* ================= 던전 4: 여러 가지 그래프 / 공간과 입체 ================= */
  const GROUPS = [['좋아하는 선물', ['장난감', '책', '옷', '게임기', '과자']], ['좋아하는 간식', ['쿠키', '케이크', '사탕', '초콜릿', '과일']], ['겨울 놀이', ['눈싸움', '썰매', '스케이트', '눈사람', '스키']]];
  function percents(n) { for (;;) { const p = Array.from({ length: n }, () => ri(1, 8) * 5); const s = p.reduce((a, b) => a + b, 0); if (s < 100) { p[0] += 100 - s; if (p[0] <= 60) return p.sort((a, b) => b - a); } } }
  function bandSvg(lbl, ps) { let x = 10, s = ''; ps.forEach((p, i) => { const w = p * 5.2; s += `<rect x="${x}" y="30" width="${w}" height="54" fill="${PAL[i]}" stroke="#24170d" stroke-width="1.5"/>`; if (w > 40) s += tx(x + w / 2, 55, lbl[i], { size: 13, fill: '#fff' }) + tx(x + w / 2, 75, p + '%', { size: 13, fill: '#fff' }); x += w; });
    for (let i = 0; i <= 10; i++) s += `<line x1="${10 + i * 52}" y1="88" x2="${10 + i * 52}" y2="94" stroke="#24170d"/>` + tx(10 + i * 52, 110, i * 10, { size: 11 });
    lbl.forEach((l, i) => { const x = 10 + i * 106; s += `<rect x="${x}" y="124" width="14" height="14" fill="${PAL[i]}" stroke="#24170d"/>` + tx(x + 19, 136, l, { anchor: 'start', size: 13 }); }); return SV(540, 146, s); }
  function pieSvg(lbl, ps) { let a = -Math.PI / 2, s = ''; const cx = 110, cy = 110, r = 96; ps.forEach((p, i) => { const b = a + p / 100 * Math.PI * 2, big = p > 50 ? 1 : 0; s += `<path d="M${cx},${cy} L${cx + r * Math.cos(a)},${cy + r * Math.sin(a)} A${r},${r} 0 ${big} 1 ${cx + r * Math.cos(b)},${cy + r * Math.sin(b)} Z" fill="${PAL[i]}" stroke="#24170d" stroke-width="1.5"/>`;
      const m = (a + b) / 2; if (p >= 10) s += tx(cx + r * 0.6 * Math.cos(m), cy + r * 0.6 * Math.sin(m) + 5, p + '%', { size: 14, fill: '#fff' }); a = b; });
    ps.forEach((p, i) => { s += `<rect x="232" y="${20 + i * 30}" width="18" height="18" fill="${PAL[i]}"/>` + tx(258, 35 + i * 30, lbl[i], { anchor: 'start', size: 15 }); }); return SV(360, 220, s); }
  def('G1', { name: '띠그래프 읽기', level: '6-1', unit: '%', hint: '띠그래프에서 각 부분의 길이가 전체에서 차지하는 백분율이에요.',
    make() { const [title, items] = pick(GROUPS), n = ri(4, 5), lbl = items.slice(0, n), ps = percents(n), i = ri(0, n - 1), ask = pick([0, 1]);
      if (ask === 1 && n >= 2) { const j = (i + 1) % n; if (ps[i] === ps[j]) return this.make(); const hi = ps[i] > ps[j] ? i : j, lo = hi === i ? j : i; return { kind: 'num', p: { ps, hi, lo, ask }, unit: '%', q: `${J(title, '을', '를')} 조사한 띠그래프예요. ${J(lbl[hi], '은', '는')} ${lbl[lo]}보다 몇 % 더 많나요?${bandSvg(lbl, ps)}`, ans: ps[hi] - ps[lo], ex: `${ps[hi]} - ${ps[lo]} = ${ps[hi] - ps[lo]} (%)` }; }
      return { kind: 'num', p: { ps, i, ask: 0 }, unit: '%', q: `${J(title, '을', '를')} 조사한 띠그래프예요. ${J(lbl[i], '은', '는')} 전체의 몇 %인가요?${bandSvg(lbl, ps.map((p, k) => k === i ? p : p))}`, ans: ps[i], ex: `띠의 눈금을 읽으면 ${ps[i]}%` }; },
    check: p => p.ask ? p.ps[p.hi] - p.ps[p.lo] : p.ps[p.i] });
  def('G2', { name: '원그래프에서 수 구하기', level: '6-1', word: true, hint: '(전체 수) × (백분율) ÷ 100',
    make() { const [title, items] = pick(GROUPS), n = 4, lbl = items.slice(0, n), ps = percents(n), total = pick([60, 80, 120, 160, 200, 240, 300, 400]), i = ri(0, n - 1); if ((total * ps[i]) % 100) return this.make();
      return { kind: 'num', p: { total, pc: ps[i] }, unit: '명', q: `우리 학년 ${total}명의 ${J(title, '을', '를')} 원그래프로 나타냈어요. ${J(lbl[i], '을', '를')} 고른 학생은 몇 명인가요?${pieSvg(lbl, ps)}`, ans: total * ps[i] / 100, ex: `${total} × ${ps[i]}/100 = ${total * ps[i] / 100} (명)` }; },
    check: p => p.total * p.pc / 100 });
  def('G3', { name: '조사한 수를 백분율로', level: '6-1', word: true, unit: '%', hint: '(항목의 수) ÷ (전체 수) × 100',
    make() { const total = pick([20, 25, 40, 50]), k = ri(1, total - 1); if ((k * 100) % total) return this.make(); const [title, items] = pick(GROUPS);
      return { kind: 'num', p: { k, total }, unit: '%', q: `${total}명에게 ${J(title, '을', '를')} 물었더니 ${k}명이 ${J(pick(items), '을', '를')} 골랐어요. 띠그래프에 나타내려면 몇 %로 그려야 하나요?`, ans: k * 100 / total, ex: `${k}÷${total}×100 = ${k * 100 / total} (%)` }; },
    check: p => p.k / p.total * 100 });
  def('G4', { name: '원그래프 비교하기', level: '6-1', unit: '배', hint: '두 항목의 백분율을 나누면 몇 배인지 알 수 있어요.',
    make() { const [title, items] = pick(GROUPS), lbl = items.slice(0, 4); const b = pick([5, 10, 15, 20]), k = pick([2, 3, 4]); const a = b * k; if (a + b >= 90) return this.make(); const rest = 100 - a - b; const c = Math.floor(rest / 10) * 5, d = rest - c; if (c < 5 || d < 5) return this.make();
      const ps = [a, b, c, d]; return { kind: 'num', p: { a, b }, unit: '배', q: `${title} 원그래프예요. ${J(lbl[0], '은', '는')} ${lbl[1]}의 몇 배인가요?${pieSvg(lbl, ps)}`, ans: a / b, ex: `${a} ÷ ${b} = ${a / b} (배)` }; },
    check: p => p.a / p.b });
  // 쌓기나무: 위에서 본 모양에 수를 쓴 것 + 겨냥도
  function stackGrid() { for (;;) { const w = ri(3, 4), h = ri(2, 4), g = Array.from({ length: h }, () => Array.from({ length: w }, () => (Math.random() < 0.8 ? ri(1, 4) : 0))); if (g.flat().filter(v => v > 0).length >= 3 && g.flat().some(v => v >= 2) && g[h - 1].some(v => v) && g.every(r => r.some(v => v)) && g[0].map((_, j) => g.some(r => r[j])).every(Boolean)) return g; } }
  function isoSvg(g) { const h = g.length, w = g[0].length, s = 26, cs = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let z = 0; z < g[y][x]; z++) cs.push([x, y, z]); cs.sort((a, b) => (a[0] + a[1]) - (b[0] + b[1]) || a[2] - b[2] || a[0] - b[0]);
    const P = (x, y, z) => [140 + (x - y) * s * 0.87, 120 + (x + y) * s * 0.5 - z * s]; let o = '';
    for (const [x, y, z] of cs) { const p = (a, b, c) => P(x + a, y + b, z + c).join(','); o += `<polygon points="${p(0, 0, 1)} ${p(1, 0, 1)} ${p(1, 1, 1)} ${p(0, 1, 1)}" fill="#f6e2b8" stroke="#24170d"/><polygon points="${p(0, 1, 0)} ${p(1, 1, 0)} ${p(1, 1, 1)} ${p(0, 1, 1)}" fill="#c98b5d" stroke="#24170d"/><polygon points="${p(1, 0, 0)} ${p(1, 1, 0)} ${p(1, 1, 1)} ${p(1, 0, 1)}" fill="#a8642f" stroke="#24170d"/>`; }
    return o; }
  function topSvg(g) { const h = g.length, w = g[0].length, c = 34; let o = ''; g.forEach((r, y) => r.forEach((v, x) => { if (!v) return; o += `<rect x="${290 + x * c}" y="${30 + y * c}" width="${c}" height="${c}" fill="#fff" stroke="#24170d" stroke-width="1.5"/>` + tx(290 + x * c + c / 2, 30 + y * c + c / 2 + 6, v, { size: 18 }); }));
    return o + tx(290 + w * c / 2, 30 + h * c + 22, '앞', { size: 13 }) + tx(290 + w * c / 2, 20, '위에서 본 모양', { size: 12 }); }
  const stackFig = g => SV(450, 240, isoSvg(g) + topSvg(g));
  def('H1', { name: '쌓기나무의 개수', level: '6-2', unit: '개', hint: '위에서 본 모양의 각 칸에 쓰인 수를 모두 더해요.',
    make() { const g = stackGrid(); return { kind: 'num', p: { g }, unit: '개', q: `쌓기나무로 쌓은 모양과 위에서 본 모양이에요. 쌓기나무는 모두 몇 개인가요?${stackFig(g)}`, ans: g.flat().reduce((a, b) => a + b, 0), ex: `${g.flat().filter(v => v).join(' + ')} = ${g.flat().reduce((a, b) => a + b, 0)} (개)` }; },
    check: p => { let s = 0; for (const r of p.g) for (const v of r) s += v; return s; } });
  def('H2', { name: '층별로 쌓기나무 세기', level: '6-2', unit: '개', hint: '□층에 있는 쌓기나무는 위에서 본 모양에서 □ 이상인 칸의 수예요.',
    make() { const g = stackGrid(), mx = Math.max(...g.flat()), f = ri(1, mx); return { kind: 'num', p: { g, f }, unit: '개', q: `위에서 본 모양에 수를 썼어요. ${f}층에 있는 쌓기나무는 몇 개인가요?${stackFig(g)}`, ans: g.flat().filter(v => v >= f).length, ex: `${f} 이상인 칸: ${g.flat().filter(v => v >= f).length}칸` }; },
    check: p => { let s = 0; p.g.forEach(r => r.forEach(v => { if (v >= p.f) s++; })); return s; } });
  const viewSvg = hs => { const c = 16, mh = 4; let o = ''; hs.forEach((h, i) => { for (let k = 0; k < h; k++) o += `<rect x="${8 + i * c}" y="${8 + (mh - 1 - k) * c}" width="${c}" height="${c}" fill="#f6e2b8" stroke="#24170d" stroke-width="1.5"/>`; }); return SV(hs.length * c + 16, mh * c + 16, o).replace('class="fig"', 'class="fig sm"'); };
  def('H3', { name: '앞에서 본 모양 고르기', level: '6-2', hint: '앞에서 보면 각 줄(세로줄)에서 가장 높이 쌓인 개수만큼 보여요.',
    make() { const g = stackGrid(), w = g[0].length, front = Array.from({ length: w }, (_, x) => Math.max(...g.map(r => r[x]))), side = g.map(r => Math.max(...r)).reverse();
      const wr = [side, front.slice().reverse(), front.map((v, i) => i === 0 ? Math.min(4, v + 1) : v), front.map((v, i) => i === w - 1 ? Math.max(1, v - 1) : v), front.map(v => Math.min(4, v + 1)), front.map((v, i) => i === 1 ? (v === 1 ? 2 : v - 1) : v)];
      const c = choices(front, shuffle(wr), x => x.join(','), viewSvg); if (!c) return this.make();
      return Object.assign({ kind: 'choice', p: { g, key: front.join(',') }, q: `위에서 본 모양에 수를 쓴 쌓기나무예요. 앞에서 본 모양은 어느 것인가요?${stackFig(g)}`, ex: `앞에서 보면 각 줄의 가장 높은 층: ${front.join(', ')}` }, c); },
    check: p => p.g[0].map((_, x) => Math.max(...p.g.map(r => r[x]))).join(',') });
  def('H4', { name: '가장 적게 쓴 쌓기나무', level: '6-2', unit: '개', word: true, hint: '앞과 옆에서 본 모양을 모두 만족하면서 가장 적게 쌓으려면 겹치는 칸을 잘 이용해요.',
    make() { // 앞(가로 줄 수)과 옆이 모두 1층짜리 칸 n개 → 최소 개수 = max(앞 칸, 옆 칸)… 단순화: 위에서 본 모양이 직사각형 a×b 한 층
      const a = ri(3, 6), b = ri(3, 6), hgt = ri(2, 5); return { kind: 'num', p: { a, b, hgt }, unit: '개', q: `쌓기나무를 위에서 보면 가로 ${a}칸, 세로 ${b}칸인 직사각형이고, 모든 칸이 ${hgt}층으로 쌓여 있어요. 쌓기나무는 몇 개인가요?`, ans: a * b * hgt, ex: `${a}×${b}×${hgt} = ${a * b * hgt} (개)` }; },
    check: p => p.a * p.b * p.hgt });

  /* ================= 던전 5: 각기둥과 각뿔 / 직육면체의 겉넓이와 부피 ================= */
  const PART = { v: '꼭짓점', e: '모서리', f: '면', ve: '꼭짓점 수와 모서리 수의 합', fe: '면 수와 모서리 수의 합' };
  def('I1', { name: '각기둥의 구성 요소', level: '6-1', unit: '개', hint: '□각기둥: 꼭짓점 = □×2, 모서리 = □×3, 면 = □+2',
    make() { const n = ri(3, 10), k = pick(['v', 'e', 'f', 've', 'fe', 've']); const v = { v: n * 2, e: n * 3, f: n + 2, ve: n * 5, fe: n * 4 + 2 }[k]; return { kind: 'num', p: { n, k }, unit: '개', q: `${NG[n]}각기둥의 ${k.length > 1 ? PART[k] + '은' : J(PART[k], '은', '는')} 몇 개인가요?`, ans: v, ex: `${NG[n]}각기둥: 꼭짓점 ${n * 2}, 모서리 ${n * 3}, 면 ${n + 2}` }; },
    check: p => { const n = p.n; let V = 0, E = 0; V = n + n; E = n + n + n; const Fc = 2 + n; return { v: V, e: E, f: Fc, ve: V + E, fe: Fc + E }[p.k]; } });
  def('I2', { name: '각뿔의 구성 요소', level: '6-1', unit: '개', hint: '□각뿔: 꼭짓점 = □+1, 모서리 = □×2, 면 = □+1',
    make() { const n = ri(3, 10), k = pick(['v', 'e', 'f', 've', 'fe', 've']); return { kind: 'num', p: { n, k }, unit: '개', q: `${NG[n]}각뿔의 ${k.length > 1 ? PART[k] + '은' : J(PART[k], '은', '는')} 몇 개인가요?`, ans: { v: n + 1, e: n * 2, f: n + 1, ve: n * 3 + 1, fe: n * 3 + 1 }[k], ex: `${NG[n]}각뿔: 꼭짓점 ${n + 1}, 모서리 ${n * 2}, 면 ${n + 1}` }; },
    check: p => ({ v: 1 + p.n, e: p.n + p.n, f: 1 + p.n, ve: 1 + p.n + 2 * p.n, fe: 1 + p.n + 2 * p.n })[p.k] });
  def('I3', { name: '구성 요소로 입체도형 알아보기', level: '6-1', hint: '모서리 수를 3으로 나누면 각기둥, 2로 나누면 각뿔의 밑면 변의 수예요.',
    make() { const n = ri(3, 10), prism = Math.random() < 0.5, k = pick(['e', 'v']); const cnt = prism ? (k === 'e' ? n * 3 : n * 2) : (k === 'e' ? n * 2 : n + 1); const nm = m => `${NG[m]}각${prism ? '기둥' : '뿔'}`;
      const right = nm(n), wrongs = shuffle([n - 1, n + 1, n + 2, n - 2].filter(m => m >= 3 && m <= 10).map(nm).concat([`${NG[n]}각${prism ? '뿔' : '기둥'}`]));
      const c = choices(right, wrongs); if (!c) return this.make();
      return Object.assign({ kind: 'choice', p: { n, prism, k, cnt, key: right }, q: `${J(PART[k], '이', '가')} ${cnt}개인 각${prism ? '기둥' : '뿔'}은 무엇인가요?`, ex: `${right}의 ${PART[k]}은 ${cnt}개예요.` }, c); },
    check: p => { for (let m = 3; m <= 10; m++) { const c = p.prism ? (p.k === 'e' ? 3 * m : 2 * m) : (p.k === 'e' ? 2 * m : m + 1); if (c === p.cnt) return `${NG[m]}각${p.prism ? '기둥' : '뿔'}`; } } });
  const boxSvg = (a, b, c, lab = true) => { const s = Math.min(16, 150 / (a + c * 0.5), 110 / (b + c * 0.5)), X = 30, Y = 30 + c * s * 0.5, dx = c * s * 0.6, dy = -c * s * 0.5, W = a * s, H = b * s;
    let o = `<polygon points="${X},${Y} ${X + W},${Y} ${X + W},${Y + H} ${X},${Y + H}" fill="#f6e2b8" stroke="#24170d" stroke-width="2"/><polygon points="${X},${Y} ${X + dx},${Y + dy} ${X + W + dx},${Y + dy} ${X + W},${Y}" fill="#fff3d6" stroke="#24170d" stroke-width="2"/><polygon points="${X + W},${Y} ${X + W + dx},${Y + dy} ${X + W + dx},${Y + H + dy} ${X + W},${Y + H}" fill="#c98b5d" stroke="#24170d" stroke-width="2"/>`;
    if (lab) o += tx(X + W / 2, Y + H + 20, a + ' cm') + tx(X - 6, Y + H / 2 + 5, b + ' cm', { anchor: 'end' }) + tx(X + W + dx / 2 + 8, Y + H + dy / 2 + 14, c + ' cm', { anchor: 'start' });
    return SV(X + W + dx + 80, Y + H + 32, o); };
  def('J1', { name: '직육면체의 부피', level: '6-1', unit: 'cm³', hint: '(직육면체의 부피) = (가로) × (세로) × (높이)',
    make() { const a = ri(4, 20), b = ri(3, 15), c = ri(3, 15); return { kind: 'num', p: { a, b, c }, unit: 'cm³', q: `선물 상자의 부피는 몇 cm³인가요?${boxSvg(a, b, c)}`, ans: a * b * c, ex: `${a}×${b}×${c} = ${a * b * c} (cm³)` }; },
    check: p => p.c * p.b * p.a });
  def('J2', { name: '정육면체의 부피와 겉넓이', level: '6-1', hint: '정육면체의 부피 = 한 모서리 × 한 모서리 × 한 모서리, 겉넓이 = 한 면의 넓이 × 6',
    make() { const a = ri(4, 16), vol = Math.random() < 0.5; return { kind: 'num', p: { a, vol }, unit: vol ? 'cm³' : 'cm²', q: `한 모서리가 ${a} cm인 얼음 정육면체의 ${vol ? '부피는 몇 cm³' : '겉넓이는 몇 cm²'}인가요?${boxSvg(a, a, a, false)}`, ans: vol ? a ** 3 : a * a * 6, ex: vol ? `${a}×${a}×${a} = ${a ** 3}` : `${a}×${a}×6 = ${a * a * 6}` }; },
    check: p => p.vol ? p.a * p.a * p.a : 6 * p.a * p.a });
  def('J3', { name: '직육면체의 겉넓이', level: '6-1', unit: 'cm²', hint: '(겉넓이) = (서로 다른 세 면의 넓이의 합) × 2',
    make() { const a = ri(4, 16), b = ri(3, 12), c = ri(3, 12); return { kind: 'num', p: { a, b, c }, unit: 'cm²', q: `직육면체의 겉넓이는 몇 cm²인가요?${boxSvg(a, b, c)}`, ans: 2 * (a * b + b * c + a * c), ex: `(${a}×${b} + ${b}×${c} + ${a}×${c}) × 2 = ${2 * (a * b + b * c + a * c)}` }; },
    check: p => p.a * p.b * 2 + p.b * p.c * 2 + p.a * p.c * 2 });
  def('J4', { name: '부피의 단위 바꾸기', level: '6-1', hint: '1 m³ = 1000000 cm³ (100 × 100 × 100)',
    make() { const toCm = Math.random() < 0.5; if (toCm) { const m = ri(1, 40) / pick([1, 10]); return { kind: 'num', p: { m, toCm }, unit: 'cm³', q: `${fmt(m)} m³는 몇 cm³인가요?`, ans: r6(m * 1e6), ex: `${fmt(m)} × 1000000 = ${fmt(m * 1e6)}` }; }
      const cm = ri(1, 90) * 100000; return { kind: 'num', p: { cm, toCm }, unit: 'm³', q: `${cm} cm³는 몇 m³인가요?`, ans: r6(cm / 1e6), ex: `${cm} ÷ 1000000 = ${fmt(cm / 1e6)}` }; },
    check: p => p.toCm ? p.m * 100 * 100 * 100 : p.cm / 100 / 100 / 100 });
  def('J5', { name: '부피로 높이 구하기', level: '6-1', word: true, unit: 'cm', hint: '(높이) = (부피) ÷ (가로 × 세로)',
    make() { const a = ri(4, 15), b = ri(3, 12), c = ri(4, 20); return { kind: 'num', p: { a, b, v: a * b * c }, unit: 'cm', q: `가로 ${a} cm, 세로 ${b} cm인 직육면체 얼음 상자의 부피가 ${a * b * c} cm³예요. 높이는 몇 cm인가요?`, ans: c, ex: `${a * b * c} ÷ (${a}×${b}) = ${c}` }; },
    check: p => p.v / p.a / p.b });

  /* ================= 던전 6: 원의 넓이 / 원기둥, 원뿔, 구 ================= */
  const circSvg = (r, lab, kind = 'r') => SV(220, 200, `<circle cx="100" cy="100" r="80" fill="#f6e2b8" stroke="#24170d" stroke-width="2"/><circle cx="100" cy="100" r="3"/>` + (kind === 'r' ? `<line x1="100" y1="100" x2="180" y2="100" stroke="#d42b33" stroke-width="3"/>` + tx(140, 92, lab) : `<line x1="20" y1="100" x2="180" y2="100" stroke="#d42b33" stroke-width="3"/>` + tx(100, 92, lab)));
  const PI = pick => pick ? 3 : 3.14;
  def('K1', { name: '원주 구하기', level: '6-2', unit: 'cm', hint: '(원주) = (지름) × (원주율)',
    make() { const use3 = Math.random() < 0.2, dia = Math.random() < 0.5, v = ri(5, 30); const d = dia ? v : v * 2, pi = PI(use3);
      return { kind: 'num', p: { v, dia, use3 }, unit: 'cm', q: `원주는 몇 cm인가요? (원주율: ${pi})${circSvg(v, v + ' cm', dia ? 'd' : 'r')}`, ans: r6(d * pi), ex: `${dia ? '' : `지름 = ${v}×2 = ${d}, `}${d} × ${pi} = ${fmt(d * pi)}` }; },
    check: p => (p.dia ? p.v : 2 * p.v) * (p.use3 ? 3 : 3.14) });
  def('K2', { name: '원주로 지름·반지름 구하기', level: '6-2', word: true, unit: 'cm', hint: '(지름) = (원주) ÷ (원주율), (반지름) = (지름) ÷ 2',
    make() { const d = ri(4, 30) * 2, use3 = Math.random() < 0.2, pi = PI(use3), C = r6(d * pi), askR = Math.random() < 0.5;
      return { kind: 'num', p: { C, use3, askR }, unit: 'cm', q: `둘레가 ${fmt(C)} cm인 둥근 케이크 판이 있어요. 이 판의 ${askR ? '반지름' : '지름'}은 몇 cm인가요? (원주율: ${pi})`, ans: askR ? d / 2 : d, ex: `${fmt(C)} ÷ ${pi} = ${d}${askR ? `, ${d}÷2 = ${d / 2}` : ''}` }; },
    check: p => r6(p.C / (p.use3 ? 3 : 3.14) / (p.askR ? 2 : 1)) });
  def('K3', { name: '원의 넓이', level: '6-2', unit: 'cm²', hint: '(원의 넓이) = (반지름) × (반지름) × (원주율)',
    make() { const use3 = Math.random() < 0.2, dia = Math.random() < 0.45, r = ri(4, 25), pi = PI(use3);
      return { kind: 'num', p: { r, use3 }, unit: 'cm²', q: `원의 넓이는 몇 cm²인가요? (원주율: ${pi})${circSvg(r, (dia ? r * 2 : r) + ' cm', dia ? 'd' : 'r')}`, ans: r6(r * r * pi), ex: `${dia ? `반지름 = ${r * 2}÷2 = ${r}, ` : ''}${r}×${r}×${pi} = ${fmt(r * r * pi)}` }; },
    check: p => p.r * p.r * (p.use3 ? 3 : 3.14) });
  def('K4', { name: '색칠한 부분의 넓이', level: '6-2', unit: 'cm²', hint: '전체 넓이에서 빈 부분의 넓이를 빼요.',
    make() { const t = pick([0, 1, 2]), a = ri(3, 15) * 2, pi = 3.14;
      if (t === 0) return { kind: 'num', p: { t, a }, unit: 'cm²', q: `정사각형 안에 꼭 맞는 원을 그렸어요. 색칠한 부분의 넓이는 몇 cm²인가요? (원주율: 3.14)` + SV(200, 200, `<rect x="20" y="20" width="160" height="160" fill="#2f8a4a" stroke="#24170d" stroke-width="2"/><circle cx="100" cy="100" r="80" fill="#fff" stroke="#24170d" stroke-width="2"/>` + tx(100, 196, a + ' cm')), ans: r6(a * a - (a / 2) ** 2 * pi), ex: `${a}×${a} - ${a / 2}×${a / 2}×3.14 = ${fmt(a * a - (a / 2) ** 2 * pi)}` };
      if (t === 1) return { kind: 'num', p: { t, a }, unit: 'cm²', q: `반원의 넓이는 몇 cm²인가요? 지름은 ${a} cm예요. (원주율: 3.14)` + SV(200, 120, `<path d="M20,100 A80,80 0 0 1 180,100 Z" fill="#2f8a4a" stroke="#24170d" stroke-width="2"/>` + tx(100, 116, a + ' cm')), ans: r6((a / 2) ** 2 * pi / 2), ex: `${a / 2}×${a / 2}×3.14÷2 = ${fmt((a / 2) ** 2 * pi / 2)}` };
      const R = a, r = a / 2; return { kind: 'num', p: { t, a }, unit: 'cm²', q: `큰 원(반지름 ${R} cm)에서 작은 원(반지름 ${r} cm)을 뺀 고리 모양의 넓이는 몇 cm²인가요? (원주율: 3.14)` + SV(200, 200, `<circle cx="100" cy="100" r="88" fill="#2f8a4a" stroke="#24170d" stroke-width="2"/><circle cx="100" cy="100" r="44" fill="#fff" stroke="#24170d" stroke-width="2"/>`), ans: r6((R * R - r * r) * pi), ex: `${R}×${R}×3.14 - ${r}×${r}×3.14 = ${fmt((R * R - r * r) * pi)}` }; },
    check: p => p.t === 0 ? p.a * p.a - (p.a / 2) * (p.a / 2) * 3.14 : p.t === 1 ? (p.a / 2) * (p.a / 2) * 3.14 / 2 : (p.a * p.a - p.a * p.a / 4) * 3.14 });
  def('L1', { name: '원기둥의 전개도', level: '6-2', unit: 'cm', hint: '원기둥의 전개도에서 옆면(직사각형)의 가로 = 밑면의 둘레, 세로 = 원기둥의 높이',
    make() { const r = ri(3, 20), h = ri(5, 25), askW = Math.random() < 0.7;
      const fig = SV(260, 230, `<ellipse cx="80" cy="40" rx="50" ry="14" fill="#fff3d6" stroke="#24170d" stroke-width="2"/><path d="M30,40 L30,180 A50,14 0 0 0 130,180 L130,40" fill="#f6e2b8" stroke="#24170d" stroke-width="2"/><path d="M30,40 A50,14 0 0 0 130,40" fill="none" stroke="#24170d" stroke-width="2"/><line x1="80" y1="180" x2="130" y2="180" stroke="#d42b33" stroke-width="3"/>` + tx(105, 172, r + ' cm', { size: 13 }) + tx(150, 115, h + ' cm', { anchor: 'start' }));
      return { kind: 'num', p: { r, h, askW }, unit: 'cm', q: `이 원기둥의 전개도를 그리면, 옆면의 ${askW ? '가로' : '세로'}는 몇 cm인가요? (원주율: 3.14)${fig}`, ans: askW ? r6(r * 2 * 3.14) : h, ex: askW ? `옆면의 가로 = 밑면의 둘레 = ${r * 2}×3.14 = ${fmt(r * 2 * 3.14)}` : `옆면의 세로 = 원기둥의 높이 = ${h}` }; },
    check: p => p.askW ? 2 * p.r * 3.14 : p.h });
  const SOLID_Q = [
    ['원뿔에서 뾰족한 점과 밑면의 둘레의 한 점을 이은 선분', '모선', ['높이', '반지름', '지름', '모서리']],
    ['원뿔의 꼭짓점에서 밑면에 수직으로 그은 선분의 길이', '높이', ['모선', '반지름', '둘레', '모서리']],
    ['구에서 가장 안쪽에 있는 점', '구의 중심', ['꼭짓점', '원의 중심', '밑면', '모선']],
    ['직사각형 모양 종이를 한 변을 기준으로 한 바퀴 돌리면 생기는 입체도형', '원기둥', ['원뿔', '구', '각기둥', '각뿔']],
    ['직각삼각형 모양 종이를 한 변을 기준으로 한 바퀴 돌리면 생기는 입체도형', '원뿔', ['원기둥', '구', '각뿔', '삼각기둥']],
    ['반원 모양 종이를 지름을 기준으로 한 바퀴 돌리면 생기는 입체도형', '구', ['원기둥', '원뿔', '반구', '원']],
    ['원기둥의 전개도에서 옆면의 모양', '직사각형', ['원', '삼각형', '부채꼴', '오각형']],
    ['원기둥에서 서로 평행하고 합동인 두 원', '밑면', ['옆면', '모선', '꼭짓점', '높이']],
    ['위, 앞, 옆 어느 방향에서 보아도 모양이 원인 입체도형', '구', ['원기둥', '원뿔', '정육면체', '삼각뿔']],
    ['밑면이 1개이고 꼭짓점이 1개 있는 입체도형', '원뿔', ['원기둥', '구', '사각기둥', '정육면체']]];
  def('L2', { name: '원기둥, 원뿔, 구 알아보기', level: '6-2', hint: '원기둥은 밑면이 2개, 원뿔은 밑면 1개와 꼭짓점 1개, 구는 어느 방향에서 봐도 원이에요.',
    make() { const i = ri(0, SOLID_Q.length - 1), [q, right, wr] = SOLID_Q[i], c = choices(right, shuffle(wr)); return Object.assign({ kind: 'choice', p: { i, key: right }, q: `${J(q, '은', '는')} 무엇인가요?`, ex: `정답: ${right}` }, c); },
    check: p => SOLID_Q[p.i][1] });
  def('L3', { name: '원뿔의 모선과 높이', level: '6-2', unit: 'cm', hint: '원뿔의 모선은 꼭짓점과 밑면 둘레를 잇고, 높이는 꼭짓점에서 밑면에 수직이에요.',
    make() { const tri = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]]), [r, h, l] = tri, ask = pick(['l', 'h', 'd']);
      const fig = SV(240, 214, `<path d="M100,20 L30,170 A70,18 0 0 0 170,170 Z" fill="#f6e2b8" stroke="#24170d" stroke-width="2"/><path d="M30,170 A70,18 0 0 1 170,170" fill="none" stroke="#24170d" stroke-dasharray="5 4"/><line x1="100" y1="20" x2="100" y2="170" stroke="#2d5fb8" stroke-width="2" stroke-dasharray="6 4"/><line x1="100" y1="170" x2="170" y2="170" stroke="#d42b33" stroke-width="2"/>` + tx(135, 207, r + ' cm', { size: 13 }) + tx(94, 110, h + ' cm', { anchor: 'end', size: 13 }) + tx(150, 95, l + ' cm', { anchor: 'start', size: 13 }));
      const ans = { l, h, d: r * 2 }[ask]; return { kind: 'num', p: { tri, ask }, unit: 'cm', q: `원뿔에서 ${J({ l: '모선의 길이', h: '높이', d: '밑면의 지름' }[ask], '은', '는')} 몇 cm인가요?${fig}`, ans, ex: `모선 ${l} cm, 높이 ${h} cm, 밑면의 반지름 ${r} cm (지름 ${r * 2} cm)` }; },
    check: p => ({ l: p.tri[2], h: p.tri[1], d: p.tri[0] + p.tri[0] })[p.ask] });

  /* ================= 던전별 문제 묶음 ================= */
  // 계산 문제는 조금, 문장제·그림 문제를 많이
  const POOLS = {
    d2z1: ['C1', 'C3', 'C5', 'C5', 'C6', 'C6', 'C5', 'C6'], d2z2: ['D2', 'D4', 'D5', 'D5', 'D6', 'D6', 'D5', 'D6'], d2boss: ['C5', 'C6', 'D5', 'D6', 'D4', 'C3'],
    d3z1: ['E1', 'E1', 'E3', 'E4', 'E4', 'E4', 'E2'], d3z2: ['F1', 'F3', 'F4', 'F4', 'F5', 'F5', 'F2'], d3boss: ['E1', 'E4', 'F4', 'F5', 'F3', 'E4', 'F5'],
    d4z1: ['G1', 'G1', 'G2', 'G2', 'G3', 'G4'], d4z2: ['H1', 'H1', 'H2', 'H3', 'H3', 'H4'], d4boss: ['G1', 'G2', 'G4', 'H1', 'H2', 'H3'],
    d5z1: ['I1', 'I2', 'I3', 'I3', 'I1', 'I2'], d5z2: ['J1', 'J2', 'J3', 'J5', 'J5', 'J4'], d5boss: ['I3', 'J1', 'J3', 'J5', 'I1', 'J2'],
    d6z1: ['K1', 'K2', 'K2', 'K3', 'K4', 'K4'], d6z2: ['L1', 'L1', 'L2', 'L2', 'L3', 'L3'], d6boss: ['K2', 'K3', 'K4', 'L1', 'L2', 'L3']
  };

  let seq = 0;
  function make(type) {
    const t = T[type], m = t.make();
    const p = { id: ++seq, type, name: t.name, level: t.level, q: m.q, kind: m.kind, unit: m.unit ?? t.unit ?? '', hint: t.hint, explain: m.ex, params: m.p, word: !!(t.word || m.word) };
    if (m.kind === 'num') { m.ans = r6(m.ans); p.ans = m.ans; p.ansHtml = fmt(m.ans); }
    else { p.choices = m.choices; p.correct = m.correct; p.keys = m.keys; p.ansHtml = m.choices[m.correct]; }
    return p;
  }
  // 숫자 입력 판정: 문자열 → 수, 정답과 같은지(소수 반올림 오차 없이)
  function parseNum(s) { if (!/^\d+(\.\d+)?$/.test(s)) return null; return +s; }
  function judge(p, v) { return p.kind === 'num' ? v !== null && Math.abs(v - p.ans) < 1e-6 : v === p.correct; }
  function verify(p) {
    const t = T[p.type], c = t.check(p.params);
    if (p.kind === 'num') { if (typeof p.ans !== 'number' || !isFinite(p.ans) || p.ans < 0) return 'bad ans'; if (Math.abs(r6(c) - p.ans) > 1e-6) return `check ${c} vs ${p.ans}`; const dec = (String(p.ans).split('.')[1] || '').length; if (dec > 3) return 'too many decimals ' + p.ans; return true; }
    if (!p.choices || p.choices.length !== 4) return 'choices'; if (new Set(p.keys).size !== 4) return 'dup choices'; if (p.keys[p.correct] !== String(c)) return `choice ${p.keys[p.correct]} vs ${c}`; return true;
  }
  root.UnitMath = { T, POOLS, make, parseNum, judge, verify, fmt };
})(typeof window !== 'undefined' ? window : globalThis);
