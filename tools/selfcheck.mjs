import fs from 'fs';import {execFileSync} from 'child_process';
import * as ort from 'onnxruntime-web';import {align,toScore} from './app/score.js';import{DAYS,ALTS}from'./app/data.js';
ort.env.wasm.numThreads=1;const [,,P,N]=process.argv;
const s=await ort.InferenceSession.create(fs.readFileSync('/tmp/model/model.int8.onnx'));
const all=DAYS.flatMap(d=>[...d.life,...d.work,...d.voc,...d.talk.lines,...d.chunks.flatMap(c=>c.ex)]).filter((_,i)=>i%N==P);let n=0,bad=0,low=0;
for(const it of all){const b=execFileSync('ffmpeg',['-v','error','-i',`app/a/${it.id}.mp3`,'-ar','16000','-ac','1','-f','f32le','-']);
 const x=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));
 const o=(await s.run({samples:new ort.Tensor('float32',x,[1,x.length])},['log_probs'])).log_probs;
 const r=align(o.data,o.dims[1],it.w.flatMap(w=>w[2].map(p=>({alts:ALTS[p]}))));let i=0,m='';
 for(const w of it.w)for(const p of w[2]){const q=r.res[i++],c=toScore(q.margin);n++;if(c<50){bad++;m+=` ${w[0]}/${w[1]}:${p}->${q.said||'-'}(${c})`}}
 if(m||r.perFrame<-.2)console.log(it.id,r.perFrame.toFixed(2),m)}
console.log('phones',n,'low',bad);
