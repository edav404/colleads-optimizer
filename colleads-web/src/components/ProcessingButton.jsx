import React, { useEffect, useState, useRef } from 'react';
import { Play, Loader2, Terminal, ShieldAlert, Cpu } from 'lucide-react';

export function ProcessingButton({ disabled, isProcessing, progress, onClick }) {
  const [consoleLogs, setConsoleLogs] = useState([]);
  const consoleEndRef = useRef(null);

  const rawLogs = [
    "Inicializando ColLeads Optimizer Engine v1.2...",
    "Conectando pipeline de sanitización...",
    "Cargando archivos de entrada en búfer de memoria...",
    "Detectando dinámicamente columnas de contacto/teléfono...",
    "Leyendo múltiples hojas (Excel) en paralelo...",
    "Filtrando caracteres no numéricos y formateando a E.164...",
    "Aplicando reglas de core específicas para la campaña...",
    "Consultando lista negra en memoria...",
    "Realizando deduplicación global...",
    "Calculando métricas ejecutivas de descarte...",
    "Ensamblando reporte interactivo y libro de Excel...",
    "Procesamiento terminado. Empaquetando archivos ZIP..."
  ];

  useEffect(() => {
    if (isProcessing) {
      // Calculate how many logs to show based on progress
      const numLogsToShow = Math.min(
        Math.floor((progress / 100) * rawLogs.length) + 1,
        rawLogs.length
      );
      setConsoleLogs(rawLogs.slice(0, numLogsToShow));
    } else {
      setConsoleLogs([]);
    }
  }, [progress, isProcessing]);

  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [consoleLogs]);

  if (isProcessing) {
    return (
      <div className="w-full max-w-4xl mx-auto mt-8 space-y-6 animate-in fade-in duration-500">
        <div className="glass-panel rounded-2xl overflow-hidden border border-emerald-500/20 shadow-[0_0_50px_rgba(16,185,129,0.05)] relative">
          {/* Scanning glow effect overlay */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent opacity-50 animate-scan"></div>
          
          <div className="p-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Cpu className="w-5 h-5 text-emerald-400 animate-pulse" />
              <span className="font-semibold text-sm text-slate-200 tracking-tight font-display">
                PROCESANDO BASE DE LEADS
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
              <span className="text-xs text-emerald-400 font-bold font-mono">{progress}%</span>
            </div>
          </div>

          <div className="p-6 bg-slate-950/40 backdrop-blur-md grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            {/* Circular Progress Scanner */}
            <div className="flex flex-col items-center justify-center space-y-3 p-4">
              <div className="relative w-32 h-32 flex items-center justify-center">
                {/* SVG circular progress indicator */}
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle 
                    cx="50" 
                    cy="50" 
                    r="40" 
                    stroke="rgba(30, 41, 59, 0.5)" 
                    strokeWidth="6" 
                    fill="transparent" 
                  />
                  <circle 
                    cx="50" 
                    cy="50" 
                    r="40" 
                    stroke="#10b981" 
                    strokeWidth="6" 
                    fill="transparent" 
                    strokeDasharray={2 * Math.PI * 40}
                    strokeDashoffset={2 * Math.PI * 40 * (1 - progress / 100)}
                    className="transition-all duration-300 ease-out"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-2xl font-black text-slate-100 font-mono tracking-tight">{progress}%</span>
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Progreso</span>
                </div>
              </div>
            </div>

            {/* Terminal Console Logs */}
            <div className="md:col-span-2 bg-slate-950/80 border border-slate-800 rounded-xl p-4 h-44 overflow-y-auto font-mono text-xs text-slate-300 space-y-1.5 scrollbar-thin">
              <div className="flex items-center space-x-1.5 text-slate-500 pb-1 border-b border-slate-900 mb-2">
                <Terminal className="w-3.5 h-3.5" />
                <span className="font-bold text-[10px] tracking-wider uppercase">Consola de Salida</span>
              </div>
              {consoleLogs.map((log, index) => (
                <div key={index} className="flex items-start space-x-2 animate-in fade-in duration-300">
                  <span className="text-emerald-500/70 select-none">&gt;</span>
                  <span className={index === consoleLogs.length - 1 ? 'text-emerald-400 font-medium' : 'text-slate-300'}>
                    {log}
                  </span>
                </div>
              ))}
              <div ref={consoleEndRef} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 flex justify-center">
      <button
        onClick={onClick}
        disabled={disabled}
        className={`group flex items-center justify-center space-x-2 px-10 py-4.5 rounded-2xl font-bold text-lg transition-all duration-300 relative overflow-hidden ${
          disabled 
            ? 'bg-slate-800/40 text-slate-500 border border-slate-800/80 cursor-not-allowed' 
            : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_0_30px_rgba(16,185,129,0.25)] hover:shadow-[0_0_40px_rgba(16,185,129,0.4)] scale-100 hover:scale-[1.02]'
        }`}
      >
        <Play className={`w-5 h-5 transition-transform duration-300 ${disabled ? '' : 'group-hover:translate-x-0.5'}`} />
        <span>Comenzar Optimización</span>
      </button>
    </div>
  );
}
