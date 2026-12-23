import sys,os,json,subprocess,numpy as np,onnxruntime as ort
import importlib.util
sp=importlib.util.spec_from_file_location('rd','readings.py');m=importlib.util.module_from_spec(sp);sp.loader.exec_module(m);R=m.R
from phon import kok
part,n=int(sys.argv[1]),int(sys.argv[2])
if part==9:
    out=[dict(k=k,t=t,n=no,s=[dict(id=f'r{i}s{j}',en=e,vi=v) for j,(e,v) in enumerate(S)],w=[list(x) for x in W],q=[dict(q=q,o=o,a=a,why=y) for q,o,a,y in Q]) for i,(k,t,no,S,W,Q) in enumerate(R)]
    for r in out:
        for s in r['s']:assert os.path.exists(f"app/a/{s['id']}.mp3"),s
    open('app/read.js','w').write('export const READS='+json.dumps(out,ensure_ascii=False)+';\n');print(len(out));sys.exit()
_o=ort.InferenceSession
def S(*a,**k):
    o=ort.SessionOptions();o.intra_op_num_threads=2;return _o(a[0],o,providers=['CPUExecutionProvider'])
ort.InferenceSession=S
import tts;k=tts.load()
V={0:'bf_emma',1:'bf_isabella',2:'bm_george'}
jobs=[(f'r{i}s{j}',e,V[i%3]) for i,r in enumerate(R) for j,(e,_) in enumerate(r[3])]
for q,(id,e,vo) in enumerate(jobs):
    if q%n!=part or os.path.exists(f'app/a/{id}.mp3'):continue
    p=kok(k.tokenizer.phonemize(e,'en-gb-x-rp'))
    for vv in(vo,'bf_emma','bm_george'):
        ok=False
        for sp_ in(.92,.9,.96,.88,1.0):
            a,sr=k.create(p,voice=k.voices[vv] if 0 else vv,is_phonemes=True,speed=sp_,trim=False)
            if len(a) and np.isfinite(a).all():ok=True;break
        if ok:break
    else:print('NAN',id);continue
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-b:a','48k',f'app/a/{id}.mp3'],input=a.astype('<f4').tobytes(),check=True)
