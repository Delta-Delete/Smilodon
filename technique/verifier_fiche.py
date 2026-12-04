"""Vérifie les chemins attendus par la fiche Forumactif, sans accès réseau."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parents[1]
PAGES = ("fiche-smilodon-v19.html", "lecteur.html")
REQUIRED = {
    "lecteur-integration.js",
    "seigneur-aux-crocs-d-or-320kbps.mp3",
    "assets/smilodon/main-reception.webp",
    *(f"assets/fortune/frame_{i:02d}.png" for i in range(1, 9)),
}

class LocalRefs(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = set()

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name in {"src", "href"} and value:
                url = urlsplit(value)
                if not url.scheme and not url.netloc and url.path:
                    self.paths.add(unquote(url.path))

paths = set(REQUIRED)
for name in PAGES:
    parser = LocalRefs()
    parser.feed((ROOT / name).read_text(encoding="utf-8"))
    paths.update(parser.paths)

missing = sorted(path for path in paths if not (ROOT / path).is_file())
if missing:
    raise SystemExit("Fichiers manquants :\n" + "\n".join(missing))
print(f"OK : {len(paths)} dépendances locales pour {', '.join(PAGES)}.")
