"""Liddell-Scott-Jones (Perseus Digital Library, CC BY-SA 4.0) ligado aos lemas gregos do app (por Strong).

Fonte: https://github.com/PerseusDL/lexica (CTS_XML_TEI/perseus/pdllex/grc/lsj), clonado em .cache/raw/lexica.
Saída: public/data/lsj/{balde}.json -> {"G0026": [{"h": "ἀγάπη", "t": "<texto do verbete em HTML simples>"}]}
Uso: python3 scripts/build-lsj.py
"""
import glob
import html
import json
import os
import re
import unicodedata
import xml.etree.ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, ".cache/raw/lexica/CTS_XML_TEI/perseus/pdllex/grc/lsj")
LEX = os.path.join(ROOT, "public/data/lex")
OUT = os.path.join(ROOT, "public/data/lsj")
MAXLEN = 30000

# ---------------------------------------------------------------- Beta Code -> Unicode
LET = dict(zip("abgdezhqiklmncoprstufxyw", "αβγδεζηθικλμνξοπρστυφχψω"))
DIA = {")": "̓", "(": "̔", "/": "́", "\\": "̀", "=": "͂", "|": "ͅ", "+": "̈"}


def beta2uni(s: str) -> str:
    out = []
    i = 0
    s = s.replace("’", "'")
    while i < len(s):
        ch = s[i]
        if ch == "*":  # maiúscula: *a, *)a, *)/a
            j = i + 1
            marks = ""
            while j < len(s) and s[j] in DIA:
                marks += s[j]
                j += 1
            if j < len(s) and s[j].lower() in LET:
                out.append(LET[s[j].lower()].upper() + "".join(DIA[m] for m in marks))
                i = j + 1
                continue
            i += 1
            continue
        low = ch.lower()
        if low in LET:
            base = LET[low]
            j = i + 1
            marks = ""
            while j < len(s) and s[j] in DIA:
                marks += s[j]
                j += 1
            if base == "σ":
                nxt = s[j] if j < len(s) else " "
                if not (nxt.lower() in LET):
                    base = "ς"
            out.append(base + "".join(DIA[m] for m in marks))
            i = j
            continue
        if ch == ":":
            out.append("·")
        elif ch == "'":
            out.append("’")
        else:
            out.append(ch)
        i += 1
    return unicodedata.normalize("NFC", "".join(out))


def strip(s: str) -> str:
    """forma sem acentos/espíritos e sem números, para casar lemas"""
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = s.replace("ς", "σ").lower()
    return re.sub(r"[^α-ω]", "", s)


# ---------------------------------------------------------------- lemas do app (Strong -> lema)
lemma_of = {}
for f in glob.glob(os.path.join(LEX, "G*.json")):
    for k, e in json.load(open(f, encoding="utf8")).items():
        if e.get("l"):
            lemma_of[k[:5]] = e["l"]
wanted = {}
for s, l in lemma_of.items():
    wanted.setdefault(strip(l), set()).add(s)


# ---------------------------------------------------------------- verbetes
def render(el) -> str:
    """TEI -> HTML simples (grego em Unicode, itálico, sentidos numerados)"""
    parts = []

    def walk(e, in_greek=False):
        tag = e.tag.split("}")[-1]
        greek = in_greek or (tag in ("foreign", "orth", "quote") and e.get("lang") == "greek") or tag in ("orth", "gen", "itype")
        open_t, close_t = "", ""
        if tag in ("orth",):
            open_t, close_t = "<b>", "</b>"
        elif tag == "i" or (tag == "tr"):
            open_t, close_t = "<i>", "</i>"
        elif tag == "sense":
            n = e.get("n")
            open_t = f'<br/><span class="lsj-n">{html.escape(n)}.</span> ' if n else "<br/>"
        elif tag == "bibl":
            open_t, close_t = '<span class="lsj-bibl">', "</span>"
        parts.append(open_t)
        if e.text:
            parts.append(html.escape(beta2uni(e.text) if greek else e.text))
        for c in e:
            walk(c, greek)
            if c.tail:
                parts.append(html.escape(beta2uni(c.tail) if greek and c.tag.split("}")[-1] != "foreign" else c.tail))
        parts.append(close_t)

    walk(el)
    t = "".join(parts)
    t = re.sub(r"\s+", " ", t).strip()
    return t


result = {}
found = 0
for f in sorted(glob.glob(os.path.join(SRC, "grc.lsj.perseus-eng*.xml")), key=lambda x: int(re.search(r"eng(\d+)", x).group(1))):
    for ev, el in ET.iterparse(f, events=("end",)):
        if el.tag.split("}")[-1] != "entryFree":
            continue
        key = el.get("key") or ""
        head = beta2uni(re.sub(r"\d+$", "", key))
        sk = strip(head)
        if sk in wanted:
            txt = render(el)
            if len(txt) > MAXLEN:
                txt = txt[:MAXLEN] + " …"
            for s in wanted[sk]:
                result.setdefault(s, []).append({"h": head, "t": txt})
            found += 1
        el.clear()

os.makedirs(OUT, exist_ok=True)
buckets = {}
for s, v in result.items():
    b = f"{s[0]}{int(s[1:5]) // 100:02d}"
    buckets.setdefault(b, {})[s] = v
for b, v in buckets.items():
    json.dump(v, open(os.path.join(OUT, f"{b}.json"), "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print(json.dumps({"lemas_do_app": len(lemma_of), "strongs_com_lsj": len(result), "verbetes_lsj_usados": found, "baldes": len(buckets)}))
