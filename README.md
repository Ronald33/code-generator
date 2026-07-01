# Code Generator

Generador de código a partir de plantillas. Lee archivos (y carpetas) de una carpeta `templates/`, reemplaza los placeholders `{{variable}}` según lo definido en `variables.json`, y escribe el resultado en la carpeta de destino, **manteniendo la misma estructura de carpetas** de las plantillas.

Ideal para generar rápidamente los archivos repetitivos de un CRUD (formularios, listas, servicios, etc.) a partir de un conjunto de plantillas reutilizables.

---

## Requisitos

- Python 3.7 o superior

No requiere instalar dependencias externas (usa solo librerías estándar de Python).

---

## Estructura del proyecto

```
mi-proyecto/
├── generate.py
├── config.json
├── variables.json
├── templates/
│   └── {{Plural}}/
│       ├── {{Singular}}Form.tsx
│       └── components/
│           └── {{Singular}}List.tsx
└── output/            ← se genera automáticamente
```

---

## Configuración

### `config.json`

Define las rutas de trabajo del generador:

```json
{
    "templates_dir": "templates",
    "output_dir":    "output"
}
```

| Clave            | Descripción                                                  |
|------------------|---------------------------------------------------------------|
| `templates_dir`  | Carpeta donde están las plantillas (relativa a `generate.py`) |
| `output_dir`     | Carpeta donde se generarán los archivos por defecto            |

### `variables.json`

Define los valores que reemplazarán a los placeholders `{{variable}}` dentro de las plantillas:

```json
{
    "pk":               "id_categoria",
    "singular":         "category",
    "plural":           "categories",
    "etiquetaSingular": "categoría",
    "etiquetaPlural":   "categorias",
    "endpoint":         "categorias"
}
```

Puedes definir las variables que necesites; no están limitadas a las del ejemplo.

---

## Auto-completado de variantes Mayúscula/minúscula

Por cada variable que definas, el generador crea automáticamente su variante con la primera letra invertida (mayúscula ↔ minúscula), **solo si no la definiste explícitamente**.

Por ejemplo, si defines:

```json
{ "singular": "categoria" }
```

El generador deduce automáticamente:

```json
{ "Singular": "Categoria" }
```

Esto te permite usar `{{singular}}` para minúsculas (ej. variables, rutas) y `{{Singular}}` para mayúsculas (ej. nombres de componentes, clases) sin tener que declarar ambas versiones.

Si quieres controlar tú mismo el valor de la variante (por ejemplo, una sigla especial), simplemente defínela explícitamente en `variables.json` y tendrá prioridad.

---

## Placeholders en las plantillas

Dentro de cualquier archivo de `templates/`, usa `{{nombreVariable}}` para marcar dónde se debe reemplazar:

```tsx
export function {{Singular}}Form() {
  return <div>{{etiquetaSingular}}</div>;
}
```

Con el `variables.json` de ejemplo, esto genera:

```tsx
export function CategoriaForm() {
  return <div>categoria</div>;
}
```

### Placeholders válidos e ignorados

El generador solo reemplaza placeholders que sean un identificador puro (letras y dígitos, sin espacios):

- ✅ Válidos: `{{Singular}}`, `{{pk}}`, `{{etiquetaPlural}}`
- ❌ Ignorados (se dejan intactos): `{{ display: "flex" }}`, `{{ borderRadius: 2 }}`

Esto evita que el generador rompa código JSX/MUI/JS que también usa `{{ }}` con otro propósito.

### Placeholders sin reemplazar

Si un archivo generado queda con algún `{{variable}}` que no existe en `variables.json`, el generador te avisará con una advertencia (⚠) indicando cuáles quedaron pendientes, pero igual generará el archivo.

---

## Estructura de carpetas dinámica

Los nombres de las **carpetas** dentro de `templates/` también admiten placeholders, y se replican en el destino ya reemplazados. Por ejemplo:

```
templates/
└── {{Plural}}/
    ├── {{Singular}}Form.tsx
    └── components/
        └── {{Singular}}List.tsx
```

Con `plural: "categorias"` y `singular: "categoria"` en `variables.json`, se genera:

```
output/
└── categorias/
    ├── categoriaForm.tsx
    └── components/
        └── categoriaList.tsx
```

Puedes anidar tantos niveles de carpetas como necesites; todos se procesan de forma recursiva.

---

## Uso

### 1. Generar en la carpeta de destino definida en `config.json`

```bash
python generate.py
```

### 2. Generar en una carpeta de destino personalizada

```bash
python generate.py ruta/destino
```

Por ejemplo:

```bash
python generate.py src/views/jaulas
python generate.py ../mi-proyecto/src/features/productos
```

Esto sobreescribe temporalmente el `output_dir` de `config.json` solo para esa ejecución.

### 3. Ver ayuda

```bash
python generate.py --help
```

---

## Flujo típico de trabajo

1. Crea tus plantillas dentro de `templates/`, usando `{{variable}}` en el contenido y en los nombres de archivos/carpetas donde corresponda.
2. Define los valores en `variables.json` para el módulo que quieras generar (ej. "categorias").
3. Ejecuta:
   ```bash
   python generate.py src/features/categorias
   ```
4. Revisa la consola: verás qué archivos se generaron correctamente (✔) y cuáles tienen placeholders sin reemplazar (⚠).
5. Para generar otro módulo (ej. "productos"), simplemente actualiza `variables.json` con los nuevos valores y vuelve a ejecutar el script.

---

## Notas

- Los archivos y carpetas que empiecen con `.` dentro de `templates/` se ignoran.
- Si la carpeta de destino no existe, se crea automáticamente (incluyendo subcarpetas intermedias).
- Si `templates_dir` no existe, el script se detiene con un error.
- Si no hay plantillas dentro de `templates_dir`, el script avisa y termina sin generar nada.