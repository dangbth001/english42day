import sys,os,json,subprocess,numpy as np
from content import D
from phon import *
import tts
part,n=int(sys.argv[1]),int(sys.argv[2]);os.makedirs('app/a',exist_ok=True)
import onnxruntime as ort
_o=ort.InferenceSession
def S(*a,**k):
    o=ort.SessionOptions();o.intra_op_num_threads=2;return _o(a[0],o,providers=['CPUExecutionProvider'])
ort.InferenceSession=S
k=tts.load();items=[]
for d,(th,snd,tip,life,work,voc) in enumerate(D):
    for i,(e,v) in enumerate(life):items.append((f'{d}l{i}',e,v,'bf_emma'))
    for i,(e,v) in enumerate(work):items.append((f'{d}w{i}',e,v,'bm_george'))
    for i,(w,v,e,ev) in enumerate(voc):items.append((f'{d}v{i}',w,v,'bf_emma'));items.append((f'{d}x{i}',e,ev,'bf_emma'))
from talk import T,ANS
for d,((ti,L),q,C,fr) in enumerate(T):
    for i,(e,v) in enumerate(L):items.append((f'{d}d{i}',e,v,'bf_emma' if i%2 else 'bm_george'))
    for i,(_,_,X) in enumerate(C):
        for j,(e,v) in enumerate(X):items.append((f'{d}c{i}{j}',e,v,'bf_emma'))
out={};bad=0
for j,(id,e,v,vo) in enumerate(items):
    if j%n!=part:continue
    p=k.tokenizer.phonemize(e,'en-gb-x-rp')
    try:w=[[a,*slots(b)] for a,b in words(p,e)]
    except ValueError as x:bad+=1;print('ERR',id,x);continue
    if not os.path.exists(f'app/a/{id}.mp3'):
     for sp,vo in[(x,y) for y in(vo,'bf_isabella') for x in(.92,.9,.96,.88,1.0)]:
         a,sr=k.create(kok(p),voice=vo,is_phonemes=True,speed=sp,trim=False)
         if len(a) and np.isfinite(a).all():break
     else:print('NAN',id,e);continue
     subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-b:a','56k',f'app/a/{id}.mp3'],input=a.astype('<f4').tobytes(),check=True)
    out[id]=dict(en=e,vi=v,w=[[x,ip,[s[0] for s in sl]] for x,ip,sl in w])
json.dump(out,open(f'/tmp/kok/part{part}.json','w'),ensure_ascii=False)

if n==1 and not bad:
    from phon import MAP,SHOW
    days=[]
    for d,(th,snd,tip,life,work,voc) in enumerate(D):
        g=lambda t,m:[dict(id=f'{d}{t}{i}',**out[f'{d}{t}{i}']) for i in range(m)]
        ws=g('v',5)
        for i,w in enumerate(ws):w['x']=dict(id=f'{d}x{i}',**out[f'{d}x{i}'])
        days.append(dict(t=th,snd=snd,tip=tip,life=g('l',3),work=g('w',3),voc=ws))
        (ti,L),(q,opts),C,(ft,fp)=T[d]
        days[-1].update(talk=dict(t=ti,q=q,opts=opts,ans=ANS[d],lines=g('d',8)),chunks=[dict(p=p,vi=v,ex=[dict(id=f'{d}c{i}{j}',**out[f'{d}c{i}{j}']) for j in range(2)]) for i,(p,v,_) in enumerate(C)],free=dict(t=ft,p=fp.split(' / ')))
    alts={a:[x.split() for x in b] for a,b in MAP}
    open('app/data.js','w').write('export const DAYS='+json.dumps(days,ensure_ascii=False)+';\nexport const ALTS='+json.dumps(alts,ensure_ascii=False)+';\nexport const SHOW='+json.dumps(SHOW,ensure_ascii=False)+';\n')
