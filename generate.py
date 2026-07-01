#!/usr/bin/env python3
"""
CRUD Master Generator
---------------------
Lee plantillas de una carpeta, aplica reemplazos de variables
y escribe los archivos generados en la carpeta destino.

Uso:
    python generate.py                        # usa output_dir de config.json
    python generate.py ruta/destino           # carpeta destino personalizada
    python generate.py --help
"""

import json
import os
import sys
import re
import argparse
from pathlib import Path


# ─── Colores para la consola ───────────────────────────────────────────────────

class C:
    RESET  = "\033[0m"
    BOLD   = "\033[1m"
    GREEN  = "\033[92m"
    BLUE   = "\033[94m"
    YELLOW = "\033[93m"
    RED    = "\033[91m"
    GRAY   = "\033[90m"

def ok(msg):    print(f"  {C.GREEN}✔{C.RESET}  {msg}")
def info(msg):  print(f"  {C.BLUE}ℹ{C.RESET}  {msg}")
def warn(msg):  print(f"  {C.YELLOW}⚠{C.RESET}  {msg}")
def err(msg):   print(f"  {C.RED}✘{C.RESET}  {msg}")
def title(msg): print(f"\n{C.BOLD}{msg}{C.RESET}")


# ─── Carga de archivos de configuración ───────────────────────────────────────

SCRIPT_DIR = Path(__file__).parent.resolve()

def load_json(path: Path, label: str) -> dict:
    if not path.exists():
        err(f"No se encontró {label}: {path}")
        sys.exit(1)
    with open(path, encoding="utf-8") as f:
        try:
            return json.load(f)
        except json.JSONDecodeError as e:
            err(f"Error al parsear {label}: {e}")
            sys.exit(1)


# ─── Auto-completado de variantes Mayúscula/minúscula ─────────────────────────

def expand_variables(raw: dict) -> dict:
    """
    Para cada clave definida en el JSON, genera su variante alterna
    (mayúscula ↔ minúscula de la primera letra) SOLO si esa variante
    no fue definida explícitamente por el usuario.

    Si el usuario define "Singular" explícitamente, ese valor tiene
    prioridad y no se pisa.
    """
    expanded = dict(raw)

    for key, value in raw.items():
        fc      = key[0]
        alt_key = fc.lower() + key[1:] if fc.isupper() else fc.upper() + key[1:]

        if alt_key not in raw:
            if fc.isupper():
                alt_val = value[0].lower() + value[1:] if value else value
            else:
                alt_val = value[0].upper() + value[1:] if value else value

            expanded[alt_key] = alt_val

    return expanded


# ─── Motor de reemplazo ────────────────────────────────────────────────────────

# Placeholder válido: solo letras y dígitos, sin espacios ni caracteres especiales.
# Ejemplos válidos:   {{Singular}}, {{pk}}, {{etiquetaPlural}}
# Ejemplos inválidos: {{ display: "flex" }}, {{ borderRadius: 2 }}  ← JSX/MUI, se ignoran
VALID_PLACEHOLDER = re.compile(r"\{\{([A-Za-z][A-Za-z0-9]*)\}\}")


def apply_replacements(text: str, variables: dict) -> str:
    """
    Reemplaza solo los placeholders que contienen un identificador puro
    (letras/dígitos). Cualquier {{ ... }} con espacios, comillas, etc.
    se deja intacto (es código JSX/MUI/JS).
    """
    def replacer(match):
        key = match.group(1)
        return variables[key] if key in variables else match.group(0)

    return VALID_PLACEHOLDER.sub(replacer, text)


def find_unreplaced(text: str, variables: dict) -> list:
    """
    Devuelve los placeholders válidos que quedaron sin reemplazar
    (es decir, cuya clave no estaba en variables).
    Ignora los {{ }} de JSX/MUI.
    """
    found = VALID_PLACEHOLDER.findall(text)  # lista de claves
    return sorted(set(k for k in found if k not in variables))


# ─── Recorrido recursivo de plantillas ────────────────────────────────────────

