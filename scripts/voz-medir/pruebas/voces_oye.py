# Pasa las voces grabadas por el dictado para ver si se entienden.
import sys,os,json,re,unicodedata
sys.path.insert(0,sys.argv[1]); os.environ["AGNTIA_OIDO_KEY"]="x"; import oido
pl=lambda t:re.findall(r"[a-z0-9]+",unicodedata.normalize("NFD",t.lower()).encode("ascii","ignore").decode())
T=pl("He revisado el correo, y hay dos clientes esperando respuesta desde ayer. ¿Quieres que les conteste yo, o prefieres verlo antes?")
def d(a,b):
    p=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        q=[i]
        for j,y in enumerate(b,1): q.append(min(p[j]+1,q[-1]+1,p[j-1]+(x!=y)))
        p=q
    return p[-1]
for v,dur,rms,s in json.load(open("voces.json")):
    a,h=oido.wav(open(f"../muestras/{v}.wav","rb").read()); f=oido.Frase(); f.trozos,f.hz=[a],h; t=f.cierra(); print(f"{v:15}{dur:5} s  vol {rms:5}  sil {s}  fallos {d(T,pl(t))}/21", "" if d(T,pl(t))==0 else t)
