import React, { useState, useEffect } from 'react';
import { Database, ShieldAlert, ArrowLeft, ArrowRight, RefreshCw, Cpu, Github, Globe } from 'lucide-react';
import { BrandSelector } from './components/BrandSelector';
import { FileDropzone } from './components/FileDropzone';
import { ProcessingButton } from './components/ProcessingButton';
import { ResultsPanel } from './components/ResultsPanel';
import { useLeadProcessor } from './hooks/useLeadProcessor';

function App() {
  const [currentStep, setCurrentStep] = useState(1);
  const [brand, setBrand] = useState('');
  const [inputFiles, setInputFiles] = useState([]);
  const [blacklistFile, setBlacklistFile] = useState(null);
  const [result, setResult] = useState(null);
  
  const { process, isProcessing, progress, error } = useLeadProcessor();

  const handleAddInputFiles = (files) => {
    setInputFiles(prev => [...prev, ...files]);
    setResult(null);
  };

  const handleRemoveInputFile = (idx) => {
    setInputFiles(prev => prev.filter((_, i) => i !== idx));
    setResult(null);
  };

  const handleAddBlacklist = (files) => {
    if (files.length > 0) {
      setBlacklistFile(files[0]);
      setResult(null);
    }
  };

  const handleRemoveBlacklist = () => {
    setBlacklistFile(null);
    setResult(null);
  };

  const handleProcess = async () => {
    setCurrentStep(3); // Jump to processing step
    try {
      const res = await process(inputFiles, blacklistFile, brand);
      setResult(res);
      setCurrentStep(4); // Finished, go to results
    } catch (err) {
      console.error(err);
      setCurrentStep(2); // Go back to dropzone on error
    }
  };

  const handleRestart = () => {
    setBrand('');
    setInputFiles([]);
    setBlacklistFile(null);
    setResult(null);
    setCurrentStep(1);
  };

  const steps = [
    { number: 1, name: 'Campaña', desc: 'Elegir marca' },
    { number: 2, name: 'Archivos', desc: 'Bases de datos' },
    { number: 3, name: 'Procesamiento', desc: 'Limpieza y Filtro' },
    { number: 4, name: 'Resultados', desc: 'Descargar ZIP' }
  ];

  return (
    <div className="min-h-screen pb-20 relative overflow-hidden bg-slate-950">
      
      {/* Background Ambient Glow Spots */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full glow-spot-emerald pointer-events-none"></div>
      <div className="absolute bottom-[20%] right-[-10%] w-[600px] h-[600px] rounded-full glow-spot-cyan pointer-events-none"></div>
      
      {/* Header Corporativo */}
      <header className="border-b border-slate-800/60 bg-slate-950/70 backdrop-blur-md sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-emerald-500/10 p-2 rounded-xl border border-emerald-500/20">
              <Database className="w-5 h-5 text-emerald-400" />
            </div>
            <span className="font-extrabold text-lg text-slate-100 tracking-tight font-display">
              ColLeads <span className="text-emerald-400">Optimizer</span>
            </span>
          </div>

          <div className="hidden sm:flex items-center space-x-2 text-xs font-semibold text-slate-400">
            <span className="px-2 py-1 bg-slate-900 border border-slate-800 rounded-lg text-slate-300 font-mono">v1.2.0</span>
            <span className="px-2 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 uppercase tracking-wide">E.164 Engine</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 relative z-10">
        
        {/* Banner principal */}
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
          <h1 className="text-4xl sm:text-5xl font-black text-slate-100 tracking-tight font-display">
            Optimiza tus Leads en <span className="text-shine">Segundos</span>
          </h1>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
            Sanitización, validación geográfica E.164 y exclusión por lista negra en tiempo real dentro de tu navegador.
          </p>
        </div>

        {/* Wizard Stepper Progress Bar */}
        <div className="max-w-4xl mx-auto mb-12 bg-slate-900/40 border border-slate-800/80 rounded-2xl p-6 backdrop-blur-md">
          <div className="grid grid-cols-4 gap-2 relative">
            {steps.map((s, idx) => {
              const isActive = currentStep === s.number;
              const isCompleted = currentStep > s.number;
              
              return (
                <div key={s.number} className="flex flex-col items-center relative text-center group">
                  <div className={`flex items-center justify-center w-9 h-9 rounded-xl font-bold text-xs border transition-all duration-300 ${
                    isActive 
                      ? 'bg-emerald-600 border-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.3)] scale-110'
                      : isCompleted 
                        ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-400'
                        : 'bg-slate-950 border-slate-800 text-slate-500'
                  }`}>
                    {s.number}
                  </div>
                  
                  <span className={`text-xs font-bold mt-2.5 transition-colors ${
                    isActive ? 'text-slate-100' : isCompleted ? 'text-emerald-400/80' : 'text-slate-500'
                  }`}>
                    {s.name}
                  </span>
                  
                  <span className="hidden md:inline text-[10px] text-slate-500/80 mt-0.5">
                    {s.desc}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Wizard Step Panels */}
        <div className="max-w-4xl mx-auto min-h-[300px]">
          
          {/* STEP 1: Brand Selection */}
          {currentStep === 1 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <BrandSelector selected={brand} onSelect={setBrand} />
              
              <div className="flex justify-end pt-4 border-t border-slate-900">
                <button
                  disabled={!brand}
                  onClick={() => setCurrentStep(2)}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-bold text-sm transition-all duration-300 ${
                    brand 
                      ? 'bg-slate-800 hover:bg-slate-700 text-slate-100 hover:border-slate-500 border border-slate-700' 
                      : 'bg-slate-900 text-slate-600 border border-slate-900 cursor-not-allowed'
                  }`}
                >
                  <span>Siguiente paso</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: File Upload */}
          {currentStep === 2 && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-300">
              <div className="space-y-6">
                <div className="flex items-center space-x-2">
                  <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">2</span>
                  <h2 className="text-xl font-semibold text-slate-100">Carga tus bases de datos</h2>
                </div>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
                  <FileDropzone 
                    id="input-files"
                    title="Archivos de Leads (Requerido)"
                    description="Carga tus archivos .csv o Excel crudos a optimizar."
                    multiple={true}
                    accept=".csv,.xlsx,.xls"
                    files={inputFiles}
                    onAdd={handleAddInputFiles}
                    onRemove={handleRemoveInputFile}
                  />
                  <FileDropzone 
                    id="blacklist-file"
                    title="Lista Negra (Opcional)"
                    description="Registros a excluir en formato .csv."
                    multiple={false}
                    accept=".csv"
                    files={blacklistFile ? [blacklistFile] : []}
                    onAdd={handleAddBlacklist}
                    onRemove={handleRemoveBlacklist}
                  />
                </div>
              </div>

              {error && (
                <div className="p-4 bg-red-900/30 border border-red-500/30 rounded-xl text-red-200 text-center flex items-center justify-center space-x-2">
                  <ShieldAlert className="w-5 h-5 text-red-400" />
                  <span className="text-sm font-medium">{error}</span>
                </div>
              )}

              <div className="flex items-center justify-between pt-6 border-t border-slate-900">
                <button
                  onClick={() => setCurrentStep(1)}
                  className="flex items-center space-x-2 px-5 py-3 rounded-xl font-semibold text-sm border border-slate-800 bg-slate-950 text-slate-400 hover:text-slate-300 hover:border-slate-700 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Atrás</span>
                </button>

                <ProcessingButton 
                  disabled={inputFiles.length === 0} 
                  isProcessing={isProcessing} 
                  progress={progress} 
                  onClick={handleProcess} 
                />
              </div>
            </div>
          )}

          {/* STEP 3: Processing Console */}
          {currentStep === 3 && (
            <ProcessingButton 
              disabled={true} 
              isProcessing={true} 
              progress={progress} 
              onClick={() => {}} 
            />
          )}

          {/* STEP 4: Results Dashboard */}
          {currentStep === 4 && result && (
            <ResultsPanel 
              result={result} 
              brand={brand} 
              sourceFileNames={inputFiles.map(f => f.name)} 
              onRestart={handleRestart}
            />
          )}

        </div>
      </main>

      {/* Cinematic Glassmorphic Watermark Footer */}
      <footer className="mt-20 border-t border-slate-900 bg-slate-950/40 backdrop-blur-md py-8 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-2 text-xs text-slate-500 font-semibold uppercase tracking-wider">
            <span>© 2026 ColLeads Optimizer</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            <span>All rights reserved</span>
          </div>

          <div className="flex items-center space-x-4">
            <a 
              href="https://github.com/edav404" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-900/50 hover:bg-slate-800/80 border border-slate-800/80 hover:border-slate-700/60 text-slate-400 hover:text-slate-200 transition-all duration-300 shadow-sm"
            >
              <Github className="w-4 h-4 text-emerald-400/80 hover:text-emerald-400 transition-colors" />
              <span className="text-xs font-bold font-display">@edav404</span>
            </a>
            
            <a 
              href="https://edav.com.co" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-slate-900/50 hover:bg-slate-800/80 border border-slate-800/80 hover:border-slate-700/60 text-slate-400 hover:text-slate-200 transition-all duration-300 shadow-sm"
            >
              <Globe className="w-4 h-4 text-emerald-400/80 hover:text-emerald-400 transition-colors" />
              <span className="text-xs font-bold font-display">edav.com.co</span>
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
