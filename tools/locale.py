# Merges "key|ru|en|de" lines from the given files into src/locale/*.json.
import json,sys,os
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../src/locale/')
L={l:json.load(open(D+l+'.json')) for l in('ru','en','de')}
for f in sys.argv[1:]:
    for line in open(f):
        if '|' not in line: continue
        k,*v=line.rstrip('\n').split('|')
        assert len(v)==3,line
        for l,x in zip(L,v): L[l][k]=x
for l in L: json.dump(L[l],open(D+l+'.json','w'),ensure_ascii=False,indent=0,sort_keys=True)
print(len(L['ru']))
