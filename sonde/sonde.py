"""Télécharge chaque adresse de sonde/urls.txt dans sortie/sonde/ (texte brut) + un journal."""
import os, time, urllib.request, json, shutil
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'sortie', 'sonde')
shutil.rmtree(OUT, ignore_errors=True)
os.makedirs(OUT)
UA = 'Mozilla/5.0 (compatible; TouchdownCanadaBot/1.0; +https://touchdowncanada.com)'
log = []
for i, line in enumerate(l.strip() for l in open(os.path.join(HERE, 'urls.txt'), encoding='utf-8')):
    if not line or line.startswith('#'):
        continue
    name, url = line.split(' ', 1) if ' ' in line else (f'p{i}', line)
    t = time.time()
    try:
        req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept-Language': 'fr-CA,fr;q=0.9,en;q=0.8'})
        with urllib.request.urlopen(req, timeout=60) as r:
            body = r.read()
            st, ct, final = r.status, r.headers.get('Content-Type', ''), r.geturl()
        open(os.path.join(OUT, name), 'wb').write(body)
        log.append({'name': name, 'url': url, 'final': final, 'status': st, 'type': ct, 'bytes': len(body), 's': round(time.time() - t, 1)})
    except Exception as e:
        log.append({'name': name, 'url': url, 'error': repr(e)[:300]})
    time.sleep(1.5)
json.dump(log, open(os.path.join(OUT, '_journal.json'), 'w'), indent=1, ensure_ascii=False)
print(json.dumps(log, indent=1, ensure_ascii=False))
