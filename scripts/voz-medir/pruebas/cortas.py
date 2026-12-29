# Mide los silencios de cada voz en frases cortas.
import re,statistics as st
src=open("../pruebas/voces.py").read().split("def uno")[0]; exec(src.replace("8931","8932"))
F=("Vale, lo miro.","Tienes dos correos.","El primero es de Norte.","¿Te lo leo?","Claro, dime.","La reunión es a las diez.")
for v in ("lola","paul","george","vera"):
    s=[sil(habla(v,t)) for t in F]; print(v,"inicio",[int(a) for a,_ in s],"final",[int(b) for _,b in s],"-> hueco medio entre frases",int(st.mean(a for a,_ in s)+st.mean(b for _,b in s)),"ms")
