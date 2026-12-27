"""Lee los canales RSS de los medios y guarda titulares con enlace en datos/noticias.js.

Uso:  python herramientas/actualizar_noticias.py
Para sumar un medio, agrega una línea a MEDIOS.
"""
import html
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from pathlib import Path

CULTURA, ACTUALIDAD = "Libros y cultura", "Actualidad"
MEDIOS = [  # nombre, sección, máximo de titulares, dirección RSS
    ("Culto, La Tercera", CULTURA, 3, "https://www.latercera.com/arc/outboundfeeds/rss/category/culto/?outputType=xml"),
    ("Palabra Pública", CULTURA, 3, "https://palabrapublica.uchile.cl/feed/"),
    ("Fundación La Fuente", CULTURA, 2, "https://www.fundacionlafuente.cl/feed/"),
    ("Babelia, El País", CULTURA, 3, "https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/babelia/portada"),
    ("CIPER", ACTUALIDAD, 3, "https://www.ciperchile.cl/feed/"),
    ("The Clinic", ACTUALIDAD, 3, "https://www.theclinic.cl/feed/"),
    ("BBC Mundo", ACTUALIDAD, 3, "https://feeds.bbci.co.uk/mundo/rss.xml"),
]
SALIDA = Path(__file__).resolve().parent.parent / "datos" / "noticias.js"


def leer(nombre, seccion, maximo, url):
    pedido = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (compatible; lector-rss/1.0)"})
    with urllib.request.urlopen(pedido, timeout=25) as r:
        crudo = r.read(5_000_000)
    if b"<!ENTITY" in crudo:
        raise ValueError("XML con entidades, se descarta")
    noticias = []
    for item in ET.fromstring(crudo.strip()).iter("item"):
        titulo = re.sub(r"<[^>]+>", "", html.unescape(item.findtext("title") or "")).strip()
        enlace = (item.findtext("link") or "").strip()
        try:
            fecha = parsedate_to_datetime(item.findtext("pubDate") or "")
            if fecha.tzinfo is None:
                fecha = fecha.replace(tzinfo=timezone.utc)
        except (TypeError, ValueError):
            continue
        if titulo and enlace.startswith(("https://", "http://")):
            noticias.append({"titulo": titulo, "enlace": enlace, "fuente": nombre, "seccion": seccion,
                             "fecha": fecha.astimezone(timezone.utc).isoformat()})
    noticias.sort(key=lambda n: n["fecha"], reverse=True)
    return noticias[:maximo]


def main():
    todas = []
    for medio in MEDIOS:
        try:
            nuevas = leer(*medio)
            todas += nuevas
            print(f"{medio[0]}: {len(nuevas)}")
        except Exception as error:  # un medio caído no debe frenar a los demás
            print(f"{medio[0]}: falló ({error})", file=sys.stderr)
    if not todas:
        sys.exit("Ningún medio respondió. Se conserva el archivo anterior.")
    todas.sort(key=lambda n: n["fecha"], reverse=True)
    datos = {"actualizado": datetime.now(timezone.utc).isoformat(), "items": todas}
    SALIDA.write_text("window.NOTICIAS = " + json.dumps(datos, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")


if __name__ == "__main__":
    main()