def iter_template_files(templates_dir: Path) -> list:
    """
    Recorre recursivamente templates_dir y devuelve todos los archivos
    (ignorando archivos/carpetas ocultos), preservando el orden.
    Esto permite que subcarpetas como {{Plural}}/ sean detectadas.
    """
    files = []
    for path in templates_dir.rglob("*"):
        if not path.is_file():
            continue
        rel_parts = path.relative_to(templates_dir).parts
        if any(part.startswith(".") for part in rel_parts):
            continue
        files.append(path)
    return sorted(files, key=lambda p: p.relative_to(templates_dir).as_posix())


# ─── Procesamiento de una plantilla ───────────────────────────────────────────

def process_template(template_path: Path, templates_dir: Path, variables: dict, output_dir: Path) -> bool:
    rel_path  = template_path.relative_to(templates_dir)

    # Aplica reemplazos a CADA parte de la ruta relativa (carpetas + archivo),
    # así {{Plural}}/{{Singular}}Form.tsx se convierte, p.ej., en
    # categorias/categoriaForm.tsx
    new_parts       = [apply_replacements(part, variables) for part in rel_path.parts]
    rel_output_path = Path(*new_parts)
    output_path     = output_dir / rel_output_path

    try:
        content = template_path.read_text(encoding="utf-8")
    except Exception as e:
        err(f"No se pudo leer {rel_path}: {e}")
        return False

    result = apply_replacements(content, variables)

    unreplaced = find_unreplaced(result, variables)
    if unreplaced:
        warn(f"{rel_path}  →  {rel_output_path}  (sin reemplazar: {', '.join('{{'+k+'}}' for k in unreplaced)})")
    else:
        ok(f"{C.GRAY}{rel_path}{C.RESET}  →  {C.BOLD}{rel_output_path}{C.RESET}")

    try:
        output_path.parent.mkdir(parents=True, exist_ok=True)
        output_path.write_text(result, encoding="utf-8")
    except Exception as e:
        err(f"No se pudo escribir {output_path}: {e}")
        return False

    return True


# ─── Main ──────────────────────────────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(
        description="CRUD Master Generator — genera archivos a partir de plantillas y variables.",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Ejemplos:
  python generate.py
  python generate.py src/views/jaulas
  python generate.py ../mi-proyecto/src/features/productos
        """
    )
    parser.add_argument(
        "output",
        nargs="?",
        default=None,
        help="Carpeta destino (opcional, sobreescribe output_dir de config.json)."
    )
    args = parser.parse_args()

    title("─── CRUD Master Generator ───────────────────────────")

    config         = load_json(SCRIPT_DIR / "config.json",    "config.json")
    templates_dir  = SCRIPT_DIR / config.get("templates_dir", "templates")
    default_output = SCRIPT_DIR / config.get("output_dir",    "output")
    output_dir     = Path(args.output).resolve() if args.output else default_output.resolve()

    raw_variables = load_json(SCRIPT_DIR / "variables.json", "variables.json")
    variables     = expand_variables(raw_variables)

    info(f"Plantillas : {templates_dir}")
    info(f"Destino    : {output_dir}")

    explicitas = sorted(raw_variables.keys())
    deducidas  = sorted(k for k in variables if k not in raw_variables)
    info(f"Variables  : {len(explicitas)} definidas ({', '.join(explicitas)})")
    if deducidas:
        info(f"Deducidas  : {len(deducidas)} auto ({', '.join(deducidas)})")

    if not templates_dir.exists():
        err(f"La carpeta de plantillas no existe: {templates_dir}")
        sys.exit(1)

    templates = iter_template_files(templates_dir)

    if not templates:
        warn("No se encontraron plantillas en la carpeta.")
        sys.exit(0)

    output_dir.mkdir(parents=True, exist_ok=True)

    title(f"Procesando {len(templates)} plantilla(s)...")
    success_count = sum(process_template(t, templates_dir, variables, output_dir) for t in templates)

    title("─────────────────────────────────────────────────────")
    if success_count == len(templates):
        print(f"  {C.GREEN}{C.BOLD}✔ {success_count}/{len(templates)} archivos generados correctamente.{C.RESET}")
    else:
        failed = len(templates) - success_count
        print(f"  {C.YELLOW}{C.BOLD}⚠ {success_count} generados, {failed} con errores.{C.RESET}")
    print(f"  {C.GRAY}Destino: {output_dir}{C.RESET}\n")


if __name__ == "__main__":
    main()
