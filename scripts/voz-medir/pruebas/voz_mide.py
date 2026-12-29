# Mide lo que tarda la voz propia en empezar a hablar.
import json,time,threading,urllib.request,sys
F=["Vale, lo miro.","Claro, la factura de Norte vence el jueves y todavía está pendiente.","He revisado el correo, y hay dos clientes esperando respuesta desde ayer. ¿Quieres que les conteste yo, o prefieres verlo antes?"]
def di(t,voz="lola"):
    r=urllib.request.Request("http://127.0.0.1:8931/habla",json.dumps(dict(voz=voz,texto=t,hz=24000)).encode(),{"Content-Type":"application/json","Authorization":"Bearer x"})
    a=time.monotonic(); p=urllib.request.urlopen(r); n=0; prim=None; reloj=None; hueco=0; cortes=0
    while True:
        b=p.read1(65536)
        if not b: break
        h=time.monotonic()-a
        if prim is None: prim=h; reloj=h+0.2
        if h>reloj: cortes+=1; hueco+=h-reloj+.2; reloj=h+.2
        n+=len(b); reloj+=len(b)/48000
    tot=time.monotonic()-a; d=n/48000
    return f"primer sonido {prim*1000:.0f} ms | dura {d:.1f} s | {tot/d:.2f} s por s de voz | cortes {cortes} ({hueco*1000:.0f} ms)"
di("Hola.")
print("UNA A LA VEZ"); [print(" ",len(t),"letras:",di(t)) for t in F for _ in (1,2)]
print("DOS A LA VEZ (como hace la llamada)")
for a,b in ((1,2),(2,2)):
    o=[None,None]; h=[threading.Thread(target=lambda i=i,k=k:o.__setitem__(i,di(F[k]))) for i,k in enumerate((a,b))]
    [x.start() for x in h]; [x.join() for x in h]; print("  ",*o,sep="\n   ")
