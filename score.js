// Chấm phát âm ngay trên máy: so khớp từng âm bằng CTC, không gửi giọng nói đi đâu.
export const PH = '<b> AA AE AH AO AW AY B CH D DH EH ER EY F G HH IH IY JH K L M N NG OW OY P R S SH T TH UH UW V W Y Z ZH'.split(' ');
const ID = Object.fromEntries(PH.map((p, i) => [p, i]));
const NI = -1e9;
const add = (a, b) => (a < b ? ([a, b] = [b, a]) : 0, b < NI / 2 || a - b > 30 ? a : a + Math.log1p(Math.exp(b - a)));

// lp: Float32Array [T*40]; slots: [{alts:[["AA"],["AO"]], ...}]
export function align(lp, T, slots) {
  const V = 40, at = (t, p) => lp[t * V + p];
  const alts = slots.map(s => s.alts.map(a => a.map(x => ID[x])));
  let pick = alts.map(() => 0), out;
  for (let pass = 0; pass < 3; pass++) {
    out = evaluate(pick);
    const next = out.best;
    if (next.every((v, i) => v === pick[i])) break;
    pick = next;
  }
  return out;

  function evaluate(pick) {
    const seq = [], start = [];
    pick.forEach((k, i) => { start.push(seq.length); seq.push(...alts[i][k]); });
    start.push(seq.length);
    const N = seq.length;
    // forward: Ap/Ab[k][t] = prefix of k phones done at frame t, ending in phone / blank
    const Ap = [], Ab = [];
    for (let k = 0; k <= N; k++) {
      const p = new Float64Array(T).fill(NI), b = new Float64Array(T).fill(NI);
      for (let t = 0; t < T; t++) {
        if (k === 0) { b[t] = (t ? b[t - 1] : 0) + at(t, 0); continue; }
        const q = seq[k - 1], same = k > 1 && seq[k - 2] === q;
        let inn = t ? add(Ab[k - 1][t - 1], same ? NI : Ap[k - 1][t - 1]) : (k === 1 ? 0 : NI);
        if (t) inn = add(inn, p[t - 1]);
        p[t] = Math.max(NI, inn + at(t, q));
        b[t] = t ? Math.max(NI, add(b[t - 1], p[t - 1]) + at(t, 0)) : NI;
      }
      Ap.push(p); Ab.push(b);
    }
    // backward: Bp[k][t] = phones k.. emitted from frame t on, phone k at t
    const Bp = Array(N), Bb = Array(N + 1);
    Bb[N] = new Float64Array(T + 1).fill(NI); Bb[N][T] = 0;
    for (let t = T - 1; t >= 0; t--) Bb[N][t] = Bb[N][t + 1] + at(t, 0);
    for (let k = N - 1; k >= 0; k--) {
      const p = new Float64Array(T + 1).fill(NI), q = seq[k], nx = k + 1 < N;
      const same = nx && seq[k + 1] === q;
      for (let t = T - 1; t >= 0; t--) {
        let o = add(p[t + 1], Bb[k + 1][t + 1]); // Bb[k+1][t]: at blank (or end) before phone k+1
        if (nx && !same) o = add(o, Bp[k + 1][t + 1]);
        p[t] = Math.max(NI, o + at(t, q));
      }
      Bp[k] = p;
      const b = new Float64Array(T + 1).fill(NI);
      for (let t = T - 1; t >= 0; t--) b[t] = Math.max(NI, add(b[t + 1], p[t + 1]) + at(t, 0));
      Bb[k] = b;
    }
    // total likelihood with phones [a,b) replaced by mid
    const swap = (a, b, mid) => {
      let p = Ap[a], bl = Ab[a], last = a ? seq[a - 1] : -1, begin = a === 0;
      for (const q of mid) {
        const np = new Float64Array(T).fill(NI), nb = new Float64Array(T).fill(NI);
        for (let t = 0; t < T; t++) {
          let inn = t ? add(bl[t - 1], last === q ? NI : p[t - 1]) : (begin ? 0 : NI);
          if (t) { inn = add(inn, np[t - 1]); nb[t] = Math.max(NI, add(nb[t - 1], np[t - 1]) + at(t, 0)); }
          np[t] = Math.max(NI, inn + at(t, q));
        }
        p = np; bl = nb; last = q; begin = false;
      }
      if (b === N) return add(p[T - 1], bl[T - 1]);
      let s = begin ? Bp[b][0] : NI;
      for (let t = 1; t < T; t++) s = add(s, add(bl[t - 1], last === seq[b] ? NI : p[t - 1]) + Bp[b][t]);
      return s;
    };
    const total = N ? add(Ap[N][T - 1], Ab[N][T - 1]) : NI, best = [], res = [];
    slots.forEach((s, i) => {
      const a = start[i], b = start[i + 1];
      const good = alts[i].map(m => swap(a, b, m));
      const g = good.reduce((x, y, j) => (y > good[x] ? j : x), 0);
      best.push(g);
      const okay = new Set([...alts[i].filter(m => m.length === 1).map(m => m[0]), ...(s.near || []).map(x => ID[x])]);
      let bad = NI, said = null;
      const hasDel = alts[i].some(m => !m.length);
      if (!hasDel) { bad = swap(a, b, []); said = ''; }
      for (let q = 1; q < V; q++) if (!okay.has(q)) {
        const v = swap(a, b, [q]); if (v > bad) { bad = v; said = PH[q]; }
      }
      const margin = good[g] - bad;
      const r = { margin, said };
      res.push(r);
    });
    return { best, res, perFrame: total / T };
  }
}

// margin (log odds) -> 0..100
export const toScore = m => Math.round(100 / (1 + Math.exp(-(m + 1.5) / 1.8)));
