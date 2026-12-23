import { DAYS, ALTS, SHOW } from './data.js';
import { toScore } from './score.js';

const $ = (s, r = document) => r.querySelector(s), app = $('#app'), nav = $('#nav');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const IC = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>',
  mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15a4 4 0 0 0 4-4V6a4 4 0 0 0-8 0v5a4 4 0 0 0 4 4zm7-4h-2a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11z"/></svg>',
  stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>'
};
// Bạn đồng hành: chú corgi. Nét mặt: vui, reo, động viên
function dog(m = 'vui') {
  const eye = m === 'reo' ? '<path d="M70 98q9-12 18 0M112 98q9-12 18 0" fill="none" stroke="#3a2a20" stroke-width="6" stroke-linecap="round"/>'
    : '<circle cx="79" cy="96" r="8" fill="#3a2a20"/><circle cx="121" cy="96" r="8" fill="#3a2a20"/><circle cx="82" cy="93" r="2.6" fill="#fff"/><circle cx="124" cy="93" r="2.6" fill="#fff"/>';
  const mouth = m === 'dongvien' ? '<path d="M88 134q12 9 24 0" fill="none" stroke="#3a2a20" stroke-width="5" stroke-linecap="round"/>'
    : '<path d="M82 129q18 6 36 0q-2 24-18 24t-18-24z" fill="#5b2b2b"/><path d="M90 144q10-8 20 0q-3 9-10 9t-10-9z" fill="#ff9aa8"/>';
  const brow = m === 'dongvien' ? '<path d="M68 82l16-5M132 82l-16-5" stroke="#b86a1c" stroke-width="5" stroke-linecap="round"/>' : '';
  const paw = m === 'reo' ? '<path d="M50 206Q22 190 18 160" stroke="#f2a03d" stroke-width="22" stroke-linecap="round"/><path d="M150 206q28-16 32-46" stroke="#f2a03d" stroke-width="22" stroke-linecap="round"/><circle cx="18" cy="158" r="12" fill="#fff"/><circle cx="182" cy="158" r="12" fill="#fff"/>' : '';
  return `<svg class="dog" viewBox="0 0 200 230" fill="none" aria-hidden="true">${paw}<path d="M48 230q-4-66 52-66t52 66z" fill="#f2a03d"/><path d="M72 230q0-50 28-50t28 50z" fill="#fff"/>
  <path d="M38 78Q22 26 34 12q26 6 48 38zM162 78q16-52 4-66q-26 6-48 38z" fill="#f2a03d"/><path d="M46 62Q36 34 42 25q16 6 28 26zM154 62q10-28 4-37q-16 6-28 26z" fill="#ffc9bd"/>
  <path d="M100 38c44 0 68 28 68 66c0 36-30 60-68 60s-68-24-68-60c0-38 24-66 68-66z" fill="#f2a03d"/><path d="M100 40c9 0 11 34 17 52c5 14 37 14 37 36c0 24-26 36-54 36s-54-12-54-36c0-22 32-22 37-36c6-18 8-52 17-52z" fill="#fff"/>
  ${brow}${eye}<circle cx="58" cy="122" r="9" fill="#ffc9bd"/><circle cx="142" cy="122" r="9" fill="#ffc9bd"/><path d="M89 112q11-6 22 0q-1 12-11 13q-10-1-11-13z" fill="#3a2a20"/>${mouth}
  <path d="M60 166q40 20 80 0l3 15q-43 20-86 0z" fill="#0f7fd6"/><circle cx="100" cy="189" r="9" fill="#ffc833"/></svg>`;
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
let st = { done: {}, items: {}, sounds: {} };
try { st = { ...st, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const plus = n => { const d = new Date(); d.setDate(d.getDate() + n); return dayKey(d); };
const streak = () => { const set = new Set(Object.values(st.done)); let n = 0; for (let i = set.has(dayKey()) ? 0 : -1; set.has(plus(i)); i--) n++; return n; };
const next = () => DAYS.findIndex((_, i) => !(i in st.done));
const say = v => ({ ...v.x, word: v }); // từ mới được luyện trong câu ví dụ
const ALL = new Map(DAYS.flatMap((d, i) => [...d.life.map(x => ({ ...x, kind: 'Câu đời sống' })), ...d.work.map(x => ({ ...x, kind: 'Câu công sở' })), ...d.voc.map(v => ({ ...say(v), kind: 'Từ mới' }))].map(x => [x.id, { ...x, day: i }])));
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
function playUrl(u, rate = 1) { player.src = u; player.preservesPitch = true; player.defaultPlaybackRate = player.playbackRate = rate; player.play().catch(() => {}); }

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
  tab === 'today' ? today() : book();
  scrollTo(0, 0);
}
function today() {
  const n = next(), finished = Object.values(st.done).includes(dayKey()), d = DAYS[n], rv = due().length, sk = streak();
  const week = Array.from({ length: 7 }, (_, i) => Object.values(st.done).includes(plus(i - 6)));
  app.innerHTML = `<header><div class="stat">${FLAME}<span>${sk ? `${sk} ngày liên tiếp` : 'Bắt đầu chuỗi ngày học'}</span><div class="week" role="img" aria-label="Bảy ngày gần đây: học ${week.filter(Boolean).length} ngày">${week.map(x => `<i class="${x ? 'on' : ''}"></i>`).join('')}</div></div>
    <p>${n < 0 ? 'Bạn đã học hết các bài hiện có' : finished ? 'Xong bài hôm nay. Bài tiếp theo' : `Bài ${n + 1}`}</p><h1>${esc(d ? d.t : 'Ôn lại cho nhớ lâu')}</h1>
    <div class="hero">${dog(finished ? 'reo' : 'vui')}<div class="bub">${d ? `<p>Âm hôm nay: <b lang="en">${d.snd}</b></p><p>${esc(d.tip)}</p>` : '<p>Giỏi lắm! Mỗi ngày ôn vài câu nhé.</p>'}</div></div></header>
    <p class="msg" id="judge"></p>
    ${d ? `<button class="go ${finished ? 'alt' : ''}" data-go="${n}">${finished ? 'Học tiếp bài sau' : 'Bắt đầu nói'}</button>` : ''}
    ${rv ? `<button class="go ${d && !finished ? 'alt' : ''}" data-review>Ôn ${Math.min(rv, 10)} câu đến hạn</button>` : ''}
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
    <p class="note">Giọng nói của bạn được chấm ngay trên máy và không gửi đi đâu. Điểm chỉ để tham khảo: bộ chấm vẫn có lúc nghe nhầm.<br>Bộ chấm: <a href="https://huggingface.co/GersonHMG/lapwing-small">lapwing-small</a> của GersonHMG (CC BY-NC 4.0). Phông chữ: Nunito (OFL). Giọng đọc: <a href="https://huggingface.co/hexgrad/Kokoro-82M">Kokoro</a> (Apache 2.0).</p>`;
}

/* ---- Luyện nói ---- */
let run = null;
function start(day) {
  const d = DAYS[day], f = id => ALL.get(id), ph = [...d.life, ...d.work];
  const old = due().filter(x => x.day !== day).slice(0, 5);
  begin([...old.map(x => ({ x, recall: true, tag: 'Ôn lại' })), ...ph.map(x => ({ x: f(x.id) })), ...d.voc.map(v => ({ x: f(v.x.id) })), ...ph.map(x => ({ x: f(x.id), recall: true }))], day);
}
const begin = (steps, day) => { run = { steps, day, i: 0, sum: [] }; step(); };
const quit = () => { rec?.stop(); player.pause(); run = null; home(); };
const hint = t => { const h = $('#hint'); if (h) h.textContent = t; };
const words = (x, r, ipa = true) => x.w.map(([w, p], i) => `<span class="w ${r ? cls(r.words[i].n) : ''}">${esc(w)}${ipa ? `<small>${esc(p)}</small>` : ''}</span>`).join('');
function step(r, mine) {
  const { steps, i } = run, s = steps[i];
  if (!s) return finish();
  const x = s.x, hide = s.recall && !r && !s.peek;
  nav.hidden = true; app.className = 'play';
  clip(x.id); if (x.word) clip(x.word.id); if (steps[i + 1]) clip(steps[i + 1].x.id);
  const fx = r?.fixes?.slice(0, 3) || [];
  app.innerHTML = `<div class="card"><div class="top"><button data-quit aria-label="Thoát"><svg viewBox="0 0 24 24"><path d="M4 4l16 16M20 4L4 20"/></svg></button><div class="bar" role="img" aria-label="Câu ${i + 1} trên ${steps.length}"><i style="width:${i / steps.length * 100}%"></i></div></div>
  <div class="mid"><p class="kind">${s.recall ? `${s.tag ? s.tag + ': n' : 'N'}ói bằng tiếng Anh, không nhìn` : x.kind}</p>
  ${x.word && !s.recall ? `<div><p class="en" lang="en">${esc(x.word.en)}</p><p class="vi">/${x.word.w.map(w => esc(w[1])).join(' ')}/ ${esc(x.word.vi)}</p></div>` : ''}
  <div class="say">${dog(r?.n >= 80 ? 'reo' : r ? 'dongvien' : 'vui')}<div class="bub ${x.word && !s.recall ? 'ex' : ''}">${hide ? `<p class="en">${esc(x.vi)}</p>` : `<p class="en" lang="en">${words(x, r)}</p><p class="vi">${esc(x.vi)}</p>`}</div></div>
  ${r?.n != null ? `<div class="fb ${cls(r.n)}"><div class="res"><b class="num ${cls(r.n)}">${r.n}</b><p>${r.n >= 80 ? 'Tuyệt vời! Nghe rất rõ.' : r.n >= 55 ? 'Khá tốt! Sửa vài âm là chuẩn.' : 'Cố lên! Nghe mẫu chậm rồi thử lại nhé.'}</p></div>${fx.length ? `<ul class="fix">${fx.map(f => `<li><b lang="en">${esc(f.w.replace(/[^\w'’-]/g, ''))}</b>: âm <b>${show(f.p)}</b> ${f.said ? `nghe giống <b>${SAID[f.said]}</b>` : 'bị thiếu'}. ${TIP[f.p] || ''}</li>`).join('')}</ul>` : ''}</div>` : ''}
  <div class="listen">${hide ? '<button data-peek>Xem câu mẫu</button>' : `${x.word && !s.recall ? `<button data-play="${x.word.id}">Nghe từ</button>` : ''}<button data-play="${x.id}">Nghe mẫu</button><button data-slow="${x.id}">Nghe chậm</button>`}${mine ? '<button data-mine>Nghe lại mình</button>' : ''}</div></div>
  <div class="act"><span></span><button class="rec" data-rec aria-label="Ghi âm">${IC.mic}</button><button class="next" data-next>${mine ? 'Tiếp' : 'Bỏ qua'}</button></div>
  <p class="hint" id="hint" role="status">${r?.off ? 'Chưa khớp với câu này. Bạn thử nói lại cả câu nhé.' : r?.error ? 'Chưa chấm được, nhưng bạn vẫn nghe lại giọng mình được.' : r?.silent ? 'Chưa nghe thấy tiếng bạn. Nói gần micro hơn nhé.' : r ? 'Chạm để nói lại' : 'Chạm rồi nói cả câu, dừng là máy tự chấm'}</p></div>`;
  run.mine = mine;
}
async function toggleRec() {
  const b = $('[data-rec]'), me = run, s = run.steps[run.i], at = run.i;
  if (rec) return rec.stop?.();
  rec = {};
  hint('Đang mở micro…');
  try {
    const r = await record(v => b.style.setProperty('--lv', v));
    if (run !== me || me.i !== at) { rec = null; r.stop(); return; }
    rec = r; b.innerHTML = IC.stop; b.setAttribute('aria-label', 'Dừng ghi âm'); hint('Đang nghe bạn nói…');
    const { blob, pcm } = await r.result; rec = null;
    if (run !== me || me.i !== at) return;
    b.disabled = true; b.style.setProperty('--lv', 0); b.innerHTML = IC.mic; hint(judge.state === 'loading' ? 'Đang chờ tải bộ chấm…' : 'Đang chấm…');
    if (me.mine) URL.revokeObjectURL(me.mine);
    const mine = URL.createObjectURL(blob);
    const g = pcm ? await grade(s.x, pcm) : { silent: true };
    if (run !== me || me.i !== at) return;
    if (g.n != null) log(s, g);
    step(g.words ? g : { ...g, words: s.x.w.map(() => ({ n: NaN })) }, mine);
    if (!g.words) app.querySelectorAll('.w').forEach(w => (w.className = 'w'));
  } catch (e) {
    rec = null; b.disabled = false; b.innerHTML = IC.mic;
    hint(e?.name === 'NotAllowedError' ? 'App chưa được phép dùng micro. Mở lại app và chọn Cho phép, hoặc bật micro cho Safari trong Cài đặt.' : 'Không ghi âm được. Thử lại nhé.');
  }
}
function log(s, g) {
  const o = st.items[s.x.id] || { best: 0, box: 0 }; // hộp ôn: nói tốt thì giãn ngày, chưa tốt thì mai ôn
  if (o.day !== dayKey()) { o.day = dayKey(); o.from = o.box; }
  o.last = g.n; o.best = Math.max(o.best, g.n);
  o.box = g.n >= 75 ? Math.min(GAP.length - 1, o.from + 1) : 0; o.due = plus(GAP[g.n >= 75 ? o.from : 0]);
  st.items[s.x.id] = o;
  g.words.forEach(w => w.s.forEach(([p, n]) => { const c = st.sounds[p] || (st.sounds[p] = [0, 0]); if (c[1] >= 40) { c[0] *= .5; c[1] *= .5; } c[0] += n >= 50; c[1]++; }));
  run.sum[run.i] = g.n; save();
}
function finish() {
  const v = run.sum.filter(x => x != null), avg = v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null, ok = v.length > 0, full = v.length >= 5;
  if (run.day != null && full && !(run.day in st.done)) { st.done[run.day] = dayKey(); save(); }
  app.innerHTML = `<div class="card"><div class="mid end">${dog(ok ? 'reo' : 'dongvien')}<p class="kind">${ok ? 'Xong rồi' : 'Chưa có câu nào được chấm'}</p><h1 style="font-size:30px">${ok ? `Bạn vừa nói ${v.length} câu tiếng Anh thành tiếng.` : 'Lần tới nói thử vài câu nhé.'}</h1>${ok ? `<div class="res"><b class="num ${cls(avg)}">${avg}</b><p>Điểm trung bình${run.day != null && !(run.day in st.done) ? '. Nói ít nhất 5 câu để tính là xong bài.' : ''}</p></div>` : ''}</div><button class="go" style="width:100%;margin:0 0 8px" data-quit>Về trang chính</button></div>`;
}

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.tab) { tab = d.tab; home(); }
  else if (d.play) listen(d.play);
  else if (d.slow) listen(d.slow, .7);
  else if ('mine' in d) playUrl(run.mine);
  else if (d.go) start(+d.go);
  else if ('review' in d) begin(due().slice(0, 10).map(x => ({ x, recall: true, tag: 'Ôn lại' })), null);
  else if ('quit' in d) quit();
  else if ('peek' in d) { run.steps[run.i].peek = true; step(); }
  else if ('rec' in d) toggleRec();
  else if ('next' in d) { rec?.stop?.(); rec = null; player.pause(); run.i++; step(); }
  else if (b.id === 'retry') { startJudge(); paintJudge(); }
});
startJudge(); home();
navigator.storage?.persist?.();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
