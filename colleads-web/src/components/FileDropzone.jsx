import React, { useRef, useState } from 'react';
import { UploadCloud, X, FileSpreadsheet, FileText, CheckCircle2 } from 'lucide-react';

export function FileDropzone({ id, title, description, multiple, accept, files, onAdd, onRemove }) {
  const inputRef = useRef(null);
  const [isDragActive, setIsDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFiles = Array.from(e.dataTransfer.files).filter(file => {
        const ext = file.name.split('.').pop().toLowerCase();
        return accept.includes(ext);
      });
      if (droppedFiles.length > 0) {
        onAdd(multiple ? droppedFiles : [droppedFiles[0]]);
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      onAdd(Array.from(e.target.files));
      e.target.value = null; // Reset input
    }
  };

  const isBlacklist = !multiple;

  return (
    <div 
      className={`flex flex-col h-full rounded-2xl glass-panel p-6 shadow-xl relative transition-all duration-300 ${
        isDragActive 
          ? 'border-emerald-500 bg-emerald-950/20 shadow-[0_0_30px_rgba(16,185,129,0.1)]' 
          : 'hover:border-slate-700/60'
      }`}
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-semibold text-slate-100 font-display">{title}</h3>
          {description && <p className="text-xs text-slate-400 mt-1">{description}</p>}
        </div>
        {files.length > 0 && (
          <span className="flex items-center text-xs text-emerald-400 font-bold bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
            <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
            {files.length} {files.length === 1 ? 'Archivo' : 'Archivos'}
          </span>
        )}
      </div>
      
      <div 
        onClick={() => inputRef.current?.click()}
        className={`flex-grow flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-8 cursor-pointer transition-all duration-300 ${
          isDragActive 
            ? 'border-emerald-400 bg-emerald-900/10' 
            : 'border-slate-700 bg-slate-900/30 hover:bg-slate-900/50 hover:border-slate-500'
        }`}
      >
        <input 
          type="file" 
          id={id} 
          ref={inputRef}
          className="hidden" 
          multiple={multiple} 
          accept={accept} 
          onChange={handleFileChange}
        />
        <div className={`p-4 rounded-full bg-slate-950/50 mb-4 transition-transform duration-300 ${isDragActive ? 'scale-110' : ''}`}>
          <UploadCloud className="w-8 h-8 text-slate-400" />
        </div>
        
        <p className="text-sm text-slate-200 font-medium text-center">
          Arrastra tus archivos aquí o <span className="text-emerald-400 hover:text-emerald-300 underline font-semibold transition-colors">explora</span>
        </p>
        <p className="text-xs text-slate-500 mt-2 text-center">
          Extensiones soportadas: <span className="text-slate-400 font-mono">{accept}</span>
        </p>
      </div>

      {files.length > 0 && (
        <div className="mt-4 max-h-48 overflow-y-auto pr-1">
          <ul className="space-y-2">
            {files.map((file, idx) => {
              const ext = file.name.split('.').pop().toLowerCase();
              const isExcel = ['xlsx', 'xls'].includes(ext);

              return (
                <li 
                  key={`${file.name}-${idx}`} 
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-950/40 border border-slate-800 hover:border-slate-700/50 transition-all duration-300 animate-in fade-in zoom-in-95 duration-200"
                >
                  <div className="flex items-center space-x-3 overflow-hidden">
                    <div className={`p-2 rounded-lg ${isExcel ? 'bg-emerald-500/10 text-emerald-400' : 'bg-blue-500/10 text-blue-400'}`}>
                      {isExcel ? <FileSpreadsheet className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-xs text-slate-200 font-medium truncate" title={file.name}>{file.name}</p>
                      <p className="text-[10px] text-slate-500 font-medium font-mono">{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                  </div>
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      onRemove(idx);
                    }}
                    className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-red-400 transition-colors"
                    title="Eliminar"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
