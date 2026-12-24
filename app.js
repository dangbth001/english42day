import { DAYS, ALTS, SHOW } from './data.js';
import { READS } from './read.js';
import { toScore } from './score.js';

const $ = (s, r = document) => r.querySelector(s), app = $('#app'), nav = $('#nav');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const IC = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5"/></svg>',
  mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15a4 4 0 0 0 4-4V6a4 4 0 0 0-8 0v5a4 4 0 0 0 4 4zm7-4h-2a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11z"/></svg>',
  stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>'
};
// Bạn đồng hành: mèo cam mập, răng khểnh. Nét mặt: vui, reo, động viên
function cat(m = 'vui') {
  const F = '#f5a142', D = '#d97b1e', L = '#fff3df', K = '#2a2422', S = 'stroke-linecap="round" stroke-linejoin="round"';
  const eye = m === 'reo' ? `<path d="M48 99q12-14 24 0M128 99q12-14 24 0" stroke="${K}" stroke-width="6" ${S}/>`
    : [60, 140].map(x => `<ellipse cx="${x}" cy="97" rx="11" ry="13" fill="${K}"/><circle cx="${x + 4}" cy="91" r="4.500" fill="#fff"/><circle cx="${x - 4}" cy="102" r="2" fill="#fff"/>`).join('');
  const brow = m === 'dongvien' ? `<path d="M46 79l19-6M154 79l-19-6" stroke="${D}" stroke-width="6" ${S}/>` : '';
  const mouth = m === 'reo' ? '<path d="M84 117h32q0 20-16 20t-16-20z" fill="#7a3030"/><path d="M91 131q9-7 18 0q-3 6-9 6t-9-6z" fill="#f08a80"/><path d="M107 117h8l-4 8z" fill="#fff"/>'
    : m === 'dongvien' ? `<path d="M89 121q11 6 22 0" stroke="${K}" stroke-width="4.500" ${S}/>`
    : `<path d="M107 119h9l-4 10z" fill="#fff" stroke="${D}" stroke-width="1.500" ${S}/><path d="M84 116q8 9 16 0q8 9 16 0" stroke="${K}" stroke-width="4.500" ${S}/>`;
  const paw = m === 'reo' ? `<path d="M54 184Q32 168 25 148M146 184q22-16 29-36" stroke="${F}" stroke-width="22" ${S}/><circle cx="25" cy="146" r="12" fill="${L}"/><circle cx="175" cy="146" r="12" fill="${L}"/>`
    : `<path d="M82 180v28M118 180v28" stroke="${F}" stroke-width="22" ${S}/><path d="M82 212v1M118 212v1" stroke="${L}" stroke-width="22" ${S}/>`;
  return `<svg class="pet" viewBox="0 0 200 230" fill="none" aria-hidden="true"><path d="M146 208q42 2 38-30q-3-14-13-10" stroke="${D}" stroke-width="16" ${S}/>
  <path d="M34 222q-10-84 66-84t66 84q0 6-8 6H42q-8 0-8-6z" fill="${F}"/><ellipse cx="100" cy="188" rx="38" ry="34" fill="${L}"/><ellipse cx="66" cy="217" rx="21" ry="11" fill="${L}"/><ellipse cx="134" cy="217" rx="21" ry="11" fill="${L}"/>${paw}
  <path d="M26 72Q20 28 32 17q10-3 40 24zM174 72q6-44-6-55q-10-3-40 24z" fill="${F}" stroke="${F}" stroke-width="5" ${S}/><path d="M36 56Q33 36 38 30q8 2 21 15zM164 56q3-20-2-26q-8 2-21 15z" fill="#f7b9a0"/>
  <ellipse cx="100" cy="90" rx="80" ry="58" fill="${F}"/><path d="M100 37v15M83 39l3 11M117 39l-3 11M28 84l11 3M26 99h12M172 84l-11 3M174 99h-12" stroke="${D}" stroke-width="7" ${S}/>
  <ellipse cx="100" cy="117" rx="27" ry="${m === 'reo' ? 22 : 18}" fill="${L}"/>${brow}${eye}${mouth}<path d="M93 106q7-3 14 0q-1 7-7 9q-6-2-7-9z" fill="#8a4a3a"/></svg>`;
}
const FLAME = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 1c1 5 7 7 7 14a8 8 0 0 1-16 0c0-4 2-6 4-8c0 2 1 3 2 4c2-3 3-6 3-10z" fill="#ff9d1c"/><path d="M12 13c2 2 3 3 3 5a3 3 0 0 1-6 0c0-2 2-3 3-5z" fill="#ffe08a"/></svg>';
// Âm mà bộ chấm nghe được -> ký hiệu để hiển thị
const SAID = { AA: 'ɑː', AE: 'æ', AH: 'ʌ', AO: 'ɔː', AW: 'aʊ', AY: 'aɪ', B: 'b', CH: 'tʃ', D: 'd', DH: 'ð', EH: 'e', ER: 'ɜː', EY: 'eɪ', F: 'f', G: 'g', HH: 'h', IH: 'ɪ', IY: 'iː', JH: 'dʒ', K: 'k', L: 'l', M: 'm', N: 'n', NG: 'ŋ', OW: 'əʊ', OY: 'ɔɪ', P: 'p', R: 'r', S: 's', SH: 'ʃ', T: 't', TH: 'θ', UH: 'ʊ', UW: 'uː', V: 'v', W: 'w', Y: 'j', Z: 'z', ZH: 'ʒ' };
const TIP = {
  'θ': 'Đưa đầu lưỡi ra giữa hai hàm răng rồi thổi hơi.', 'ð': 'Đầu lưỡi giữa hai hàm răng, rung cổ họng.', 'ʃ': 'Chu môi, thổi hơi nhẹ.', 'ʒ': 'Như ʃ nhưng rung cổ họng.',
  'dʒ': 'Chặn hơi như “đ” rồi bật sang ʒ.', 'tʃ': 'Chặn hơi như “t” rồi bật sang ʃ.', 'v': 'Răng trên chạm môi dưới, rung cổ họng.', 'z': 'Như “s” nhưng rung cổ họng.', 's': 'Giữ hơi “s” rõ, nhất là ở cuối từ.',
  't': 'Bật nhẹ hơi “t”, đừng nuốt mất ở cuối từ.', 'd': 'Chạm lưỡi sau răng trên rồi bật nhẹ.', 'k': 'Bật hơi “k”, đừng nuốt mất ở cuối từ.', 'p': 'Mím môi rồi bật hơi.', 'l': 'Đầu lưỡi chạm sau răng trên, giữ cả ở cuối từ.',
  'ɹ': 'Cong nhẹ lưỡi, không chạm vòm miệng, môi hơi tròn.', 'æ': 'Miệng mở rộng, giữa “a” và “e”.', 'ɑː': 'Âm “a” dài, sâu trong họng.', 'ɒ': 'Âm “o” ngắn, tròn môi.', 'ɔː': 'Âm “o” dài, tròn môi.', 'ɜː': 'Âm “ơ” dài, không cuốn lưỡi.',
  'iː': 'Kéo dài, môi như đang cười.', 'ɪ': 'Ngắn và lỏng, gần “ê”.', 'uː': 'Tròn môi, kéo dài.', 'ʊ': 'Ngắn và lỏng, môi hơi tròn.', 'əʊ': 'Từ “ơ” lướt sang “u”.', 'eɪ': 'Từ “e” lướt sang “i”.', 'aɪ': 'Từ “a” lướt sang “i”, đủ hai phần.', 'w': 'Tròn môi rồi mở nhanh.', 'h': 'Thở nhẹ ra từ cổ họng.', 'ŋ': 'Như “ng” ở cuối từ, không bật “g”.'
};
const show = p => SHOW[p] || p;
const cls = n => (n >= 80 ? 'ok' : n >= 55 ? 'md' : 'bd');

