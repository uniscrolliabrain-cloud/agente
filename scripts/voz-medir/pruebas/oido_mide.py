# Mide cuánto tarda el dictado propio en entender una frase.
import os,sys,time
sys.path.insert(0,sys.argv[1]); os.environ["AGNTIA_OIDO_KEY"]="x"
import numpy as np, oido
a,hz=oido.wav(open(sys.argv[1]+"/modelos/parakeet-v3/test_wavs/es.wav","rb").read())
print("audio",round(len(a)/hz,1),"s",hz,"Hz")
def una(x):
    f=oido.Frase(); f.trozos,f.hz=[x],hz; t=time.monotonic(); r=f.cierra(); return r,(time.monotonic()-t)*1000
una(a[:hz]); print("COMPLETA:",una(a)[0])
print("-- coste por duracion (3 hilos)")
largo=np.concatenate([a]*6)
for s in (1,2,4,6,8,10,13): print(s,"s ->",round(una(largo[:s*hz])[1]),"ms")
print("-- que devuelve si se corta a medias")
n=p=0
for i in range(8,int(len(a)/hz*10),4):
    r,_=una(a[:i*hz//10]); n+=1; p+=r.endswith((".","?","!")); print(i/10,repr(r[-60:]))
print("acaban en punto:",p,"de",n)
print("-- directo: trozos de 64 ms, frase + 700 ms de silencio, a ritmo real")
