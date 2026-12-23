import * as ort from './vendor/ort.wasm.min.mjs';
import { align } from './score.js';
const MODEL = new URL('./model/lapwing-small.onnx', import.meta.url).href, SIZE = 37736054;
ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = new URL('./vendor/', import.meta.url).href;
let session;

async function modelBytes() {
  const cache = await caches.open('model-1').catch(() => null);
  const hit = await cache?.match(MODEL);
  if (hit) { const b = await hit.arrayBuffer(); if (b.byteLength === SIZE) return b; }
  const res = await fetch(MODEL);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const buf = new Uint8Array(SIZE), rd = res.body.getReader();
  let n = 0;
  for (;;) {
    const { done, value } = await rd.read();
    if (done) break;
    buf.set(value, n); n += value.length;
    postMessage({ type: 'progress', p: n / SIZE });
  }
  if (n !== SIZE) throw new Error('Tải chưa đủ');
  await cache?.put(MODEL, new Response(buf)).catch(() => {});
  return buf.buffer;
}

const ready = (async () => {
  session = await ort.InferenceSession.create(new Uint8Array(await modelBytes()), { executionProviders: ['wasm'] });
  postMessage({ type: 'ready' });
})();
ready.catch(e => postMessage({ type: 'fail', msg: String(e.message || e) }));

onmessage = async ({ data: { id, pcm, slots } }) => {
  try {
    await ready;
    const out = await session.run({ samples: new ort.Tensor('float32', pcm, [1, pcm.length]) }, ['log_probs']);
    const { res, perFrame } = align(out.log_probs.data, out.log_probs.dims[1], slots);
    postMessage({ type: 'result', id, res, perFrame });
  } catch (e) { postMessage({ type: 'result', id, error: String(e.message || e) }); }
};