/* ---- Lưu tiến độ trên máy ---- */
const KEY = 'e42';
let st = { done: {}, items: {}, sounds: {}, act: {}, runs: {}, t: 0 }; // runs: chỗ đang học dở, t: lúc lưu
// Lưu ở hai nơi (localStorage và IndexedDB); khi mở app thì lấy bản mới hơn.
const idb = new Promise(ok => { try { const q = indexedDB.open(KEY, 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => ok(q.result); q.onerror = q.onblocked = () => ok(null); } catch { ok(null); } });
const save = () => {
  st.t = Date.now(); const s = JSON.stringify(st);
  try { localStorage.setItem(KEY, s); } catch {}
  idb.then(d => d?.transaction('kv', 'readwrite').objectStore('kv').put(s, 'st')).catch(() => {});
};
async function load() {
  const get = idb.then(d => d && new Promise(ok => { const q = d.transaction('kv').objectStore('kv').get('st'); q.onsuccess = () => ok(q.result); q.onerror = () => ok(null); })).catch(() => null);
  const both = [await Promise.race([get, new Promise(ok => setTimeout(ok, 2000))])];
  try { both.push(localStorage.getItem(KEY)); } catch {}
  for (const s of both) try { const d = JSON.parse(s || '{}'); if ((d.t || 0) >= st.t && d.done) st = { ...st, ...d }; } catch {}
  st.runs = Object.fromEntries(Object.entries(st.runs || {}).filter(([k, v]) => goodRun(k, v)));
}
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const plus = n => { const d = new Date(); d.setDate(d.getDate() + n); return dayKey(d); };
const streak = () => { const set = new Set(Object.values(st.done)); let n = 0; for (let i = set.has(dayKey()) ? 0 : -1; set.has(plus(i)); i--) n++; return n; };
const next = () => DAYS.findIndex((_, i) => !(i in st.done));
const say = v => ({ ...v.x, word: v }); // từ mới được luyện trong câu ví dụ
const ALL = new Map(DAYS.flatMap((d, i) => [...d.life.map(x => ({ ...x, kind: 'Câu đời sống' })), ...d.work.map(x => ({ ...x, kind: 'Câu công sở' })), ...d.voc.map(v => ({ ...say(v), kind: 'Từ mới' })), ...d.chunks.flatMap(c => c.ex.map(x => ({ ...x, chunk: c, kind: 'Cụm từ' }))), ...d.talk.lines.map(x => ({ ...x, kind: 'Hội thoại' }))].map(x => [x.id, { ...x, day: i }])));
// Chỗ học dở còn dùng được với nội dung hiện tại
function goodRun(k, v) {
  const [, f, n] = /^(L|chunk|talk|shadow|read)(\d+)$/.exec(k) || [], pos = m => Number.isInteger(v.i) && v.i >= 0 && v.i <= m, score = x => Array.isArray(x) && x.every(y => y == null || Number.isFinite(y));
  if (!f || !v || typeof v !== 'object' || !(f === 'read' ? READS : DAYS)[n]) return false;
  if (f === 'read') return pos(READS[n].s.length - 1);
  if (f === 'shadow') return pos(DAYS[n].talk.lines.length - 1) && [.7, .85, 1].includes(v.rate);
  if (f === 'talk') return pos(DAYS[n].talk.lines.length - 1) && [0, 1].includes(v.mine) && score(v.sc);
  return Array.isArray(v.steps) && pos(v.steps.length) && score(v.sum) && v.steps.every(s => Array.isArray(s) && ALL.has(s[0]) && (s[2] === 0 || s[2] === 'Ôn lại'));
}
const keep = (k, v) => { st.runs[k] = v; save(); };
const drop = k => { delete st.runs[k]; save(); };
const GAP = [1, 3, 7, 14, 30];
const due = () => Object.entries(st.items).filter(([id, r]) => r.due <= dayKey() && ALL.has(id)).sort((a, b) => a[1].last - b[1].last).map(([id]) => ALL.get(id));

/* ---- Bộ chấm ---- */
let judge = { state: 'loading', p: 0 }, worker, jobs = new Map(), jid = 0;
function startJudge() {
  worker?.terminate(); judge = { state: 'loading', p: 0 };
  worker = new Worker('worker.js', { type: 'module' });
  worker.onerror = () => { judge.state = 'fail'; settle(); paintJudge(); };
  worker.onmessage = ({ data: d }) => {
    if (d.type === 'progress') judge.p = d.p;
    if (d.type === 'ready') judge.state = 'ready';
    if (d.type === 'fail') { judge.state = 'fail'; settle(); }
    if (d.type === 'result') { jobs.get(d.id)?.(d); jobs.delete(d.id); }
    paintJudge();
  };
}
const settle = () => { jobs.forEach(f => f({ error: 'model' })); jobs.clear(); };
function paintJudge() {
  const m = $('#judge'); if (!m) return;
  m.hidden = judge.state === 'ready';
  if (judge.state === 'fail') m.innerHTML = 'Chưa tải được bộ chấm phát âm. <button id="retry" class="kind">Thử lại</button>';
  else m.textContent = judge.p && judge.p < 1 ? `Đang tải bộ chấm phát âm: ${Math.round(judge.p * 100)}% (chỉ tải lần đầu, 38 MB)` : 'Đang chuẩn bị bộ chấm phát âm…';
}
async function grade(item, pcm) {
  if (judge.state === 'fail') return { error: 'model' };
  const id = ++jid, slots = item.w.flatMap(w => w[2].map(p => ({ alts: ALTS[p] })));
  const r = await new Promise(ok => { jobs.set(id, ok); worker.postMessage({ id, pcm, slots }, [pcm.buffer]); });
  if (r.error) return r;
  if (r.perFrame < -0.6) return { off: true };
  let i = 0; const fixes = [];
  const words = item.w.map(([w, ipa, ps]) => {
    const s = ps.map(p => { const q = r.res[i++], n = toScore(q.margin); if (n < 50) fixes.push({ w, p, said: q.said, n }); return [p, n]; });
    const v = s.map(x => x[1]);
    return { s, n: Math.round(.6 * v.reduce((a, b) => a + b, 0) / v.length + .4 * Math.min(...v)) };
  });
  return { words, fixes: fixes.sort((a, b) => a.n - b.n), n: Math.round(words.reduce((a, b) => a + b.n, 0) / words.length) };
}

/* ---- Âm thanh ---- */
const player = new Audio(), clips = new Map();
const clip = id => { if (!clips.has(id)) clips.set(id, fetch(`a/${id}.mp3`).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => (clips.set(id, b = URL.createObjectURL(b)), b)).catch(() => (clips.delete(id), null))); return clips.get(id); };
async function listen(id, rate = 1) { let u = clip(id); if (typeof u !== 'string') u = await u; if (u) playUrl(u, rate); else hint('Chưa tải được giọng đọc. Kiểm tra mạng rồi thử lại.'); }
let seq = 0;
const stopSeq = () => { seq++; player.pause(); };
// Đọc lần lượt nhiều đoạn; at(i) báo đoạn đang đọc. Trả true nếu đọc hết.
async function readAll(ids, { from = 0, rate = () => 1, at = () => {} } = {}) {
  stopSeq(); const me = seq;
  for (let i = from; i < ids.length; i++) {
    let u = clip(ids[i]); if (typeof u !== 'string') u = await u;
    if (me !== seq) return false;
    if (!u) { hint('Chưa tải được giọng đọc. Kiểm tra mạng rồi thử lại.'); return false; }
    if (ids[i + 1]) clip(ids[i + 1]);
    at(i); playUrl(u, rate(), true);
    const ok = await new Promise(f => { const t = setInterval(() => { if (me !== seq) end(false); }, 100), e = () => end(true), x = () => end(false), end = v => { clearInterval(t); player.removeEventListener('ended', e); player.removeEventListener('error', x); f(v); }; player.addEventListener('ended', e); player.addEventListener('error', x); });
    if (!ok || me !== seq) return false;
    await new Promise(f => setTimeout(f, 250)); if (me !== seq) return false;
  }
  return true;
}
function playUrl(u, rate = 1, inSeq) { if (!inSeq) seq++; player.src = u; player.preservesPitch = true; player.defaultPlaybackRate = player.playbackRate = rate; player.play().catch(() => {}); }

