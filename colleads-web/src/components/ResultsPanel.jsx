import React, { useState } from 'react';
import { Download, CheckCircle2, AlertOctagon, Layers, FileSpreadsheet, Percent, BarChart3, ChevronRight } from 'lucide-react';
import { buildZip } from '../utils/reportBuilder';
import { saveAs } from 'file-saver';

export function ResultsPanel({ result, brand, sourceFileNames, onRestart }) {
  const [downloading, setDownloading] = useState(false);
  if (!result) return null;

  const { globalKPIs, metricsPerFile } = result;

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const zipBlob = await buildZip(result, brand, sourceFileNames);
      saveAs(zipBlob, 'resultados_leads.zip');
    } catch (err) {
      console.error("Error building ZIP", err);
      alert("Hubo un error al generar el archivo ZIP.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
      
      {/* Upper header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 glass-panel rounded-2xl border-emerald-500/20 bg-emerald-950/5 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-32 h-32 bg-emerald-500/5 rounded-br-full blur-2xl pointer-events-none"></div>
        <div className="space-y-1 relative">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 animate-pulse-glow" />
            <h2 className="text-xl font-bold text-slate-100 font-display">¡Procesamiento Completado!</h2>
          </div>
          <p className="text-xs text-slate-400">Todos los reportes y bases de datos se han generado en memoria.</p>
        </div>

        <div className="flex items-center space-x-3 relative">
          <button
            onClick={onRestart}
            className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded-xl text-sm font-semibold transition-all duration-300"
          >
            Procesar Otro
          </button>
          
          <button
            onClick={handleDownload}
            disabled={downloading}
            className="flex items-center justify-center space-x-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white px-6 py-3 rounded-xl font-bold text-sm transition-all duration-300 shadow-[0_0_25px_rgba(16,185,129,0.25)] hover:shadow-[0_0_35px_rgba(16,185,129,0.4)] hover:scale-[1.02]"
          >
            <Download className={`w-4 h-4 ${downloading ? 'animate-bounce' : ''}`} />
            <span>{downloading ? 'Descargando...' : 'Descargar Resultados (ZIP)'}</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Total Reads */}
        <div className="glass-panel p-6 rounded-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-16 h-16 bg-slate-800/10 rounded-bl-full pointer-events-none"></div>
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="font-semibold text-xs uppercase tracking-wider">Leídos en Total</span>
            <Layers className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-3xl font-black text-slate-100 font-display">{globalKPIs.totalLeidos}</p>
          <div className="w-full bg-slate-800 h-1 mt-4 rounded-full overflow-hidden">
            <div className="bg-slate-500 h-full w-full"></div>
          </div>
        </div>

        {/* Total Validos */}
        <div className="glass-panel p-6 rounded-2xl border-emerald-500/20 bg-emerald-950/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 rounded-bl-full pointer-events-none"></div>
          <div className="flex items-center justify-between text-emerald-400 mb-3">
            <span className="font-semibold text-xs uppercase tracking-wider">Registros Válidos</span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <p className="text-3xl font-black text-emerald-400 font-display">{globalKPIs.totalValidos}</p>
          <div className="w-full bg-slate-800/50 h-1 mt-4 rounded-full overflow-hidden">
            <div 
              className="bg-emerald-500 h-full rounded-full" 
              style={{ width: `${globalKPIs.totalLeidos > 0 ? (globalKPIs.totalValidos / globalKPIs.totalLeidos) * 100 : 0}%` }}
            ></div>
          </div>
        </div>

        {/* Total Descartados */}
        <div className="glass-panel p-6 rounded-2xl border-rose-500/10 bg-rose-950/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-16 h-16 bg-rose-500/5 rounded-bl-full pointer-events-none"></div>
          <div className="flex items-center justify-between text-rose-400 mb-3">
            <span className="font-semibold text-xs uppercase tracking-wider">Total Descartados</span>
            <AlertOctagon className="w-4 h-4" />
          </div>
          <p className="text-3xl font-black text-rose-400 font-display">{globalKPIs.totalDescartados}</p>
          <div className="w-full bg-slate-800/50 h-1 mt-4 rounded-full overflow-hidden">
            <div 
              className="bg-rose-500 h-full rounded-full" 
              style={{ width: `${globalKPIs.totalLeidos > 0 ? (globalKPIs.totalDescartados / globalKPIs.totalLeidos) * 100 : 0}%` }}
            ></div>
          </div>
        </div>

        {/* Cleanup Rate */}
        <div className="glass-panel p-6 rounded-2xl border-cyan-500/10 bg-cyan-950/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-16 h-16 bg-cyan-500/5 rounded-bl-full pointer-events-none"></div>
          <div className="flex items-center justify-between text-cyan-400 mb-3">
            <span className="font-semibold text-xs uppercase tracking-wider">Tasa de Limpieza</span>
            <Percent className="w-4 h-4" />
          </div>
          <p className="text-3xl font-black text-cyan-400 font-display">{globalKPIs.tasaLimpieza}%</p>
          <div className="w-full bg-slate-800/50 h-1 mt-4 rounded-full overflow-hidden">
            <div 
              className="bg-cyan-500 h-full rounded-full" 
              style={{ width: `${globalKPIs.tasaLimpieza}%` }}
            ></div>
          </div>
        </div>

      </div>

      {/* Metrics Table per File */}
      <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl border border-slate-800">
        <div className="p-5 border-b border-slate-800 bg-slate-900/40 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-4 h-4 text-emerald-400" />
            <h3 className="font-bold text-sm text-slate-200 tracking-tight font-display">Métricas Detalladas por Archivo</h3>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-950/50 text-slate-400">
              <tr>
                <th className="px-6 py-4 font-semibold tracking-wider text-slate-400 border-b border-slate-800">Nombre del Archivo</th>
                <th className="px-6 py-4 font-semibold tracking-wider text-slate-400 text-right border-b border-slate-800">Filas Leídas</th>
                <th className="px-6 py-4 font-semibold tracking-wider text-slate-400 text-right border-b border-slate-800">Válidos</th>
                <th className="px-6 py-4 font-semibold tracking-wider text-slate-400 text-right border-b border-slate-800">Estructura Inválida</th>
                <th className="px-6 py-4 font-semibold tracking-wider text-slate-400 text-right border-b border-slate-800">Duplicados</th>
                <th className="px-6 py-4 font-semibold tracking-wider text-slate-400 text-right border-b border-slate-800">Lista Negra</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {metricsPerFile.map((m, idx) => (
                <tr key={idx} className="hover:bg-slate-900/30 transition-colors duration-200">
                  <td className="px-6 py-4 text-slate-200 font-medium truncate max-w-xs" title={m.nombreArchivo}>
                    <div className="flex items-center space-x-2">
                      <FileSpreadsheet className="w-4 h-4 text-slate-500" />
                      <span>{m.nombreArchivo}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-slate-300 font-medium font-mono">{m.filasLeidas}</td>
                  <td className="px-6 py-4 text-right text-emerald-400 font-semibold font-mono">{m.validos}</td>
                  <td className="px-6 py-4 text-right text-slate-400 font-mono">{m.descartadosEstructura}</td>
                  <td className="px-6 py-4 text-right text-slate-400 font-mono">{m.duplicados}</td>
                  <td className="px-6 py-4 text-right text-slate-400 font-mono">{m.excluidosListaNegra}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
