"""Extrae texto de la Reina-Valera 1909 (dominio público) y actualiza su ortografía."""
import re
REEMPLAZOS = [(r'\bá\b','a'),(r'\bÁ\b','A'),(r'\bé\b','e'),(r'\bÉ\b(?= [a-z])','E'),(r'\bó\b','o'),(r'\bÓ\b','O'),(r'\bú\b','u'),(r'\bÚ\b','U'),
 (r'\b([Ff])ué\b',r'\1ue'),(r'\b([Ff])uí\b',r'\1ui'),(r'\b([Dd])ió\b',r'\1io'),(r'\b([Dd])í\b',r'\1i'),(r'\b([Vv])ió\b',r'\1io'),(r'\b([Vv])í\b',r'\1i'),
 (r'\b([Hh])uír\b',r'\1uir'),(r'\b([Oo])id\b',r'\1íd'),
 (r'\bhá\b','ha'),(r'\b([Hh])uídas\b',r'\1uidas'),(r'\b([Oo])ir\b',r'\1ír'),(r'\b([Rr])eir\b',r'\1eír'),(r'\braices\b','raíces'),(r'\boiste\b','oíste'),
 (r'\brestituída\b','restituida'),(r'\bmanténme\b','mantenme'),(r'\ben al autor\b','en el autor'),(r'echándo les','echándoles'),(r'\s*\(Selah\.?\)',''),(r'\bSelah\.?',''),(r'\s+\)',')')]
MAY = r'[A-ZÁÉÍÓÚÑ]'
def limpiar(x, salmo):
    x = re.sub(r'\(\)|\s+(?=[,.;:?!])', '', x.strip())
    x = re.sub(r'([¿¡(])\s+', r'\1', x)
    if salmo:
        m = re.search(rf'[¿¡]*{MAY}{{2,}}\b', x)
        if m and m.start() and x[:m.start()].rstrip().endswith('.'): x = x[m.start():]
        x = re.sub(r'^(Aleph|Beth|Gimel|Daleth|He|Vav|Zain|Heth|Teth|Jod|Caph|Lamed|Mem|Nun|Samech|Ain|Pe|Tzaddi|Tsade|Coph|Resh|Schin|Shin|Thau|Tau)\.\s+', '', x, flags=re.I)
    def baja(q):
        w = q.group(2); return q.group(1) + (w.lower() if q.group(1).strip() == 'Y' else w.capitalize())
    x = re.sub(rf'^((?:Y )?[¿¡]*)({MAY}{{2,}})\b', baja, x)
    for a, b in REEMPLAZOS: x = re.sub(a, b, x)
    x = re.sub(r'\s*\(\)', '', x).replace('JESUS', 'Jesús').replace('JAH', 'Jah')
    x = re.sub(r'^.*\. A TI\b', 'A ti', x)
    return re.sub(r'\s+', ' ', x).strip()
def cargar(ruta):
    t = open(ruta, encoding='utf8').read()
    libros = {}
    for m in re.finditer(r'<book id="(\w+)".*?</book>', t, re.S):
        caps = {}
        partes = re.split(r'<c id="(\d+)"[^>]*/?>', m.group(0))
        for i in range(1, len(partes), 2):
            cuerpo = re.sub(r'<(f|x|s|d)\b[^>]*>.*?</\1>', '', partes[i+1], flags=re.S)
            vs = {}
            for v in re.finditer(r'<v id="(\d+)"[^>]*/>(.*?)(?=<ve ?/>|<v id=|$)', cuerpo, re.S):
                x = re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', v.group(2))).strip()
                vs[int(v.group(1))] = limpiar(x, m.group(1) == 'PSA')
            caps[int(partes[i])] = vs
        libros[m.group(1)] = caps
    return libros