let rec = null;
async function record(onLevel) {
  player.pause();
  const AC = window.AudioContext || window.webkitAudioContext, ctx = new AC();
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } }); }
  catch (e) { ctx.close(); throw e; }
  ctx.resume();
  const an = ctx.createAnalyser(), buf = new Float32Array(an.fftSize = 1024);
  ctx.createMediaStreamSource(stream).connect(an);
  const mr = new MediaRecorder(stream), parts = [];
  mr.ondataavailable = e => e.data.size && parts.push(e.data);
  const ended = new Promise(r => (mr.onstop = r));
  mr.start();
  let spoke = 0, quiet = 0, peak = 0, floor = .01; const t0 = performance.now();
  const stop = () => { clearInterval(tm); if (mr.state !== 'inactive') mr.stop(); };
  const tm = setInterval(() => {
    an.getFloatTimeDomainData(buf);
    const v = Math.sqrt(buf.reduce((a, x) => a + x * x, 0) / buf.length), now = performance.now();
    peak = Math.max(peak, v); floor = Math.min(floor, v + .002);
    onLevel(Math.min(1, v * 6));
    if (v > Math.max(.012, floor * 3, peak * .15)) { spoke += 50; quiet = 0; } else quiet += 50;
    if ((spoke > 250 && quiet > 1400) || now - t0 > 14000) stop();
  }, 50);
  const result = (async () => {
    await ended; stream.getTracks().forEach(t => t.stop());
    const blob = new Blob(parts, { type: mr.mimeType });
    try {
      const a = await ctx.decodeAudioData(await blob.arrayBuffer());
      const off = new OfflineAudioContext(1, Math.ceil(a.duration * 16000), 16000), s = off.createBufferSource();
      s.buffer = a; s.connect(off.destination); s.start();
      return { blob, pcm: trim((await off.startRendering()).getChannelData(0)) };
    } finally { ctx.close(); }
  })();
  return { stop, result };
}
function trim(x) { // bỏ khoảng lặng hai đầu
  const F = 320, e = []; let top = 0;
  for (let i = 0; i + F <= x.length; i += F) { let s = 0; for (let j = i; j < i + F; j++) s += x[j] * x[j]; e.push(Math.sqrt(s / F)); top = Math.max(top, e.at(-1)); }
  if (top < .004) return null;
  const on = e.map(v => v > top * .06), a = on.indexOf(true), b = on.lastIndexOf(true);
  const y = x.slice(Math.max(0, (a - 12) * F), Math.min(x.length, (b + 14) * F));
  return y.length < 4800 ? null : y;
}

