import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import JSZip from 'jszip';

function getCampaignName(brand) {
  const map = {
    'colombia-gh': 'Green Holds Colombia',
    'colombia-fv': 'Flora Vap Colombia',
    'mexico-gh': 'Green Holds México'
  };
  return map[brand] || brand;
}

export async function buildZip(processResult, brand, sourceFileNames) {
  const zip = new JSZip();
  const campaignName = getCampaignName(brand);
  const timestamp = new Date().toLocaleString('es-ES', { dateStyle: 'short', timeStyle: 'short' });
  const { validRecords, discardedRecords, metricsPerFile, globalKPIs } = processResult;

  // 1. numeros_unicos_marketing.csv
  const validCsv = Papa.unparse(validRecords.map(r => ({ telefono_limpio: r.telefonoLimpio })));
  zip.file("numeros_unicos_marketing.csv", validCsv);

  // 2. numeros_descartados.csv
  const discardedCsv = Papa.unparse(discardedRecords.map(r => ({
    telefono_original: r.telefonoOriginal,
    archivo_origen: r.archivoOrigen,
    motivo_descarte: r.motivoDescarte
  })));
  zip.file("numeros_descartados.csv", discardedCsv);

  // 3. reporte_ejecutivo.xlsx
  const wb = XLSX.utils.book_new();
  
  const validSheet = XLSX.utils.json_to_sheet(validRecords.map(r => ({ telefono_limpio: r.telefonoLimpio })));
  XLSX.utils.book_append_sheet(wb, validSheet, "Base Limpia");
  
  const metricsData = metricsPerFile.map(m => ({
    "Nombre Archivo": m.nombreArchivo,
    "Filas Leídas": m.filasLeidas,
    "Válidos": m.validos,
    "Descartados Estructura": m.descartadosEstructura,
    "Duplicados": m.duplicados,
    "Excluidos Lista Negra": m.excluidosListaNegra
  }));
  const metricsSheet = XLSX.utils.json_to_sheet(metricsData);
  XLSX.utils.book_append_sheet(wb, metricsSheet, "Métricas Summary");
  
  const metadataSheet = XLSX.utils.json_to_sheet([
    { Metadato: 'Campaña procesada para:', Valor: campaignName },
    { Metadato: 'Fecha y hora de generación:', Valor: timestamp },
    { Metadato: 'Archivos origen procesados:', Valor: sourceFileNames.join(', ') }
  ]);
  XLSX.utils.book_append_sheet(wb, metadataSheet, "Auditoría");
  
  const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  zip.file("reporte_ejecutivo.xlsx", excelBuffer);

  // 4. reporte_ejecutivo.html
  const htmlContent = `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Reporte Ejecutivo - ColLeads Optimizer</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        body { font-family: 'Inter', sans-serif; background-color: #0f172a; color: #f8fafc; }
    </style>
</head>
<body class="p-8">
    <div class="max-w-6xl mx-auto">
        <h1 class="text-3xl font-bold mb-6 text-emerald-400">Reporte de Procesamiento de Leads</h1>
        
        <div class="bg-slate-800 p-6 rounded-xl mb-8 shadow-lg border border-slate-700">
            <h2 class="text-xl font-semibold mb-4 text-slate-200">Metadatos de Auditoría</h2>
            <ul class="space-y-2 text-slate-400">
                <li><strong class="text-slate-300">Campaña procesada para:</strong> ${campaignName}</li>
                <li><strong class="text-slate-300">Fecha y hora de generación:</strong> ${timestamp}</li>
                <li><strong class="text-slate-300">Archivos origen procesados:</strong> ${sourceFileNames.join(', ')}</li>
            </ul>
        </div>
        
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div class="bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-700">
                <h3 class="text-sm font-medium text-slate-400">Total Leídos</h3>
                <p class="text-3xl font-bold text-slate-100 mt-2">${globalKPIs.totalLeidos}</p>
            </div>
            <div class="bg-slate-800 p-6 rounded-xl shadow-lg border border-emerald-900/50">
                <h3 class="text-sm font-medium text-slate-400">Total Válidos</h3>
                <p class="text-3xl font-bold text-emerald-500 mt-2">${globalKPIs.totalValidos}</p>
            </div>
            <div class="bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-700">
                <h3 class="text-sm font-medium text-slate-400">Total Descartados</h3>
                <p class="text-3xl font-bold text-slate-100 mt-2">${globalKPIs.totalDescartados}</p>
            </div>
            <div class="bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-700">
                <h3 class="text-sm font-medium text-slate-400">Tasa de Limpieza</h3>
                <p class="text-3xl font-bold text-slate-100 mt-2">${globalKPIs.tasaLimpieza}%</p>
            </div>
        </div>
        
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
                    ${metricsPerFile.map(m => `
                    <tr class="hover:bg-slate-700/50 transition-colors">
                        <td class="px-6 py-4 text-slate-300">${m.nombreArchivo}</td>
                        <td class="px-6 py-4 text-right text-slate-400">${m.filasLeidas}</td>
                        <td class="px-6 py-4 text-right text-emerald-400 font-medium">${m.validos}</td>
                        <td class="px-6 py-4 text-right text-slate-400">${m.descartadosEstructura}</td>
                        <td class="px-6 py-4 text-right text-slate-400">${m.duplicados}</td>
                        <td class="px-6 py-4 text-right text-slate-400">${m.excluidosListaNegra}</td>
                    </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    </div>
</body>
</html>`;
  zip.file("reporte_ejecutivo.html", htmlContent);

  return zip.generateAsync({ type: "blob" });
}
