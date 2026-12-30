"""Une índice, contenido y Biblia en src/datos/dias.json. Uso: python3 scripts/compilar.py [--parcial]"""
import re, sys, json, glob, os, collections
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
sys.path.insert(0, 'scripts')
from biblia import cargar
B = cargar('contenido/biblia/spa-rv1909.usfx.xml')
NOMBRES = dict(GEN='Génesis',EXO='Éxodo',LEV='Levítico',NUM='Números',DEU='Deuteronomio',JOS='Josué',JDG='Jueces',RUT='Rut',**{'1SA':'1 Samuel','1KI':'1 Reyes','2KI':'2 Reyes','1CH':'1 Crónicas','1CO':'1 Corintios','2CO':'2 Corintios','1TH':'1 Tesalonicenses','1TI':'1 Timoteo','2TI':'2 Timoteo','1PE':'1 Pedro','2PE':'2 Pedro','1JN':'1 Juan','3JN':'3 Juan'},
 NEH='Nehemías',EST='Ester',JOB='Job',PSA='Salmos',PRO='Proverbios',ECC='Eclesiastés',SNG='Cantares',ISA='Isaías',JER='Jeremías',LAM='Lamentaciones',DAN='Daniel',JOL='Joel',MIC='Miqueas',HAB='Habacuc',ZEP='Sofonías',HAG='Hageo',ZEC='Zacarías',MAL='Malaquías',MAT='Mateo',MRK='Marcos',LUK='Lucas',JHN='Juan',ACT='Hechos',ROM='Romanos',GAL='Gálatas',EPH='Efesios',PHP='Filipenses',COL='Colosenses',TIT='Tito',HEB='Hebreos',JAS='Santiago',REV='Apocalipsis')
CAMPOS = dict(R='reflexion',M='mensaje',E='ensenanza',P='pregunta',X='ejercicio',O='oracion',A='afirmacion',D='reto')
PILARES = ['espiritualidad','mentalidad','belleza','abundancia']
VETADAS = r'\brot[oa]s?\b|\bfundamental|\bcrucial|\bclaves?\b|transformador|potencia[rn]|sumerg|\bpanorama|\btapiz|\bviajes?\b|\badem[aá]s\b|asimismo|en este sentido|cabe destacar|en definitiva|sin duda|—|–|se erige|\bfunciona como|cuentas? con\b|no se trata de|huella imborrable|un antes y un después|\bno s[oó]lo\b|estudios demuestran'
errores = []
def ref(s):
    b, r = s.split(' '); c, v = r.split(':'); v = [int(x) for x in v.split('-')]
    return b, int(c), v[0], v[-1]
def cita(s):
    b, r = s.split(' '); return f'{NOMBRES[b]} {r}'
texto = {}
for f in sorted(glob.glob('contenido/ciclo-*.txt')):
    for bloque in re.split(r'^#', open(f, encoding='utf8').read(), flags=re.M)[1:]:
        ls = [l for l in bloque.strip().split('\n') if l.strip()]
        n = int(ls[0]); d = {}
        assert n not in texto, f'día {n} repetido'
        for l in ls[1:]:
            k, v = l[0], l[2:].strip()
            if l[1] != ':' or k not in CAMPOS: errores.append(f'{n}: línea rara {l[:40]}'); continue
            d[CAMPOS[k]] = v
            m = re.search(VETADAS, v, re.I)
            if m: errores.append(f'{n} {k}: "{m.group(0)}" en …{v[max(0,m.start()-30):m.end()+20]}…')
        for k in CAMPOS.values():
            if not d.get(k): errores.append(f'{n}: falta {k}')
        if len(d.get('reflexion','').split()) < 60: errores.append(f'{n}: reflexión corta ({len(d.get("reflexion","").split())})')
        texto[n] = d
dias, ciclos, semanas = [], [], []
for l in open('contenido/indice.txt', encoding='utf8'):
    l = l.strip()
    if l[0] == '@': ciclos.append(l.split(' ', 1)[1]); continue
    if l[0] == '=':
        w = len(semanas); semanas.append(dict(tema=l.split(' ', 1)[1], pilar=PILARES[w % 4] if w < 52 else 'todos', ciclo=len(ciclos)-1)); continue
    t, v, p = l.split('|'); n = len(dias) + 1
    b, c, k, _ = ref(v); b2, c2, i, j = ref(p)
    dias.append(dict(n=n, titulo=t, semana=len(semanas)-1, pilar=semanas[-1]['pilar'], cita=cita(v), versiculo=B[b][c][k],
        pasajeCita=cita(p), pasaje=[[q, B[b2][c2][q]] for q in range(i, j+1)], **texto.get(n, {})))
if len(dias) != 365: errores.append(f'hay {len(dias)} días')
for campo in ['titulo','cita','pasajeCita','afirmacion','reto','pregunta','ejercicio','oracion','reflexion']:
    for x, q in collections.Counter(d.get(campo) for d in dias if d.get(campo)).items():
        if q > 1: errores.append(f'{campo} repetido: {x[:60]}')
for d in dias:
    if re.search(r'\b[A-ZÁÉÍÓÚÑ]{2,}\b', d['versiculo'] + ' '.join(x for _, x in d['pasaje'])): print('mayúsculas', d['n'], re.findall(r'.{12}\b[A-ZÁÉÍÓÚÑ]{2,}\b', d['versiculo'] + ' '.join(x for _, x in d['pasaje'])))
faltan = [d['n'] for d in dias if d['n'] not in texto]
print(f'{len(texto)} días escritos, faltan {len(faltan)}')
if texto: print('palabras por día:', sum(len(v.split()) for d in texto.values() for v in d.values()) // len(texto))
if faltan and '--parcial' not in sys.argv: errores.append(f'faltan días: {faltan[:5]}…')
print(*errores, sep='\n')
os.makedirs('src/datos', exist_ok=True)
for d in dias:
    for k in ('titulo', 'reflexion', 'mensaje', 'ensenanza', 'pregunta', 'ejercicio', 'oracion', 'afirmacion', 'reto'):
        if k in d: d[k] = re.sub(r'"([^"]*)"', r'“\1”', d[k])
json.dump(dict(ciclos=ciclos, semanas=semanas, dias=dias), open('src/datos/dias.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
sys.exit(1 if errores else 0)