/* ---- Màn hình chính ---- */
let tab = 'today';
const row = x => `<li><div><p class="en" lang="en">${esc(x.en)}</p><p class="vi">${esc(x.vi)}</p></div>${x.sc != null ? `<b class="num ${cls(x.sc)}" style="font-size:24px">${x.sc}</b>` : ''}<button class="pl" data-play="${x.id}" aria-label="Nghe ${esc(x.en)}">${IC.play}</button></li>`;
function home() {
  app.className = ''; nav.hidden = false;
  nav.querySelectorAll('button').forEach(b => b.dataset.tab === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
  ({ today, read: reads, book })[tab]();
  scrollTo(0, 0);
}
function today() {
  const left = st.runs['L' + next()], n = next(), finished = Object.values(st.done).includes(dayKey()), d = DAYS[n], rv = due().length, sk = streak();
  const week = Array.from({ length: 7 }, (_, i) => Object.values(st.done).includes(plus(i - 6)));
  app.innerHTML = `<header><div class="stat">${FLAME}<span>${sk ? `${sk} ngày liên tiếp` : 'Chuỗi ngày học'}</span><div class="week" role="img" aria-label="Bảy ngày gần đây: học ${week.filter(Boolean).length} ngày">${week.map(x => `<i class="${x ? 'on' : ''}"></i>`).join('')}</div></div>
    <p>${n < 0 ? 'Bạn đã học hết các bài hiện có' : finished ? 'Xong bài hôm nay. Bài tiếp theo' : `Bài ${n + 1}`}</p><h1>${esc(d ? d.t : 'Ôn lại cho nhớ lâu')}</h1>
    <div class="hero">${cat(finished ? 'reo' : 'vui')}<div class="bub">${d ? `<p>Âm hôm nay: <b lang="en">${d.snd}</b></p><p>${esc(d.tip)}</p>` : '<p>Giỏi lắm! Mỗi ngày ôn vài câu nhé.</p>'}</div></div></header>
    <p class="msg" id="judge"></p>
    ${d ? `<button class="go ${finished && !left ? 'alt' : ''}" data-go="${n}">${left ? `Học tiếp, câu ${Math.min(left.i + 1, left.steps.length)}/${left.steps.length}` : finished ? 'Học tiếp bài sau' : 'Bắt đầu nói'}</button>${left ? `<button class="again" data-do="fresh:${n}">Học lại bài này từ đầu</button>` : ''}` : ''}
    ${rv ? `<button class="go ${d && !finished ? 'alt' : ''}" data-review>Ôn ${Math.min(rv, 10)} câu đến hạn</button>` : ''}
    ${acts(finished ? +Object.keys(st.done).filter(k => st.done[k] === dayKey()).pop() : n < 0 ? DAYS.length - 1 : n)}
    ${d ? `<details><summary>Xem trước câu và từ của bài</summary><ul>${[...d.life, ...d.work, ...d.voc].map(row).join('')}</ul></details>` : ''}
    <h2 class="sec">Hành trình của bạn</h2><div class="path">${DAYS.map((x, i) => { const k = i in st.done ? 'done' : i === n ? 'now' : ''; return `<div class="stop ${k}" style="--x:${[0, 52, 74, 52, 0, -52, -74, -52][i % 8]}px"><button class="node" ${k ? `data-go="${i}"` : 'disabled'} aria-label="Bài ${i + 1}: ${esc(x.t)}">${i + 1}</button><span>${esc(x.t)}</span></div>`; }).join('')}</div>`;
  if (d) [...d.life, ...d.work, ...d.voc].forEach(x => clip(x.id));
  paintJudge();
}
function book() {
  const weak = Object.entries(st.sounds).filter(([, [ok, all]]) => all >= 4 && ok / all < .8).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).slice(0, 5);
  const ds = DAYS.map((d, i) => [d, i]).filter(([, i]) => i in st.done).reverse();
  const sc = id => st.items[id]?.best;
  app.innerHTML = `<header><h1>Sổ tay</h1><p>${Object.keys(st.items).length} câu và từ bạn đã nói thành tiếng</p></header>
    ${weak.length ? `<h2 class="sec">Âm cần luyện thêm</h2><div class="weak">${weak.map(([p, [ok, all]]) => `<div><b>${show(p)}</b>đúng ${Math.round(ok / all * 100)}%</div>`).join('')}</div>` : ''}
    ${ds.map(([d, i]) => `<h2 class="sec">Bài ${i + 1}: ${esc(d.t)}</h2><ul>${[...d.life, ...d.work].map(x => row({ ...x, sc: sc(x.id) })).join('')}${d.voc.map(v => row({ ...v, sc: sc(v.x.id) })).join('')}</ul><button class="go alt" data-go="${i}">Luyện lại bài này</button>`).join('') || '<p class="note" style="font-size:17px">Học xong bài đầu tiên, các câu và từ của bạn sẽ nằm ở đây.</p>'}
    <h2 class="sec">Giữ tiến độ</h2><div class="keep"><p>Trước khi xoá hoặc thêm lại app: sao chép mã này, dán vào Ghi chú. Mở app mới, dán mã vào ô dưới rồi khôi phục.</p>
    <button class="go alt" data-do="copy">Sao chép mã tiến độ</button><textarea id="code" rows="3" aria-label="Mã tiến độ" placeholder="Dán mã tiến độ vào đây" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea><button class="go alt" data-do="restore">Khôi phục</button><p class="hint" id="hint" role="status"></p></div>
    <p class="note">Giọng nói của bạn được chấm ngay trên máy và không gửi đi đâu. Điểm chỉ để tham khảo: bộ chấm vẫn có lúc nghe nhầm.<br>Bộ chấm: <a href="https://huggingface.co/GersonHMG/lapwing-small">lapwing-small</a> của GersonHMG (CC BY-NC 4.0). Phông chữ: Nunito (OFL). Giọng đọc: <a href="https://huggingface.co/hexgrad/Kokoro-82M">Kokoro</a> (Apache 2.0).</p>`;
}

