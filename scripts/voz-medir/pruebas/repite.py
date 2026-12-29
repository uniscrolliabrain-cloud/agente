# Comprueba el dictado propio con el mismo audio repetido.
import os,sys
sys.path.insert(0,sys.argv[1]); os.environ["AGNTIA_OIDO_KEY"]="x"
import numpy as np, oido
a,hz=oido.wav(open(sys.argv[2],"rb").read()); r=np.random.default_rng(1)
def una(x):
    f=oido.Frase(); f.trozos,f.hz=[x.astype("float32")],hz; return f.cierra()
z=lambda s:(r.random(int(s*hz))-.5).astype("float32")*0.002
bien="no preguntes qué puede hacer tu país por ti pregunta qué puedes hacer tú por tu país"
pl=lambda t:" ".join("".join(c for c in t.lower() if c.isalnum() or c==" ").split())
ok=0
for g in (1,.5,.25,.1):
    for s in (0.3,0.45,0.7):
        t=una(np.concatenate([z(.3),a*g,z(s)])); ok+=pl(t)==bien; print("volumen",g,"silencio",s,"->",t)
print("bien",ok,"de 12")
for w in (0.8,1.0,1.3): print("trozo suelto",w,"s:",una(a[int(2.9*hz):int((2.9+w)*hz)]))
