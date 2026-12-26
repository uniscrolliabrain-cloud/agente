"""Cifras, horas, fechas y euros en palabras: el modelo de voz solo lee bien texto corrido."""
import re
from num2words import num2words

MESES = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split()
UNIDADES = {"km": "kilómetros", "m2": "metros cuadrados", "m²": "metros cuadrados", "kg": "kilos", "cm": "centímetros", "gb": "gigas", "mb": "megas", "h": "horas", "min": "minutos"}


def letras(n: int) -> str:
    return num2words(n, lang="es") if n < 10**15 else " ".join(letras(int(c)) for c in str(n))


def corto(texto: str) -> str:
    """Delante de un nombre: «veintiún euros», «un euro»."""
    return re.sub(r"veintiuno$", "veintiún", re.sub(r"\buno$", "un", texto))


def numero(s: str) -> str:
    s = re.sub(r"\.(?=\d{3}(?!\d))", "", s)
    entero, _, resto = s.replace(".", ",").partition(",")
    if len(entero) > 1 and entero[0] == "0" and not resto:
        return " ".join(letras(int(c)) for c in entero)
    ceros = len(resto) - len(resto.lstrip("0"))
    fin = " ".join(["cero"] * ceros + ([letras(int(resto))] if resto.strip("0") else []))
    return letras(int(entero or 0)) + (f" coma {fin}" if fin else "")


def dinero(m: re.Match) -> str:
    moneda = "dólar" if m[0].find("$") >= 0 else "euro"
    s = re.sub(r"\.(?=\d{3}(?!\d))", "", m["n"]).replace(".", ",")
    entero, _, cent = s.partition(",")
    n, c = int(entero), int((cent + "00")[:2]) if cent else 0
    plural = {"euro": "euros", "dólar": "dólares"}[moneda]
    de = "de " if n >= 10**6 and n % 10**6 == 0 else ""
    dicho = f"{corto(letras(n))} {de}{moneda if n == 1 else plural}"
    return dicho + (f" con {corto(letras(c))} {'céntimo' if c == 1 else 'céntimos'}" if c else "")


def hora(m: re.Match) -> str:
    h, mi = int(m[1]), int(m[2])
    if h > 23 or mi > 59:
        return m[0]
    dicha = "una" if h == 1 else re.sub(r"uno$", "una", letras(h))
    return dicha + ("" if mi == 0 else " y media" if mi == 30 and h < 13 else " y cuarto" if mi == 15 and h < 13 else f" y {letras(mi)}")


def fecha(m: re.Match) -> str:
    d, me, a = int(m[1]), int(m[2]), m[3]
    if not (1 <= d <= 31 and 1 <= me <= 12):
        return m[0]
    return f"{'uno' if d == 1 else letras(d)} de {MESES[me - 1]}" + (f" de {letras(int(a) if len(a) == 4 else 2000 + int(a))}" if a else "")


def telefono(m: re.Match) -> str:
    c = re.sub(r"\D", "", m[0])
    return ", ".join(" ".join(letras(int(x)) for x in c[i:i + 3]) for i in range(0, len(c), 3))


def decir(t: str) -> str:
    n = r"\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:[.,]\d+)?"
    t = re.sub(r"\blaia\b", "Laya", t, flags=re.I)
    t = re.sub(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+", lambda m: m[0].replace("@", " arroba ").replace(".", " punto ").replace("-", " guion ").replace("_", " guion bajo "), t)
    t = re.sub(r"\b(?:www\.)?([a-z0-9-]+)\.(com|es|net|org|io)\b", r"\1 punto \2", t, flags=re.I)
    t = re.sub(r"(?<![\d.,])(\d{4})-(\d{2})-(\d{2})(?!\d)", r"\3/\2/\1", t)
    t = re.sub(r"(?<![\d/])(\d{1,2})/(\d{1,2})/(\d{4}|\d{2})(?![\d/])", fecha, t)
    t = re.sub(r"\+34\s?(?=[6-9]\d)", "", t)
    t = re.sub(r"(?<![\d.,])[6-9]\d{2}[ .-]?\d{3}[ .-]?\d{3}(?![\d]|[.,]\d|\s?[€%])|(?<![\d.,])[6-9]\d{2}(?:[ .-]\d{2}){3}(?!\d)", telefono, t)
    t = re.sub(r"(?<![\d:])(\d{1,2}):(\d{2})(?::\d{2})?(?!\d)(?:\s?h(?:oras)?\b)?", hora, t)
    t = re.sub(rf"(?:[€$]\s?(?P<n>{n}))", dinero, t)
    t = re.sub(rf"(?P<n>{n})\s?(?:€|\$|euros?\b|EUR\b|dólares\b)", dinero, t)
    t = re.sub(rf"({n})\s?%", lambda m: numero(m[1]) + " por ciento", t)
    t = re.sub(r"\b(\d{1,3})\.?ª", lambda m: num2words(int(m[1]), lang="es", to="ordinal")[:-1] + "a", t)
    t = re.sub(r"\b(\d{1,3})\.?º", lambda m: num2words(int(m[1]), lang="es", to="ordinal"), t)
    t = re.sub(rf"({n})\s?(km|m2|m²|kg|cm|gb|mb|min|h)\b", lambda m: f"{corto(numero(m[1]))} {UNIDADES[m[2].lower()]}", t, flags=re.I)
    t = re.sub(r"\bn(?:º|\.º|úm\.)\s?(?=\d)", "número ", t, flags=re.I)
    # «B2B»: la cifra pegada a una letra se separa.
    t = re.sub(r"(?<=[^\W\d_])(?=\d)|(?<=\d)(?=[^\W\d_])", " ", t)
    t = re.sub(n, lambda m: numero(m[0]), t)
    # Signos sueltos que el modelo no sabe leer.
    t = t.replace("&", " y ").replace("+", " más ").replace("=", " igual a ").replace("€", " euros").replace("/", " ").replace("—", ", ").replace("–", ", ")
    return re.sub(r"\s+", " ", re.sub(r"[<>\[\]{}|\\^~*_#`\"]", " ", t)).strip()