/* ---- Luyện nói ---- */
let run = null;
function start(day) {
  if (st.runs['L' + day]) return resume('L' + day);
  const d = DAYS[day], f = id => ALL.get(id), ph = [...d.life, ...d.work];
  const old = due().filter(x => x.day !== day).slice(0, 5);
  begin([...old.map(x => ({ x, recall: true, tag: 'Ôn lại' })), ...ph.map(x => ({ x: f(x.id) })), ...d.voc.map(v => ({ x: f(v.x.id) })), ...ph.map(x => ({ x: f(x.id), recall: true }))], day);
}
const begin = (steps, day, act) => { run = { steps, day, act, key: day != null ? 'L' + day : act, i: 0, sum: [] }; step(); };
function resume(key) { // học tiếp từ câu chưa nói
  const v = st.runs[key], day = key[0] === 'L' ? +key.slice(1) : null;
  run = { key, day, act: day == null ? key : undefined, i: v.i + (v.sum[v.i] != null ? 1 : 0), sum: [...v.sum], steps: v.steps.map(([id, recall, tag]) => ({ x: ALL.get(id), recall: !!recall, tag: tag || undefined })) };
  step();
}
const keepRun = () => run.key && keep(run.key, { i: run.i, sum: run.sum, steps: run.steps.map(s => [s.x.id, s.recall ? 1 : 0, s.tag || 0]) });
const quit = () => { rec?.stop?.(); rec = null; stopSeq(); run = scr = null; home(); };
const hint = t => { const h = $('#hint'); if (h) h.textContent = t; };
const words = (x, r, ipa = true) => x.w.map(([w, p], i) => `<span class="w ${r ? cls(r.words[i].n) : ''}">${esc(w)}${ipa ? `<small>${esc(p)}</small>` : ''}</span>`).join('');
function step(r, mine) {
  const { steps, i } = run, s = steps[i];
  if (!s) return finish();
  keepRun();
  const x = s.x, hide = s.recall && !r && !s.peek;
  nav.hidden = true; app.className = 'play';
  clip(x.id); if (x.word) clip(x.word.id); if (steps[i + 1]) clip(steps[i + 1].x.id);
  const fx = r?.fixes?.slice(0, 3) || [];
  app.innerHTML = `<div class="card"><div class="top"><button data-quit aria-label="Thoát"><svg viewBox="0 0 24 24"><path d="M4 4l16 16M20 4L4 20"/></svg></button><div class="bar" role="img" aria-label="Câu ${i + 1} trên ${steps.length}"><i style="width:${i / steps.length * 100}%"></i></div></div>
  <div class="mid"><p class="kind">${s.recall ? `${s.tag ? s.tag + ': n' : 'N'}ói bằng tiếng Anh, không nhìn` : x.kind}</p>
  ${x.word && !s.recall ? `<div><p class="en" lang="en">${esc(x.word.en)}</p><p class="vi">/${x.word.w.map(w => esc(w[1])).join(' ')}/ ${esc(x.word.vi)}</p></div>` : ''}
  ${x.chunk && !s.recall ? `<div><p class="en" lang="en">${esc(x.chunk.p)}</p><p class="vi">${esc(x.chunk.vi)}</p></div>` : ''}
  <div class="say">${cat(r?.n >= 80 ? 'reo' : r ? 'dongvien' : 'vui')}<div class="bub ${x.word && !s.recall ? 'ex' : ''}">${hide ? `<p class="en">${esc(x.vi)}</p>` : `<p class="en" lang="en">${words(x, r)}</p><p class="vi">${esc(x.vi)}</p>`}</div></div>
  ${r?.n != null ? `<div class="fb ${cls(r.n)}"><div class="res"><b class="num ${cls(r.n)}">${r.n}</b><p>${r.n >= 80 ? 'Tuyệt vời! Nghe rất rõ.' : r.n >= 55 ? 'Khá tốt! Sửa vài âm là chuẩn.' : 'Cố lên! Nghe mẫu chậm rồi thử lại nhé.'}</p></div>${fx.length ? `<ul class="fix">${fx.map(f => `<li><b lang="en">${esc(f.w.replace(/[^\w'’-]/g, ''))}</b>: âm <b>${show(f.p)}</b> ${f.said ? `nghe giống <b>${SAID[f.said]}</b>` : 'bị thiếu'}. ${TIP[f.p] || ''}</li>`).join('')}</ul>` : ''}</div>` : ''}
  <div class="listen">${hide ? '<button data-peek>Xem câu mẫu</button>' : `${x.word && !s.recall ? `<button data-play="${x.word.id}">Nghe từ</button>` : ''}<button data-play="${x.id}">Nghe mẫu</button><button data-slow="${x.id}">Nghe chậm</button>`}${mine ? '<button data-mine>Nghe lại mình</button>' : ''}</div></div>
  <div class="act"><span></span><button class="rec" data-rec aria-label="Ghi âm">${IC.mic}</button><button class="next" data-next>${mine ? 'Tiếp' : 'Bỏ qua'}</button></div>
  <p class="hint" id="hint" role="status">${r?.off ? 'Chưa khớp với câu này. Bạn thử nói lại cả câu nhé.' : r?.error ? 'Chưa chấm được, nhưng bạn vẫn nghe lại giọng mình được.' : r?.silent ? 'Chưa nghe thấy tiếng bạn. Nói gần micro hơn nhé.' : r ? 'Chạm để nói lại' : 'Chạm rồi nói cả câu, dừng là máy tự chấm'}</p></div>`;
  run.mine = mine;
}
async function capture(b, x, alive) { // ghi âm rồi chấm; trả null nếu đã rời màn hình hoặc lỗi
  if (rec) { rec.stop?.(); return null; }
  rec = {}; stopSeq(); hint('Đang mở micro…');
  try {
    const r = await record(v => b.style.setProperty('--lv', v));
    if (!alive()) { rec = null; r.stop(); return null; }
    rec = r; b.innerHTML = IC.stop; b.setAttribute('aria-label', 'Dừng ghi âm'); hint('Đang nghe bạn nói…');
    const { blob, pcm } = await r.result; if (rec === r) rec = null;
    if (!alive()) return null;
    b.disabled = true; b.style.setProperty('--lv', 0); b.innerHTML = IC.mic; hint(judge.state === 'loading' ? 'Đang chờ tải bộ chấm…' : 'Đang chấm…');
    const g = pcm ? await grade(x, pcm) : { silent: true };
    return alive() ? { g, mine: URL.createObjectURL(blob) } : null;
  } catch (e) {
    rec = null; b.disabled = false; b.innerHTML = IC.mic;
    if (alive()) hint(e?.name === 'NotAllowedError' ? 'App chưa được phép dùng micro. Mở lại app và chọn Cho phép, hoặc bật micro cho Safari trong Cài đặt.' : 'Không ghi âm được. Thử lại nhé.');
    return null;
  }
}
async function toggleRec() {
  const me = run, s = run.steps[run.i], at = run.i, c = await capture($('[data-rec]'), s.x, () => run === me && me.i === at);
  if (!c) return;
  if (me.mine) URL.revokeObjectURL(me.mine);
  if (c.g.n != null) { me.sum[at] = c.g.n; log(s, c.g); }
  step(c.g.words ? c.g : { ...c.g, words: s.x.w.map(() => ({ n: NaN })) }, c.mine);
  if (!c.g.words) app.querySelectorAll('.w').forEach(w => (w.className = 'w'));
}
function log(s, g) {
  const o = st.items[s.x.id] || { best: 0, box: 0 }; // hộp ôn: nói tốt thì giãn ngày, chưa tốt thì mai ôn
  if (o.day !== dayKey()) { o.day = dayKey(); o.from = o.box; }
  o.last = g.n; o.best = Math.max(o.best, g.n);
  o.box = g.n >= 75 ? Math.min(GAP.length - 1, o.from + 1) : 0; o.due = plus(GAP[g.n >= 75 ? o.from : 0]);
  st.items[s.x.id] = o;
  g.words.forEach(w => w.s.forEach(([p, n]) => { const c = st.sounds[p] || (st.sounds[p] = [0, 0]); if (c[1] >= 40) { c[0] *= .5; c[1] *= .5; } c[0] += n >= 50; c[1]++; }));
  save();
}
function finish() {
  if (run.key) drop(run.key);
  if (run.act) { st.act[run.act] = dayKey(); save(); }
  const v = run.sum.filter(x => x != null), avg = v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null, ok = v.length > 0, full = v.length >= 5;
  if (run.day != null && full && !(run.day in st.done)) { st.done[run.day] = dayKey(); save(); }
  app.innerHTML = `<div class="card"><div class="mid end">${cat(ok ? 'reo' : 'dongvien')}<p class="kind">${ok ? 'Xong rồi' : 'Chưa có câu nào được chấm'}</p><h1 style="font-size:30px">${ok ? `Bạn vừa nói ${v.length} câu tiếng Anh thành tiếng.` : 'Lần tới nói thử vài câu nhé.'}</h1>${ok ? `<div class="res"><b class="num ${cls(avg)}">${avg}</b><p>Điểm trung bình${run.day != null && !(run.day in st.done) ? '. Nói ít nhất 5 câu để tính là xong bài.' : ''}</p></div>` : ''}</div><button class="go" style="width:100%;margin:0 0 8px" data-quit>Về trang chính</button></div>`;
}

/* ---- Hội thoại, cụm từ, nói đuổi ---- */
let scr = null; // màn hình phụ đang mở
const top = p => `<div class="top"><button data-quit aria-label="Thoát"><svg viewBox="0 0 24 24"><path d="M4 4l16 16M20 4L4 20"/></svg></button><div class="bar" role="img" aria-label="Tiến độ ${Math.round(p * 100)}%"><i style="width:${p * 100}%"></i></div></div>`;
const open = s => { stopSeq(); scr = s; nav.hidden = true; app.className = 'play'; scrollTo(0, 0); };
const mark = k => { st.act[k] = dayKey(); save(); };
const TILE = {
  talk: ['Hội thoại', 'Nghe rồi đóng vai', '<path d="M4 5h16v11H10l-5 4v-4H4z"/>'],
  chunk: ['Cụm từ', 'Học cả cụm, nói cho nhanh', '<path d="M3 7h8v10H3zM13 7h8v10h-8z"/>'],
  shadow: ['Nói đuổi', 'Nói cùng lúc với giọng mẫu', '<path d="M3 10h3v4H3zM8 6h3v12H8zM13 3h3v18h-3zM18 8h3v8h-3z"/>']
};
const acts = d => `<h2 class="sec">Luyện thêm bài ${d + 1}</h2><div class="tiles">${Object.entries(TILE).map(([k, [t, s, p]]) => `<button data-do="${k}:${d}" class="t-${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg><span><b>${t}</b>${st.runs[k + d] ? `Đang học dở, câu ${st.runs[k + d].i + 1}` : st.act[k + d] ? 'Đã luyện' : s}</span></button>`).join('')}</div>`;

function talk(d) { open({ k: 'talk', d, text: false, pick: null }); talkView(); }
function talkView() {
  const { d, text, pick, on } = scr, t = DAYS[d].talk;
  t.lines.forEach(x => clip(x.id));
  app.innerHTML = `<div class="card">${top(0)}<div class="flow"><p class="kind">Nghe hội thoại</p><h1>${esc(t.t)}</h1>
    <div class="chat">${t.lines.map((x, i) => `<button class="b ${i % 2 ? 'me' : ''}" data-line="${i}" aria-label="Nghe câu ${i + 1}">${text ? `<span lang="en">${esc(x.en)}</span><small>${esc(x.vi)}</small>` : '<span class="dots"></span>'}</button>`).join('')}</div>
    <div class="listen"><button data-do="talkPlay">Nghe cả đoạn</button><button data-do="talkText">${text ? 'Ẩn chữ' : 'Hiện chữ'}</button></div>
    <h2>${esc(t.q)}</h2><div class="opts">${t.opts.map((o, i) => `<button data-do="talkPick:${i}" class="${pick == null ? '' : i === t.ans ? 'yes' : i === pick ? 'no' : ''}">${esc(o)}</button>`).join('')}</div>
    <p class="hint" id="hint" role="status">${pick == null ? 'Nghe trước, chưa cần nhìn chữ' : pick === t.ans ? 'Đúng rồi!' : 'Chưa đúng, nghe lại thử nhé.'}</p></div>
 ${st.runs['talk' + d] ? `<button class="go" data-do="roleOn" style="width:100%;margin:8px 0">Đóng vai tiếp, câu ${st.runs['talk' + d].i + 1}/${t.lines.length}</button>` : ''}
    <button class="go ${st.runs['talk' + d] ? 'alt' : ''}" data-do="roleA" style="width:100%;margin:8px 0">Đóng vai người trả lời</button><button class="go alt" data-do="roleB" style="width:100%;margin:8px 0 6px">Đóng vai người mở lời</button></div>`;
}
const lit = i => app.querySelectorAll('.b').forEach((b, j) => b.classList.toggle('on', j === i));
async function role(mine) { open({ k: 'role', d: scr.d, mine, i: 0, sc: [], peek: false }); roleStep(); }
function roleOn() { const { mine, i, sc } = st.runs['talk' + scr.d]; open({ k: 'role', d: scr.d, mine, i: i + (sc[i] != null && i < DAYS[scr.d].talk.lines.length - 1 ? 1 : 0), sc: [...sc], peek: false }); roleStep(); }
function roleStep(res) {
  const s = scr, L = DAYS[s.d].talk.lines, x = L[s.i], my = x && s.i % 2 === s.mine;
  if (!x) return roleEnd();
  keep('talk' + s.d, { mine: s.mine, i: s.i, sc: s.sc });
  app.innerHTML = `<div class="card">${top(s.i / L.length)}<div class="flow"><div class="chat">${L.slice(0, s.i + 1).map((y, i) => {
    const m = i % 2 === s.mine, now = i === s.i;
    return `<button class="b ${m ? 'me' : ''}" data-line="${i}">${now && my && !s.peek && !res ? `<span>${esc(y.vi)}</span><small>Bạn nói câu này bằng tiếng Anh</small>` : `<span lang="en">${now && res?.words ? words(y, res, false) : esc(y.en)}</span><small>${esc(y.vi)}</small>`}${s.sc[i] != null ? `<b class="num ${cls(s.sc[i])}">${s.sc[i]}</b>` : ''}</button>`; }).join('')}</div>
    ${res?.fixes?.length ? `<p class="fb ${cls(res.n)}">${esc(res.fixes[0].w.replace(/[^\w'’-]/g, ''))}: chú ý âm <b>${show(res.fixes[0].p)}</b>. ${TIP[res.fixes[0].p] || ''}</p>` : ''}</div>
    ${my ? `<div class="act">${res || s.peek ? '<span></span>' : '<button class="next" style="text-align:left" data-do="rolePeek">Xem câu</button>'}<button class="rec" data-do="roleRec" aria-label="Ghi âm">${IC.mic}</button><button class="next" data-do="roleNext">${res ? 'Tiếp' : 'Bỏ qua'}</button></div>` : '<div class="act"><span></span><button class="next" data-do="roleNext">Tiếp</button></div>'}
    <p class="hint" id="hint" role="status">${!my ? 'Đang nghe…' : res?.off ? 'Chưa khớp câu này. Nói lại hoặc bấm Tiếp.' : res?.silent ? 'Chưa nghe thấy tiếng bạn. Nói gần micro hơn nhé.' : res?.error ? 'Chưa chấm được. Bạn cứ nói tiếp nhé.' : res ? 'Chạm micro để nói lại' : 'Tới lượt bạn'}</p></div>`;
  app.querySelector('.chat').lastElementChild.scrollIntoView({ block: 'center' });
  if (!my) { const at = s.i; readAll([x.id]).then(ok => { if (ok && scr === s && s.i === at) { s.i++; roleStep(); } }); }
}
function roleEnd() {
  const v = scr.sc.filter(x => x != null), n = v.length ? Math.round(v.reduce((a, b) => a + b) / v.length) : null;
  drop('talk' + scr.d); mark('talk' + scr.d);
  app.innerHTML = `<div class="card"><div class="mid end">${cat('reo')}<h1>Bạn vừa nói chuyện trọn một đoạn hội thoại!</h1>${n != null ? `<div class="res"><b class="num ${cls(n)}">${n}</b><p>Điểm trung bình</p></div>` : ''}</div><button class="go alt" style="width:100%;margin:0 0 14px" data-do="swap">Đổi vai nói lại</button><button class="go" style="width:100%;margin:0 0 8px" data-quit>Về trang chính</button></div>`;
}

function shadow(d) { const v = st.runs['shadow' + d]; open({ k: 'shadow', d, i: v?.i || 0, rate: v?.rate || .85, live: false }); v?.i ? shadowView('Bấm nút để nói tiếp từ câu này') : shadowView(); }
function shadowView(phase = 'Bấm nút để bắt đầu. Nên đeo tai nghe.') {
  const s = scr, L = DAYS[s.d].talk.lines, x = L[s.i];
  app.innerHTML = `<div class="card">${top(s.i / L.length)}<div class="mid"><p class="kind" id="phase" role="status">${phase}</p><div class="say">${cat()}<div class="bub"><p class="en" lang="en">${words(x)}</p><p class="vi">${esc(x.vi)}</p></div></div>
    <div class="listen">${[.7, .85, 1].map(v => `<button data-do="shRate:${v}" aria-pressed="${v === s.rate}">${{ .7: 'Chậm', .85: 'Vừa', 1: 'Tự nhiên' }[v]}</button>`).join('')}</div></div>
    <div class="act"><button class="next" style="text-align:left" data-do="shGo:-1">${s.i ? 'Câu trước' : ''}</button><button class="rec" data-do="shToggle" aria-label="${s.live ? 'Tạm dừng' : 'Bắt đầu'}">${s.live ? IC.pause : IC.play}</button><button class="next" data-do="shGo:1">Câu sau</button></div>
    <p class="hint" id="hint">Mỗi câu nghe một lần, rồi nói cùng lúc hai lần</p></div>`;
}
async function shadowRun() {
  const s = scr, L = DAYS[s.d].talk.lines; s.live = true;
  const here = () => keep('shadow' + s.d, { i: s.i, rate: s.rate }); here();
  while (scr === s && s.live && s.i < L.length) {
    for (let k = 0; k < 3; k++) {
      shadowView(k ? `Nói cùng lúc! Lần ${k}` : 'Nghe trước');
      if (!await readAll([L[s.i].id], { rate: () => s.rate })) return;
      await new Promise(f => setTimeout(f, 350));
      if (scr !== s || !s.live) return;
    }
    s.i++; if (s.i < L.length) here();
  }
  if (scr !== s) return;
  if (s.i >= L.length) { drop('shadow' + s.d); mark('shadow' + s.d); app.innerHTML = `<div class="card"><div class="mid end">${cat('reo')}<h1>Xong! Miệng bạn đã quen nhịp hơn rồi.</h1></div><button class="go" style="width:100%;margin:0 0 8px" data-quit>Về trang chính</button></div>`; }
}
player.addEventListener('timeupdate', () => { // tô từ đang đọc theo tỉ lệ thời gian
  if (scr?.k !== 'shadow' || !player.duration) return;
  const ws = [...app.querySelectorAll('.w')], len = ws.map(w => w.firstChild.data.length + 1), all = len.reduce((a, b) => a + b, 0), p = Math.max(0, (player.currentTime - .15) / (player.duration - .4)) * all;
  let c = 0; ws.forEach((w, i) => { w.classList.toggle('cur', p >= c && p < c + len[i]); c += len[i]; });
});

/* ---- Bài đọc ---- */
function reads() {
  const by = {}; READS.forEach((x, i) => (by[x.k] ||= []).push([x, i]));
  app.innerHTML = `<header><h1>Nghe đọc</h1><p>Nghe trước, đọc sau. Chạm một câu để nghe từ câu đó.</p></header>${Object.entries(by).map(([k, v]) => `<h2 class="sec">${esc(k)}</h2><ul>${v.map(([x, i]) => `<li><div><p class="en" lang="en">${esc(x.t)}</p><p class="vi">${st.runs['read' + i] ? `Đang nghe dở, câu ${st.runs['read' + i].i + 1}/${x.s.length}. ` : st.act['read' + i] ? 'Đã nghe hết. ' : ''}${esc(x.n)}</p></div><button class="pl" data-do="read:${i}" aria-label="Mở ${esc(x.t)}">${IC.play}</button></li>`).join('')}</ul>`).join('')}`;
}
function read(i) { open({ k: 'read', n: i, i: st.runs['read' + i]?.i || 0, rate: 1, vi: false, hide: false, live: false, picks: {} }); readView(); READS[i].s.slice(scr.i, scr.i + 3).forEach(x => clip(x.id)); }
function readView() {
  const s = scr, x = READS[s.n];
  app.innerHTML = `<div class="card">${top(0)}<div class="flow"><p class="kind">${esc(x.k)}</p><h1 lang="en">${esc(x.t)}</h1><p class="vi">${esc(x.n)}</p>
    <div class="listen"><button data-do="rdHide" aria-pressed="${s.hide}">${s.hide ? 'Hiện chữ' : 'Ẩn chữ, chỉ nghe'}</button><button data-do="rdVi" aria-pressed="${s.vi}">${s.vi ? 'Ẩn bản dịch' : 'Hiện bản dịch'}</button></div>
    <div class="text ${s.hide ? 'blur' : ''}">${x.s.map((y, i) => `<p><button data-do="rdFrom:${i}" lang="en">${esc(y.en)}</button>${s.vi ? `<small>${esc(y.vi)}</small>` : ''}</p>`).join('')}</div>
    <h2>Từ trong bài</h2><ul class="fix">${x.w.map(([a, b]) => `<li><b lang="en">${esc(a)}</b>: ${esc(b)}</li>`).join('')}</ul>
    ${x.q.length ? `<h2>Thử hiểu bài</h2>${x.q.map((q, i) => { const p = s.picks[i]; return `<p>${esc(q.q)}</p><div class="opts">${q.o.map((o, j) => `<button data-do="rdPick:${i}.${j}" class="${p == null ? '' : j === q.a ? 'yes' : j === p ? 'no' : ''}">${esc(o)}</button>`).join('')}</div>${p != null ? `<p class="fb ${p === q.a ? 'ok' : 'md'}">${p === q.a ? 'Đúng rồi!' : 'Chưa đúng.'} ${esc(q.why)}</p>` : ''}`; }).join('')}` : ''}</div>
    <div class="dock"><button class="next" style="text-align:left" data-do="rdRate">Tốc độ ${String(s.rate).replace('.', ',')}x</button><button class="rec" data-do="rdToggle" aria-label="${s.live ? 'Tạm dừng' : 'Nghe đọc'}">${s.live ? IC.pause : IC.play}</button><p class="hint" id="hint" role="status">Câu ${s.i + 1}/${x.s.length}</p></div></div>`;
  rdLit();
}
const rdLit = () => app.querySelectorAll('.text p').forEach((p, i) => p.classList.toggle('on', i === scr.i));
async function readRun(from) {
  const s = scr, x = READS[s.n]; s.live = true; s.i = from; keepView(readView);
  const ok = await readAll(x.s.map(y => y.id), { from, rate: () => s.rate, at: i => { s.i = i; keep('read' + s.n, { i }); rdLit(); hint(`Câu ${i + 1}/${x.s.length}`); const p = app.querySelectorAll('.text p')[i], b = p?.getBoundingClientRect(); if (b && (b.top < 60 || b.bottom > innerHeight - 140)) p.scrollIntoView({ block: 'center', behavior: 'smooth' }); } });
  if (scr !== s || !ok) return;
  s.live = false; s.i = 0; drop('read' + s.n); mark('read' + s.n); keepView(readView); hint('Bạn đã nghe hết bài!');
}
const keepView = f => { const y = scrollY; f(); scrollTo(0, y); };

const obj = x => x && typeof x === 'object' && !Array.isArray(x), day = x => /^\d{4}-\d\d-\d\d$/.test(x), num = x => Number.isFinite(x);
function readCode(t) { // chỉ nhận đúng dạng dữ liệu của app
  const d = JSON.parse(atob(t.replace(/\s/g, '').replace(/^E42:/, ''))), pick = (o, ok) => Object.fromEntries(Object.entries(obj(o) ? o : {}).filter(([k, v]) => ok(v, k)));
  if (!obj(d) || !obj(d.done) || !obj(d.items)) throw 0;
  return { done: pick(d.done, (v, k) => day(v) && DAYS[k]), act: pick(d.act, (v, k) => day(v) && /^[a-z]+\d+$/.test(k)),
    items: pick(d.items, (v, k) => ALL.has(k) && obj(v) && num(v.best) && num(v.last) && num(v.box) && v.box >= 0 && v.box < GAP.length && day(v.due)),
    runs: pick(d.runs, (v, k) => goodRun(k, v)),
    sounds: pick(d.sounds, (v, k) => ALTS[k] && Array.isArray(v) && v.length === 2 && v.every(num)) };
}
const DO = {
  copy: async () => {
    const t = 'E42:' + btoa(JSON.stringify(st).replace(/[\u0080-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')));
    try { await navigator.clipboard.writeText(t); hint('Đã sao chép. Dán vào Ghi chú để giữ.'); }
    catch { const c = $('#code'); c.value = t; c.select(); hint('Hãy tự sao chép mã trong ô trên.'); }
  },
  restore: () => {
    try { st = { ...readCode($('#code').value), t: 0 }; save(); home(); hint(`Đã khôi phục ${Object.keys(st.done).length} bài.`); }
    catch { hint('Mã chưa đúng. Sao chép lại toàn bộ mã nhé.'); }
  },
  talk, shadow, read,
  fresh: d => { drop('L' + d); start(d); },
  chunk: d => { if (st.runs['chunk' + d]) return resume('chunk' + d); const x = DAYS[d].chunks.flatMap(c => c.ex.map(e => ALL.get(e.id))); begin([...x.map(x => ({ x })), ...x.map(x => ({ x, recall: true }))], null, 'chunk' + d); },
  talkPlay: () => readAll(DAYS[scr.d].talk.lines.map(x => x.id), { at: lit }).then(() => lit(-1)),
  talkText: () => { stopSeq(); scr.text = !scr.text; keepView(talkView); },
  talkPick: i => { stopSeq(); scr.pick = i; keepView(talkView); },
  roleOn, roleA: () => role(1), roleB: () => role(0), swap: () => role(1 - scr.mine),
  rolePeek: () => { scr.peek = true; roleStep(); },
  roleNext: () => { rec?.stop?.(); rec = null; stopSeq(); scr.i++; scr.peek = false; roleStep(); },
  roleRec: async () => {
    const s = scr, at = s.i, x = ALL.get(DAYS[s.d].talk.lines[at].id), c = await capture($('.rec'), x, () => scr === s && s.i === at);
    if (!c) return;
    URL.revokeObjectURL(c.mine);
    if (c.g.n != null) { s.sc[at] = c.g.n; log({ x }, c.g); }
    roleStep(c.g);
  },
  shToggle: () => { if (scr.live) { scr.live = false; stopSeq(); shadowView('Đang tạm dừng'); } else shadowRun(); },
  shRate: v => { scr.rate = v; player.playbackRate = v; app.querySelectorAll('[data-do^=shRate]').forEach(b => b.setAttribute('aria-pressed', b.dataset.do === 'shRate:' + v)); },
  shGo: async n => { const s = scr, was = s.live, to = s.i + n; if (to < 0 || to >= DAYS[s.d].talk.lines.length) return; s.live = false; stopSeq(); s.i = to; keep('shadow' + s.d, { i: to, rate: s.rate }); shadowView('Bấm nút để tiếp tục'); if (was) { await new Promise(f => setTimeout(f, 500)); if (scr === s && !s.live && s.i === to) shadowRun(); } },
  rdHide: () => { scr.hide = !scr.hide; keepView(readView); }, rdVi: () => { scr.vi = !scr.vi; keepView(readView); },
  rdRate: () => { scr.rate = { 1: 1.15, 1.15: .8, .8: 1 }[scr.rate]; player.playbackRate = scr.rate; keepView(readView); },
  rdToggle: () => { if (scr.live) { scr.live = false; stopSeq(); keepView(readView); } else readRun(scr.i); },
  rdFrom: i => readRun(i),
  rdPick: v => { const [i, j] = String(v).split('.').map(Number); scr.picks[i] = j; keepView(readView); }
};

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.tab) { tab = d.tab; home(); }
  else if (d.do) { const [f, v] = d.do.split(':'); DO[f](f === 'rdPick' ? v : v === undefined ? undefined : +v); }
  else if (d.line) listen(DAYS[scr.d].talk.lines[+d.line].id);
  else if (d.play) listen(d.play);
  else if (d.slow) listen(d.slow, .7);
  else if ('mine' in d) playUrl(run.mine);
  else if (d.go) start(+d.go);
  else if ('review' in d) begin(due().slice(0, 10).map(x => ({ x, recall: true, tag: 'Ôn lại' })), null);
  else if ('quit' in d) quit();
  else if ('peek' in d) { run.steps[run.i].peek = true; step(); }
  else if ('rec' in d) toggleRec();
  else if ('next' in d) { rec?.stop?.(); rec = null; stopSeq(); run.i++; step(); }
  else if (b.id === 'retry') { startJudge(); paintJudge(); }
});
startJudge(); load().then(home);
navigator.storage?.persist?.();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
