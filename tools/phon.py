import re
# espeak en-gb-x-rp IPA -> ordered (ipa, accepted ARPAbet readings)
MAP=[
('uːə',['UW AH','UW W AH','AH','UH AH','W AH','UW']),('aɪə',['AY AH','AY ER','AY','AY R']),('aʊə',['AW AH','AW ER','AW','AW R']),
('eɪ',['EY']),('aɪ',['AY']),('ɔɪ',['OY']),('əʊ',['OW','AH UW']),('oʊ',['OW']),('aʊ',['AW']),
('ɪə',['IH AH','IH ER','IY AH','IH R','IY R','IY ER','IH']),('iə',['IY AH','IY','IH AH','IY ER','IH ER','IH R','IY R']),
('eə',['EH','EH AH','EH ER','EH R','EY R']),('ʊə',['UH AH','AO','UH ER','UW AH','UH R','UW ER','AO R']),
('dʒ',['JH']),('tʃ',['CH']),
('iː',['IY']),('ɑː',['AA','AA R','AO']),('ɔː',['AO','AO R','OW','AA']),('uː',['UW','UH']),('ɜː',['ER','AH']),
('ɪ',['IH','AH','IY']),('i',['IY','IH']),('ɛ',['EH']),('e',['EH']),('æ',['AE']),('a',['AE']),('ʌ',['AH','AA']),
('ɒ',['AA','AO','AH']),('ʊ',['UH','UW']),('u',['UW','UH']),('ə',['AH','ER','IH','UH','UW','EH','AA','AO','R','']),('ɐ',['AH','ER','AY','R','AE','EH','IH','']),
('p',['P']),('b',['B']),('t',['T','D']),('d',['D']),('k',['K']),('ɡ',['G']),('f',['F']),('v',['V']),
('θ',['TH']),('ð',['DH']),('s',['S']),('z',['Z']),('ʃ',['SH']),('ʒ',['ZH','JH']),('h',['HH']),('m',['M']),('n',['N']),
('ŋ',['NG','N']),('l',['L']),('ɹ',['R']),('r',['R']),('w',['W']),('j',['Y','']),('x',['K']),
]
MAP.sort(key=lambda x:-len(x[0]))
NOR={'ɑː','ɔː','ɜː','ə','ɪə','eə','ʊə','iə','aɪə','aʊə'}
SHOW={'ɛ':'e','a':'æ','ɐ':'ə','ɹ':'r','oʊ':'əʊ'}
def norm(p):
    p=p.replace('ɚ','ə').replace('n̩','ən').replace('l̩','əl').replace('ɫ','l').replace('ɾ','t').replace('ʔ','t').replace('ɛə','eə').replace('ɜ','ɜː').replace('ːː','ː').replace('ɔ','ɔː').replace('ɔːɪ','ɔɪ').replace('ːː','ː')
    return re.sub('[\u0329\u200d\u0361]','',p)
VOW='aeiouæɑɒɔəɜɪʊʌ'
ONS={'pr','br','tr','dr','kr','ɡr','fr','θr','ʃr','pl','bl','kl','ɡl','fl','sl','sp','st','sk','sm','sn','sw','tw','kw','dw','tʃ','dʒ','spr','str','skr','spl','skw'}
def tidy(s):
    # espeak marks stress before the vowel; dictionaries mark it before the syllable, and not on one-syllable words
    if len(re.findall('aɪə|aʊə|eɪ|aɪ|ɔɪ|əʊ|aʊ|ɪə|eə|ʊə|['+VOW+']ː?',re.sub('[ˈˌ]','',s)))<2: return re.sub('[ˈˌ]','',s)
    def mv(m):
        c=m[1]
        for n in range(len(c),0,-1):
            o=c[-n:]; base=o[:-1] if o[-1]=='j' and len(o)>1 else o
            if n==1 or base in ONS or len(base)==1 or (n==len(c) and m.start()==0): return c[:-n]+m[2]+o
        return m[0]
    return re.sub('([^'+VOW+'ːˈˌ]+)([ˈˌ])',mv,s)
def slots(word):
    p=norm(word)
    if p[-1]=='ɹ':p=p[:-1]
    out=[];i=0;show='';
    while i<len(p):
        if p[i] in 'ˈˌ': show+=p[i];i+=1;continue
        for s,a in MAP:
            if p.startswith(s,i):
                out.append([s,a]);show+=SHOW.get(s,s);i+=len(s);break
        else: raise ValueError(f'{word!r}: {p[i]!r}')
    return tidy(show),out
KOK=[('eɪ','A'),('aɪ','I'),('ɔɪ','Y'),('əʊ','Q'),('aʊ','W'),('dʒ','ʤ'),('tʃ','ʧ'),('eə','ɛː'),('iə','ɪə'),('ɐ','ə'),('e','ɛ')]
def kok(p):
    p=re.sub('[\u0329\u200d\u0361]','',p)
    for a,b in KOK:p=p.replace(a,b)
    return p
WEAK={'one':['wˌɒn','wˈɒn','wɒn'],'the':['ðə','ðɪ'],'a':['ɐ','ə'],'been':['bˌiːn','biːn'],'be':['biː','bˌiː','bɪ'],'to':['tə','tʊ'],'it':['ɪt'],'have':['hæv','həv'],'not':['nˌɒt'],'an':['ɐn','ən'],'i':['aɪ'],'you':['juː','jʊ'],'was':['wɒz','wˌɒz'],'is':['ɪz'],'that':['ðæt','ðˌæt'],'for':['fɔː','fə'],'my':['maɪ'],'me':['miː','mˌiː'],'of':['ɒv','əv']}
def words(ph,text):
    t=re.sub(r'[^\w\sˈˌː\u0329]','',ph).split()
    w=[x for x in text.replace('—',' ').split() if re.search(r'\w',x)]
    i=0
    while len(t)<len(w) and i<len(t):
        nx=re.sub(r'\W','',w[i+1]).lower() if i+1<len(w) else ''
        for f in WEAK.get(nx,[]):
            if t[i].endswith(f) and len(t[i])>len(f) and not (i+1<len(t) and t[i+1].strip('ˈˌ')in WEAK[nx]):
                t[i:i+1]=[t[i][:-len(f)],f];break
        i+=1
    if len(t)!=len(w): raise ValueError((text,t))
    return list(zip(w,t))
