import React from 'react';
import { ShieldCheck, Flame, Compass, ChevronRight } from 'lucide-react';

export function BrandSelector({ selected, onSelect }) {
  const brands = [
    { 
      id: 'colombia-gh', 
      label: 'Green Holds Colombia', 
      country: 'Colombia',
      badge: '57', 
      desc: 'Formato: 10 dígitos, inicial 3. Soporta prefijo 57.',
      icon: ShieldCheck,
      color: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30'
    },
    { 
      id: 'colombia-fv', 
      label: 'Flora Vap Colombia', 
      country: 'Colombia',
      badge: '57', 
      desc: 'Formato: 10 dígitos, inicial 3. Soporta prefijo 57.',
      icon: Flame,
      color: 'from-orange-500/20 to-amber-500/10 border-orange-500/30'
    },
    { 
      id: 'mexico-gh', 
      label: 'Green Holds México', 
      country: 'México',
      badge: '52', 
      desc: 'Formato: 10 dígitos. Filtra prefijos 044 y 045 automáticamente.',
      icon: Compass,
      color: 'from-blue-500/20 to-indigo-500/10 border-blue-500/30'
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-2">
        <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">1</span>
        <h2 className="text-xl font-semibold text-slate-100">Selecciona la Campaña / Marca</h2>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {brands.map(b => {
          const Icon = b.icon;
          const isSelected = selected === b.id;
          
          return (
            <button
              key={b.id}
              onClick={() => onSelect(b.id)}
              className={`text-left relative rounded-2xl glass-panel glass-panel-hover p-6 overflow-hidden flex flex-col h-full justify-between transition-all duration-300 ${
                isSelected 
                  ? `bg-gradient-to-br ${b.color} scale-[1.02] shadow-[0_0_25px_rgba(16,185,129,0.15)] ring-1 ring-emerald-500/40`
                  : 'hover:border-slate-600'
              }`}
            >
              {isSelected && (
                <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-bl-full pointer-events-none flex items-center justify-center">
                  <div className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse mr-[-1rem] mt-[-1rem]"></div>
                </div>
              )}
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className={`p-3 rounded-xl ${isSelected ? 'bg-slate-950/40' : 'bg-slate-800'} text-slate-300 transition-colors`}>
                    <Icon className={`w-6 h-6 ${isSelected ? 'text-emerald-400' : 'text-slate-400'}`} />
                  </div>
                  <span className="text-xs px-2.5 py-1 rounded-full font-bold bg-slate-900 border border-slate-700/50 text-slate-400">
                    Prefijo +{b.badge}
                  </span>
                </div>
                
                <div className="space-y-1">
                  <h3 className="font-semibold text-lg text-slate-100 tracking-tight">{b.label}</h3>
                  <p className="text-xs text-slate-400 font-medium">{b.country}</p>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">{b.desc}</p>
              </div>

              <div className="flex items-center space-x-1 text-xs font-semibold mt-6 transition-transform group duration-300">
                <span className={isSelected ? 'text-emerald-400' : 'text-slate-400'}>
                  {isSelected ? 'Seleccionado' : 'Elegir Marca'}
                </span>
                <ChevronRight className={`w-3.5 h-3.5 ${isSelected ? 'text-emerald-400' : 'text-slate-500'}`} />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
