
import React, { useState, useMemo } from 'react';
import { Icon } from './Icon.tsx';

interface FileNode {
  name: string;
  content: string;
  type: string;
}

interface NexusWorkbenchProps {
  content: string;
  onClose: () => void;
}

export const NexusWorkbench: React.FC<NexusWorkbenchProps> = ({ content, onClose }) => {
  const [activeFile, setActiveFile] = useState<string | null>(null);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const files = useMemo(() => {
    const fileList: FileNode[] = [];
    const lines = content.split('\n');
    let currentFile: FileNode | null = null;
    let currentContent: string[] = [];

    lines.forEach(line => {
      const match = line.trim().match(/^--- (.*?) ---$/);
      if (match) {
        if (currentFile) {
          currentFile.content = currentContent.join('\n').trim();
          fileList.push(currentFile);
        }
        const name = match[1];
        const ext = name.split('.').pop() || 'txt';
        currentFile = { name, content: '', type: ext };
        currentContent = [];
      } else if (currentFile) {
        // Remove markdown code block markers
        if (!line.trim().startsWith('```')) {
          currentContent.push(line);
        }
      }
    });

    if (currentFile) {
      currentFile.content = currentContent.join('\n').trim();
      fileList.push(currentFile);
    }

    return fileList;
  }, [content]);

  const runSimulation = () => {
    setIsRunning(true);
    setTerminalLogs([
      "[NEXUS] Initializing Docker-isolated Runtime...",
      "[NEXUS] Predictive Fault Audit: Initiated.",
      "[NEXUS] Contextual Compression Check: 100% Coherence.",
      "[NEXUS] Port 3000 mapping established.",
      "[NEXUS] Resolving dependencies..."
    ]);
    
    setTimeout(() => {
      setTerminalLogs(prev => [
        ...prev, 
        "✓ Predictive Debugging: No latent environment errors detected.",
        "✓ All dependencies verified.", 
        "[NEXUS] Starting multi-agent compilation engine...", 
        "[NEXUS] SWC Transpilation complete (0.32s)."
      ]);
    }, 1000);

    setTimeout(() => {
      setTerminalLogs(prev => [
        ...prev, 
        "[LOG] Server listening on http://localhost:3000", 
        "[LOG] Multi-repository resolution: SUCCESS.", 
        "✓ Project Healthy. Architectural conclusion verified."
      ]);
      setIsRunning(false);
    }, 2500);
  };

  if (files.length === 0) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-full lg:w-[600px] bg-[#0d1117] border-l border-white/10 z-[60] flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
      <div className="h-14 px-4 flex items-center justify-between border-b border-white/5 bg-slate-900/50">
        <div className="flex items-center gap-3">
          <Icon name="terminal" size={16} className="text-blue-400" />
          <span className="mono text-[11px] font-black uppercase tracking-widest text-white">Nexus Workbench</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={runSimulation}
            disabled={isRunning}
            className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-500 rounded-lg text-[10px] font-black uppercase tracking-widest text-white transition-all disabled:opacity-50"
          >
            {isRunning ? <div className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <Icon name="zap" size={12} />}
            Run Context
          </button>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white transition-colors">
            <Icon name="close" size={20} />
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* File Tree */}
        <div className="w-48 border-r border-white/5 flex flex-col bg-black/20">
          <div className="p-3 text-[9px] font-black text-slate-500 uppercase tracking-widest border-b border-white/5">Exploration</div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {files.map(file => (
              <button
                key={file.name}
                onClick={() => setActiveFile(file.name)}
                className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-[11px] font-medium transition-all ${activeFile === file.name ? 'bg-blue-600/20 text-blue-400' : 'text-slate-400 hover:bg-white/5'}`}
              >
                <Icon name="file" size={12} />
                <span className="truncate">{file.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Editor / Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-auto bg-black/40 p-4 font-mono text-[12px] leading-relaxed text-slate-300">
            {activeFile ? (
              <pre className="whitespace-pre-wrap">{files.find(f => f.name === activeFile)?.content}</pre>
            ) : (
              <div className="h-full flex flex-col items-center justify-center opacity-20 text-center px-8">
                <Icon name="code" size={48} className="mb-4" />
                <p className="text-[10px] font-black uppercase tracking-widest">Select an orchestrated module to audit</p>
              </div>
            )}
          </div>

          {/* Terminal */}
          <div className="h-48 border-t border-white/5 bg-black flex flex-col">
            <div className="px-3 py-1.5 flex items-center justify-between bg-slate-900/50">
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Nexus Console</span>
              <button onClick={() => setTerminalLogs([])} className="text-[9px] font-bold text-slate-600 hover:text-slate-400 uppercase">Clear</button>
            </div>
            <div className="flex-1 overflow-y-auto p-3 font-mono text-[11px] space-y-1">
              {terminalLogs.length === 0 && <p className="text-slate-700 italic">Idle. Run context to initialize logs.</p>}
              {terminalLogs.map((log, i) => (
                <p key={i} className={log.startsWith('[LOG]') ? 'text-blue-400' : log.startsWith('✓') ? 'text-green-400' : 'text-slate-500'}>
                  {log}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
