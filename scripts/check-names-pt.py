# Confere se cada forma portuguesa de names-pt.ts aparece no texto da Bíblia Livre ou da BPM (Almeida).
import json,re,sys
txt=[]
for ver in ['blivre','bpm']:
    d=json.load(open(f'public/data/text/{ver}/_all.json'))
    def walk(x):
        if isinstance(x,str): txt.append(x)
        elif isinstance(x,list):
            for y in x: walk(y)
        elif isinstance(x,dict):
            for y in x.values(): walk(y)
    walk(d)
T=' '.join(txt)
src=open('src/data/names-pt.ts').read()
src=src[src.index('const NAMES'):src.index('};',src.index('const NAMES'))]
pairs=re.findall(r'(?:"([^"]+)"|([A-Za-z_]+)):\s*"([^"]+)"',src)
miss=[]
for a,b,pt in pairs:
    en=a or b
    probe=re.sub(r'\s*\(.*\)','',pt)
    if not re.search(r'(?i)(?<![\wÀ-ÿ])'+re.escape(probe)+r'(?![\wÀ-ÿ])',T): miss.append((en,pt))
print(len(pairs),'pares;',len(miss),'não encontrados:',miss)
