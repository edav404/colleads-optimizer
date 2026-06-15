import pandas as pd
from pathlib import Path
from datetime import datetime

def generate_reports(
    valid_records: list[dict],
    discarded_records: list[dict],
    metrics_per_file: list[dict],
    output_dir: Path,
    campaign_name: str,
    source_files: list[str]
):
    output_dir.mkdir(parents=True, exist_ok=True)
    timestamp = datetime.now().strftime("%d/%m/%Y %H:%M")
    
    # 1. numeros_unicos_marketing.csv
    valid_df = pd.DataFrame(valid_records, columns=['telefono_limpio'])
    valid_df.to_csv(output_dir / "numeros_unicos_marketing.csv", index=False)
    
    # 2. numeros_descartados.csv
    discarded_df = pd.DataFrame(discarded_records, columns=['telefono_original', 'archivo_origen', 'motivo_descarte'])
    discarded_df.to_csv(output_dir / "numeros_descartados.csv", index=False)
    
    # 3. reporte_ejecutivo.xlsx
    metrics_df = pd.DataFrame(metrics_per_file)
    with pd.ExcelWriter(output_dir / "reporte_ejecutivo.xlsx", engine='openpyxl') as writer:
        valid_df.to_excel(writer, sheet_name='Base Limpia', index=False)
        metrics_df.to_excel(writer, sheet_name='Métricas Summary', index=False)
        # Adding metadata as a new sheet
        metadata_df = pd.DataFrame({
            'Metadato': ['Campaña procesada para:', 'Fecha y hora de generación:', 'Archivos origen procesados:'],
            'Valor': [campaign_name, timestamp, ", ".join(source_files)]
        })
        metadata_df.to_excel(writer, sheet_name='Auditoría', index=False)
    
    # 4. reporte_ejecutivo.html
    total_leidos = sum(m['Filas Leídas'] for m in metrics_per_file)
    total_validos = sum(m['Válidos'] for m in metrics_per_file)
    total_descartados = sum(m['Descartados Estructura'] + m['Duplicados'] + m['Excluidos Lista Negra'] for m in metrics_per_file)
    tasa_limpieza = round((total_validos / total_leidos * 100) if total_leidos > 0 else 0, 2)
    
    html_content = f"""<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reporte Ejecutivo - ColLeads Optimizer</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        body {{ font-family: 'Inter', sans-serif; background-color: #0f172a; color: #f8fafc; }}
    </style>
</head>
<body class="p-8">
    <div class="max-w-6xl mx-auto">
        <h1 class="text-3xl font-bold mb-6 text-emerald-400">Reporte de Procesamiento de Leads</h1>
        
        <!-- Auditoría -->
        <div class="bg-slate-800 p-6 rounded-xl mb-8 shadow-lg border border-slate-700">
            <h2 class="text-xl font-semibold mb-4 text-slate-200">Metadatos de Auditoría</h2>
            <ul class="space-y-2 text-slate-400">
                <li><strong class="text-slate-300">Campaña procesada para:</strong> {campaign_name}</li>
                <li><strong class="text-slate-300">Fecha y hora de generación:</strong> {timestamp}</li>
                <li><strong class="text-slate-300">Archivos origen procesados:</strong> {", ".join(source_files)}</li>
            </ul>
        </div>
        
        <!-- KPIs -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div class="bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-700">
                <h3 class="text-sm font-medium text-slate-400">Total Leídos</h3>
                <p class="text-3xl font-bold text-slate-100 mt-2">{total_leidos}</p>
            </div>
            <div class="bg-slate-800 p-6 rounded-xl shadow-lg border border-emerald-900/50">
                <h3 class="text-sm font-medium text-slate-400">Total Válidos</h3>
                <p class="text-3xl font-bold text-emerald-500 mt-2">{total_validos}</p>
            </div>
            <div class="bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-700">
                <h3 class="text-sm font-medium text-slate-400">Total Descartados</h3>
                <p class="text-3xl font-bold text-slate-100 mt-2">{total_descartados}</p>
            </div>
            <div class="bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-700">
                <h3 class="text-sm font-medium text-slate-400">Tasa de Limpieza</h3>
                <p class="text-3xl font-bold text-slate-100 mt-2">{tasa_limpieza}%</p>
            </div>
        </div>
        
        <!-- Tabla de Métricas -->
        <div class="bg-slate-800 rounded-xl shadow-lg overflow-hidden border border-slate-700">
            <table class="w-full text-left text-sm">
                <thead class="bg-slate-900 text-slate-300">
                    <tr>
                        <th class="px-6 py-4 font-semibold">Nombre Archivo</th>
                        <th class="px-6 py-4 font-semibold text-right">Filas Leídas</th>
                        <th class="px-6 py-4 font-semibold text-right">Válidos</th>
                        <th class="px-6 py-4 font-semibold text-right">Descartados Estructura</th>
                        <th class="px-6 py-4 font-semibold text-right">Duplicados</th>
                        <th class="px-6 py-4 font-semibold text-right">Excluidos Lista Negra</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-700">
                    {"".join(f'''
                    <tr class="hover:bg-slate-700/50 transition-colors">
                        <td class="px-6 py-4 text-slate-300">{m["Nombre Archivo"]}</td>
                        <td class="px-6 py-4 text-right text-slate-400">{m["Filas Leídas"]}</td>
                        <td class="px-6 py-4 text-right text-emerald-400 font-medium">{m["Válidos"]}</td>
                        <td class="px-6 py-4 text-right text-slate-400">{m["Descartados Estructura"]}</td>
                        <td class="px-6 py-4 text-right text-slate-400">{m["Duplicados"]}</td>
                        <td class="px-6 py-4 text-right text-slate-400">{m["Excluidos Lista Negra"]}</td>
                    </tr>
                    ''' for m in metrics_per_file)}
                </tbody>
            </table>
        </div>
    </div>
</body>
</html>"""
    
    with open(output_dir / "reporte_ejecutivo.html", "w", encoding="utf-8") as f:
        f.write(html_content)
