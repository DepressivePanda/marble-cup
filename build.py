"""Sbalí ES moduly ze složky src/ do klasických skriptů v dist/.

Díky tomu jde hru spustit prostým dvojklikem na index.html (bez serveru),
protože prohlížeče z disku (file://) nenačtou <script type="module">.

Použití:  python build.py      (spusť po každé úpravě v src/)
"""
import re
from pathlib import Path

ROOT = Path(__file__).parent
SRC = ROOT / "src"
DIST = ROOT / "dist"
ENTRIES = {"game.js": "main.js", "editor.js": "free-editor.js", "editor-sekce.js": "editor.js", "world.js": "world-ui.js"}
MAPS_DIR = ROOT / "maps"

IMPORT_RE = re.compile(r"^import\s*\{([^}]*)\}\s*from\s*['\"]\./([\w\-]+)\.js['\"];?\s*$", re.M)
MULTI_RE = re.compile(r"^export\s+(const|let)\s+[A-Za-z_$][\w$]*\s*=[^;\n]*,\s*[A-Za-z_$][\w$]*\s*=", re.M)
EXPORT_DECL_RE = re.compile(r"^export\s+(const|let|function|class|async function)\s+([A-Za-z_$][\w$]*)", re.M)


def module_name(file):
    return file[:-3] if file.endswith(".js") else file


LET_RE = re.compile(r"^export\s+let\s+([A-Za-z_$][\w$]*)", re.M)


def let_exports(name):
    """Názvy exportované jako `let` – mění se za běhu, importéři je musí číst živě."""
    return LET_RE.findall((SRC / f"{name}.js").read_text(encoding="utf-8"))


def transform(name):
    code = (SRC / f"{name}.js").read_text(encoding="utf-8")
    deps = []
    live = {}  # název -> modul (živé `let` exporty, čtou se přes __m[...] při každém použití)

    def repl_import(m):
        dep = m.group(2)
        deps.append(dep)
        lets = set(let_exports(dep))
        names = []
        for part in m.group(1).split(","):
            part = part.strip()
            if not part:
                continue
            if " as " in part:
                a, b = [x.strip() for x in part.split(" as ")]
                names.append(f"{a}: {b}")
            elif part in lets:
                live[part] = dep
            else:
                names.append(part)
        return f"const {{ {', '.join(names)} }} = __m['{dep}'];" if names else ""

    if MULTI_RE.search(code):
        raise SystemExit(f"{name}.js: export s více deklaracemi na jednom řádku – rozepiš je (exportuje se jen první název)")
    code = IMPORT_RE.sub(repl_import, code)
    for nm, dep in live.items():
        code = re.sub(r"(?<![\w$.'\"])" + re.escape(nm) + r"\b(?!\s*:)", f"__m['{dep}'].{nm}", code)
    lets_here = set(let_exports(name))
    exports = [m.group(2) for m in EXPORT_DECL_RE.finditer(code)]
    exports = [f"get {e}() {{ return {e}; }}" if e in lets_here else e for e in exports]
    code = EXPORT_DECL_RE.sub(lambda m: f"{m.group(1)} {m.group(2)}", code)
    if re.search(r"^\s*(import|export)\b", code, re.M):
        raise SystemExit(f"{name}.js: nepodporovaný import/export (podporuji jen 'import {{..}} from' a 'export const/function/class')")
    body = f"__m['{name}'] = (function () {{\n{code}\nreturn {{ {', '.join(exports)} }};\n}})();\n"
    return body, deps


def bundle(entry):
    order, seen, bodies = [], set(), {}

    def visit(name):
        if name in seen:
            return
        seen.add(name)
        body, deps = transform(name)
        for d in deps:
            visit(d)
        bodies[name] = body
        order.append(name)

    visit(module_name(entry))
    header = "// VYGENEROVÁNO skriptem build.py ze složky src/ – neupravuj ručně.\n(function () {\n'use strict';\nconst __m = {};\n"
    return header + "\n".join(bodies[n] for n in order) + "})();\n"


def gen_map_data():
    """Mapy z editoru uložené ve složce maps/ (*.json) a společný start (maps/start.json) přibalí do hry."""
    import json
    maps, start = [], None
    if MAPS_DIR.exists():
        for f in sorted(MAPS_DIR.glob("*.json")):
            data = json.loads(f.read_text(encoding="utf-8"))
            if f.name == "start.json":
                start = data
            elif isinstance(data, dict) and (isinstance(data.get("pieces"), list) or isinstance(data.get("items"), list)):
                maps.append(data)
    code = ("// VYGENEROVÁNO skriptem build.py ze složky maps/ – neupravuj ručně.\n"
            f"export const MAP_DATA = {json.dumps(maps, ensure_ascii=False)};\n"
            f"export const START_DATA = {json.dumps(start, ensure_ascii=False)};\n")
    (SRC / "map-data.js").write_text(code, encoding="utf-8")
    print(f"src/map-data.js <- maps/ ({len(maps)} map{', start' if start else ''})")


if __name__ == "__main__":
    DIST.mkdir(exist_ok=True)
    gen_map_data()
    for out, entry in ENTRIES.items():
        (DIST / out).write_text(bundle(entry), encoding="utf-8")
        print(f"dist/{out} <- src/{entry}")
