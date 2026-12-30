import sys,collections
sys.path.insert(0,'app/scripts'); from biblia import cargar
B=cargar(sys.argv[1]); n=0;vs=[];ps=[];P=lambda r:(r.split()[0],int(r.split()[1].split(':')[0]),r.split(':')[1])
for l in open('app/contenido/indice.txt',encoding='utf8'):
    l=l.strip()
    if l[0]=='@': print(l);continue
    if l[0]=='=': assert n%7==0,(l,n); print(l);continue
    t,v,p=l.split('|');n+=1;vs.append(v);ps.append(p)
    b,c,k=P(v); b2,c2,r=P(p); r=list(map(int,r.split('-')))
    try: tx=B[b][c][int(k)]; [B[b2][c2][i] for i in range(r[0],r[-1]+1)]
    except KeyError as e: print('!!! FALTA',l,e);continue
    dentro=b==b2 and c==c2 and r[0]<=int(k)<=r[-1]
    print(n,v,'' if dentro else f'[+{p}]',tx)
print(n,[x for x,c in collections.Counter(vs).items() if c>1],[x for x,c in collections.Counter(ps).items() if c>1])
