# ColLeads Optimizer

<div align="center">

![Status](https://img.shields.io/badge/status-active-success?style=flat-square)
![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=flat-square&logo=python&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)
![E.164](https://img.shields.io/badge/standard-E.164-0A66C2?style=flat-square&logo=googlevoice&logoColor=white)
![Countries](https://img.shields.io/badge/countries-CO%20%7C%20MX-yellow?style=flat-square)

<br/>

**Pipeline de normalización, deduplicación y filtrado de leads telefónicos.**

Arquitectura dual: CLI en Python para equipos técnicos y SPA web para equipos no técnicos. Ambos producen los mismos entregables bajo el mismo estándar E.164.

[Ver Demo](#) · [Reportar Bug](https://github.com/edav404/colleads-optimizer/issues) · [Solicitar Feature](https://github.com/edav404/colleads-optimizer/issues)

</div>

---

## ✦ ¿Qué es ColLeads Optimizer?

ColLeads Optimizer es un sistema de procesamiento de leads telefónicos diseñado para campañas de marketing en Colombia y México. Acepta archivos CSV y Excel en estado bruto —con columnas inconsistentes, números mal formateados y duplicados— y entrega una base limpia, normalizada en E.164 y lista para pauta publicitaria.

El proyecto tiene **dos modos de uso independientes** que comparten la misma lógica de negocio:

| Modo | Stack | Destinatario | Procesamiento |
|---|---|---|---|
| **CLI** (`/cli`) | Python + Pandas | Ingenieros de datos | Servidor / local |
| **Web SPA** (`/web`) | React + Vite + Tailwind | Equipos de marketing | 100% en el navegador |

---

## ✦ Características principales

- 📁 **Lectura multi-formato y multi-hoja** — Procesa `.csv`, `.xlsx` y `.xls`. En Excel itera todas las hojas del libro automáticamente.
- 🔍 **Detección dinámica de columna telefónica** — Busca encabezados como `tel`, `celular`, `contacto`, `móvil`, `whatsapp`. Si no encuentra ninguno, usa la primera columna.
- 🌎 **Reglas geográficas E.164** — Colombia (`+57`) y México (`+52`) con validación de core y prefijos locales.
- 🚫 **Lista negra opcional** — Cumplimiento de la Ley 2300 de Colombia. Si el archivo existe, excluye los números antes de entregar la base limpia.
- 🔁 **Deduplicación global** — Detecta duplicados acumulados a través de todos los archivos de la sesión, no solo dentro de cada uno.
- 📊 **Cuatro entregables por ejecución** — CSV limpio, CSV de descartes, XLSX con dos pestañas y dashboard HTML con KPIs visuales.
- 🧾 **Trazabilidad de auditoría** — Cada reporte incluye marca/campaña, fecha/hora de generación y lista de archivos origen procesados.
- ⚡ **Resiliencia ante errores** — Un archivo corrupto no detiene el pipeline; se registra el error y el procesamiento continúa.

---

## ✦ Marcas y reglas geográficas

```
┌─────────────────────────┬─────────┬──────────────────────────────────────────┬────────────────┐
│ Marca                   │ País    │ Regla de core                            │ Formato final  │
├─────────────────────────┼─────────┼──────────────────────────────────────────┼────────────────┤
│ Green Holds Colombia    │ Colombia│ 10 dígitos, inicia con 3                 │ 57XXXXXXXXXX   │
│ Flora Vap Colombia      │ Colombia│ 10 dígitos, inicia con 3                 │ 57XXXXXXXXXX   │
│ Green Holds México      │ México  │ 10 dígitos (elimina prefijos 044/045)     │ 52XXXXXXXXXX   │
└─────────────────────────┴─────────┴──────────────────────────────────────────┴────────────────┘
```

---

## ✦ Entregables por ejecución

Cada ejecución produce exactamente 4 archivos:

```
output/
├── numeros_unicos_marketing.csv    # Base limpia lista para pauta (columna: telefono_limpio)
├── numeros_descartados.csv         # Log de auditoría (telefono_original, archivo_origen, motivo_descarte)
├── reporte_ejecutivo.xlsx          # Pestaña "Base Limpia" + pestaña "Métricas Summary"
└── reporte_ejecutivo.html          # Dashboard visual con KPIs globales y tabla de métricas
```

**Clasificación de descartes:**
- `Estructura Inválida` — El número no cumple las reglas del país.
- `Duplicado Global` — Ya existía en el conjunto acumulado de la sesión.
- `Excluido por Lista Negra` — Presente en `lista_negra.csv`.

---

## ✦ Estructura del proyecto

```
colleads-optimizer/
├── cli/                              # Artefacto A: Pipeline CLI en Python
│   ├── data/
│   │   ├── input/
│   │   │   ├── por-filtrar/          # Archivos crudos .csv / .xlsx
│   │   │   └── lista_negra.csv       # Opcional
│   │   └── output/                   # Autogenerada en cada ejecución
│   ├── src/
│   │   ├── __init__.py
│   │   ├── config.py                 # Rutas (pathlib) y constantes
│   │   ├── cleaner.py                # Lógica pura de sanitización E.164
│   │   ├── processor.py              # Pandas, iteración, deduplicación
│   │   └── reporter.py               # Generación de los 4 entregables
│   ├── requirements.txt
│   └── main.py                       # Punto de entrada (argparse)
│
├── web/                              # Artefacto B: SPA React + Vite
│   ├── src/
│   │   ├── components/
│   │   │   ├── BrandSelector.jsx
│   │   │   ├── FileDropzone.jsx
│   │   │   ├── ProcessingButton.jsx
│   │   │   ├── ResultsPanel.jsx
│   │   │   ├── AuditHeader.jsx
│   │   │   └── MetricsTable.jsx
│   │   ├── hooks/
│   │   │   └── useLeadProcessor.js   # Toda la lógica de negocio
│   │   ├── utils/
│   │   │   └── reportBuilder.js      # Ensambla ZIP en memoria
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── index.html
│
└── README.md
```

---

## ✦ Inicio rápido — CLI

### Requisitos

- Python 3.11+
- pip

### Instalación

```bash
# 1. Clonar el repositorio
git clone https://github.com/edav404/colleads-optimizer.git
cd colleads-optimizer/cli

# 2. Crear entorno virtual
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate

# 3. Instalar dependencias
pip install -r requirements.txt
```

### Uso

```bash
# Colombia — Green Holds
python main.py --brand colombia-gh

# Colombia — Flora Vap
python main.py --brand colombia-fv

# México — Green Holds
python main.py --brand mexico-gh
```

Coloca tus archivos en `data/input/por-filtrar/` antes de ejecutar. Los entregables aparecerán en `data/output/`.

---

## ✦ Inicio rápido — Web SPA

### Requisitos

- Node.js 20+
- npm 10+

### Instalación y desarrollo

```bash
cd colleads-optimizer/web
npm install
npm run dev
```

### Build para producción

```bash
npm run build
# Despliega la carpeta dist/ en Vercel o Netlify
```

> Todo el procesamiento ocurre en el navegador del usuario. No se envía ningún dato a servidores externos.

---

## ✦ Stack tecnológico

### CLI (Python)

| Librería | Versión | Uso |
|---|---|---|
| `pandas` | ≥ 2.0 | Lectura y procesamiento de DataFrames |
| `openpyxl` | ≥ 3.1 | Escritura de XLSX |
| `xlrd` | ≥ 2.0 | Lectura de archivos `.xls` legados |
| `jinja2` | ≥ 3.1 | Generación del dashboard HTML |
| `colorama` | ≥ 0.4 | Logs de error coloreados en terminal |

### Web SPA

| Paquete | Versión | Uso |
|---|---|---|
| `react` | ^18.3 | UI reactiva |
| `vite` | ^5.3 | Bundler y dev server |
| `tailwindcss` | ^3.4 | Estilos utilitarios |
| `xlsx` (SheetJS) | ^0.18 | Lectura de Excel en el navegador |
| `papaparse` | ^5.4 | Parsing de CSV en el navegador |
| `jszip` | ^3.10 | Ensamblado del ZIP en memoria |
| `file-saver` | ^2.0 | Descarga del ZIP al sistema de archivos |
| `lucide-react` | ^0.395 | Iconografía |

---

## ✦ Pipeline de sanitización

Cada número pasa por 8 pasos antes de ser aceptado o descartado:

```
1. Convertir a string / eliminar sufijo .0
   ↓
2. Remover espacios, guiones, puntos, +, caracteres alfabéticos
   ↓
3. Identificar core según regla geográfica de la marca
   ↓
4. Validar core (longitud + dígito inicial)
   ↓
5. Reconstruir en E.164 (prefijo + core)
   ↓
6. ¿Falla validación?   → DESCARTE: "Estructura Inválida"
   ↓
7. ¿Ya existe en Set?   → DESCARTE: "Duplicado Global"
   ↓
8. ¿Está en lista negra? → DESCARTE: "Excluido por Lista Negra"
   ↓
   ACEPTADO ✓
```

---

## ✦ Cumplimiento legal

La funcionalidad de lista negra está diseñada para dar soporte al cumplimiento de la **Ley 2300 de 2023 de Colombia** (Registro Nacional de No Llamar). Los números presentes en `lista_negra.csv` se normalizan con el mismo pipeline y se excluyen de la base final antes de cualquier entrega.

> Este proyecto es una herramienta de soporte técnico. El cumplimiento legal es responsabilidad del equipo que lo opera.

---

## ✦ Contribuir

```bash
# Fork → rama de feature → PR
git checkout -b feature/nombre-de-la-mejora
git commit -m "feat: descripción del cambio"
git push origin feature/nombre-de-la-mejora
```

Usa [Conventional Commits](https://www.conventionalcommits.org/) para los mensajes de commit.

---

## ✦ Licencia

Distribuido bajo la licencia **MIT**. Ver [`LICENSE`](LICENSE) para más información.

---

<div align="center">

Hecho con 🧠 y demasiado café · [@edav404](https://github.com/edav404)

</div>
