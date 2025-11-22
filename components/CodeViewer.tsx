import React, { useState } from 'react';
import { PROJECT_SOURCES } from '../sourceCode';

interface CodeViewerProps {
  isOpen: boolean;
  onClose: () => void;
}

const CodeViewer: React.FC<CodeViewerProps> = ({ isOpen, onClose }) => {
  const [activeFileIndex, setActiveFileIndex] = useState(0);

  if (!isOpen) return null;

  const activeFile = PROJECT_SOURCES[activeFileIndex];

  const handleDownload = () => {
    const header = "# Código Fuente del Proyecto ArboBot\n# Generado para revisión docente\n# Formato: Texto Plano Descomprimido\n\n";
    const content = PROJECT_SOURCES.map(f => 
      `// ==========================================\n// ARCHIVO: ${f.name}\n// ==========================================\n${f.content}\n\n`
    ).join('');
    
    const blob = new Blob([header + content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'arbobot_codigo_fuente.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="bg-slate-900 w-full max-w-5xl h-[85vh] rounded-2xl border border-slate-700 shadow-2xl flex flex-col overflow-hidden animate-fade-in-up">
        
        {/* Header */}
        <div className="bg-slate-800 p-4 border-b border-slate-700 flex justify-between items-center">
          <div>
            <h2 className="text-white font-bold text-lg">Explorador de Código Fuente</h2>
            <p className="text-slate-400 text-xs">Modo Docente: Revisa la lógica del Árbol Binario y la integración con Gemini</p>
          </div>
          <div className="flex gap-3">
             <button 
              onClick={handleDownload}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
              Descargar Todo (Texto Plano)
            </button>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar - File List */}
          <div className="w-1/4 bg-slate-900 border-r border-slate-700 overflow-y-auto">
            <div className="p-2 space-y-1">
              {PROJECT_SOURCES.map((file, index) => (
                <button
                  key={file.name}
                  onClick={() => setActiveFileIndex(index)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-mono transition-all duration-200 ${
                    index === activeFileIndex 
                      ? 'bg-blue-900/30 text-blue-300 border border-blue-800' 
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  {file.name}
                </button>
              ))}
            </div>
          </div>

          {/* Code Viewer */}
          <div className="w-3/4 bg-[#0d1117] overflow-auto custom-scrollbar relative">
             <div className="sticky top-0 left-0 right-0 bg-[#0d1117]/90 backdrop-blur border-b border-slate-800 px-4 py-2 flex items-center justify-between z-10">
                <span className="text-xs font-mono text-slate-500">{activeFile.name}</span>
                <span className="text-xs text-slate-600">Read Only</span>
             </div>
             <pre className="p-4 text-sm font-mono leading-relaxed text-slate-300 tab-4">
               <code>
                 {activeFile.content}
               </code>
             </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodeViewer;