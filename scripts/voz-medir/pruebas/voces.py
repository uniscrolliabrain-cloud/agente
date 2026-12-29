# Graba la misma frase con cada voz y mide su volumen y sus silencios.
import json,urllib.request,wave,concurrent.futures as cf,numpy as np,re,unicodedata,os
T="He revisado el correo, y hay dos clientes esperando respuesta desde ayer. ¿Quieres que les conteste yo, o prefieres verlo antes?"
os.makedirs("../muestras",exist_ok=True)
def habla(v,t):
    r=urllib.request.Request("http://127.0.0.1:8931/habla",json.dumps(dict(voz=v,texto=t,hz=24000)).encode(),{"Content-Type":"application/json","Authorization":"Bearer x"})
    return np.frombuffer(urllib.request.urlopen(r).read(),"<i2")
def sil(x):
    n=480; e=np.array([np.sqrt((x[i:i+n].astype(float)**2).mean()) for i in range(0,len(x)-n,n)]); k=np.where(e>max(e)*.04)[0]; return k[0]*20,(len(e)-1-k[-1])*20
def uno(v):
    x=habla(v,T); 
    with wave.open(f"../muestras/{v}.wav","wb") as w: w.setparams((1,2,24000,0,"NONE","")); w.writeframes(x.tobytes())
    return v,len(x)/24000,np.sqrt((x.astype(float)**2).mean()),sil(x)
vs=[f[:-12] for f in sorted(os.listdir("modelos/pocket/languages/spanish/embeddings"))]
with cf.ThreadPoolExecutor(2) as p: res=list(p.map(uno,vs))
json.dump([(v,round(d,1),int(r),[int(a) for a in s]) for v,d,r,s in res],open("../pruebas/voces.json","w"))
print("silencio al principio/final de frases sueltas (lola):",[tuple(map(int,sil(habla("lola",t)))) for t in ("Vale, lo miro.","Tienes dos correos.","El primero es de Norte.","¿Te lo leo?","Sí, claro.")])
