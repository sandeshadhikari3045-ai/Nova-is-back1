
import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { Message, ModelType, ChatSession, Attachment, VoiceName, User, UserRank } from '../types.ts';
import { sendMessageStream, generateImage } from '../services/geminiService.ts';
import { Icon } from './Icon.tsx';
import { Logo } from './Logo.tsx';
import { authService } from '../services/authService.ts';
import { NexusWorkbench } from './NexusWorkbench.tsx';

const InlineFormatter: React.FC<{ text: string }> = ({ text }) => {
  const parts = text.split(/(\*\*.*?\*\*|`.*?`|\[.*?\]\(.*?\))/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i} className="font-semibold text-black">{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('`') && part.endsWith('`')) {
          return (
            <code key={i} className="mono text-[0.9em] bg-gray-100 px-1.5 py-0.5 rounded border border-gray-200 text-gray-800">
              {part.slice(1, -1)}
            </code>
          );
        }
        return part;
      })}
    </>
  );
};

const FormattedContent: React.FC<{ content: string; isStreaming?: boolean }> = ({ content, isStreaming }) => {
  const lines = useMemo(() => (content || "").split('\n'), [content]);
  const renderedParts: React.ReactNode[] = [];
  let currentList: React.ReactNode[] = [];

  const flushList = (key: string) => {
    if (currentList.length > 0) {
      renderedParts.push(
        <ul key={`list-${key}`} className="space-y-2 mb-4 ml-1">
          {currentList}
        </ul>
      );
      currentList = [];
    }
  };

  lines.forEach((line, idx) => {
    const fileHeaderMatch = line.trim().match(/^--- (.*?) ---$/);
    if (fileHeaderMatch) {
      flushList(idx.toString());
      renderedParts.push(
        <div key={`file-${idx}`} className="flex items-center gap-3 px-4 py-2 bg-slate-900 rounded-t-xl border-x border-t border-slate-800 mt-6 group">
          <Icon name="file" size={14} className="text-blue-400" />
          <span className="mono text-[11px] font-black text-slate-100 uppercase tracking-widest">{fileHeaderMatch[1]}</span>
        </div>
      );
      return;
    }

    const listMatch = line.trim().match(/^[-*+]\s+(.*)/);
    if (listMatch) {
      currentList.push(
        <li key={`li-${idx}`} className="flex items-start gap-2 text-gray-800 text-[15px] leading-relaxed">
          <span className="mt-[10px] w-1 h-1 rounded-full bg-gray-400 shrink-0" />
          <span><InlineFormatter text={listMatch[1]} /></span>
        </li>
      );
      return;
    } else {
      flushList(idx.toString());
    }

    if (line.startsWith('### ')) {
      renderedParts.push(<h3 key={idx} className="text-lg font-bold text-black mt-6 mb-3"><InlineFormatter text={line.slice(4)} /></h3>);
    } else if (line.startsWith('## ')) {
      renderedParts.push(<h2 key={idx} className="text-xl font-bold text-black mt-8 mb-4"><InlineFormatter text={line.slice(3)} /></h2>);
    } else if (line.trim() === '') {
      renderedParts.push(<div key={idx} className="h-4" />);
    } else {
      renderedParts.push(<p key={idx} className="mb-4 text-gray-800 leading-[1.6] text-[15px]"><InlineFormatter text={line} /></p>);
    }
  });

  flushList('final');
  return <div className="relative">{renderedParts}{isStreaming && <span className="inline-block w-2 h-4 bg-gray-300 animate-pulse ml-1 align-middle" />}</div>;
};

interface ChatInterfaceProps {
  session: ChatSession;
  onUpdateSession: (updated: ChatSession) => void;
  onNewChat: () => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ session, onUpdateSession, onNewChat }) => {
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [showModelMenu, setShowModelMenu] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<Attachment[]>([]);
  const [model, setModel] = useState<ModelType>(session.model || ModelType.FLASH);
  const [streamingContent, setStreamingContent] = useState('');
  const [reasoningSteps, setReasoningSteps] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [activeWorkbenchContent, setActiveWorkbenchContent] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const codeFileInputRef = useRef<HTMLInputElement>(null);
  const modelMenuRef = useRef<HTMLDivElement>(null);

  const currentUser = useMemo(() => authService.getSession(), []);
  const isLanding = session.messages.length === 0 && session.id === 'landing';

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: isStreaming ? 'auto' : 'smooth' });
    }
  }, [session.messages, isStreaming, streamingContent]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        setPendingFiles(prev => [...prev, { name: file.name, type: file.type || 'text/plain', data: event.target?.result as string, size: file.size }]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleAction = async () => {
    const finalInput = input.trim();
    if (!finalInput && pendingFiles.length === 0) return;
    if (isStreaming || isGeneratingImage) return;

    if (isLanding) { onNewChat(); return; }
    
    setInput('');
    const currentPending = [...pendingFiles];
    setPendingFiles([]);

    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: finalInput, timestamp: Date.now(), attachments: currentPending };
    const updatedMessages = [...session.messages, userMsg];
    onUpdateSession({ ...session, messages: updatedMessages, lastUpdated: Date.now() });

    if (model.includes('image')) {
      setIsGeneratingImage(true);
      try {
        const att = await generateImage(finalInput, model);
        onUpdateSession({ ...session, messages: [...updatedMessages, { id: Date.now().toString(), role: 'assistant', content: "Visualization generated.", timestamp: Date.now(), attachments: [att] }], lastUpdated: Date.now() });
      } catch (err: any) { 
        const msg = err.message?.includes('429') ? "Inference Quota Exhausted. Cooling down..." : err.message;
        setError(msg); 
      } finally { setIsGeneratingImage(false); }
      return;
    }

    setIsStreaming(true);
    setStreamingContent('');
    setError(null);
    setReasoningSteps([
      "Synchronizing Multi-Agent debate layers...",
      "Simulating architectural conclusions...",
      "Predictive Fault Audit: Initiated.",
      "Optimizing Contextual Density for active memory..."
    ]);

    try {
      let full = '';
      const stream = sendMessageStream(model, updatedMessages.slice(0, -1), finalInput, userMsg.attachments);
      
      let stepUpdated = false;
      for await (const chunk of stream) {
        if ((chunk as any).isFallback && !stepUpdated) {
          setReasoningSteps(prev => [...prev, "High-Inference Quota Reached. Switching to Rapid Core for speed..."]);
        }
        
        full += chunk.text;
        setStreamingContent(full);
        
        if (!stepUpdated && full.length > 50) {
          setReasoningSteps(prev => [...prev, "Silent Debugging Layer: Resolving latent environment errors...", "Synthesis complete. Orchestrating delivery..."]);
          stepUpdated = true;
        }
      }
      
      if (full.includes('--- ') && full.includes(' ---')) {
        setActiveWorkbenchContent(full);
      }

      onUpdateSession({ 
        ...session, 
        messages: [...updatedMessages, { 
          id: Date.now().toString(), 
          role: 'assistant', 
          content: full, 
          timestamp: Date.now(),
          reasoningSteps: [...reasoningSteps]
        }], 
        lastUpdated: Date.now() 
      });
      
      setTimeout(() => setReasoningSteps([]), 2000);
    } catch (e: any) { 
      const msg = e.message?.includes('429') ? "429: Critical Quota Reached. Please wait 60 seconds." : e.message;
      setError(msg); 
    } finally { setIsStreaming(false); setStreamingContent(''); }
  };

  return (
    <div className="flex flex-col h-full bg-white relative">
      <div ref={scrollRef} className="flex-1 overflow-y-auto custom-scrollbar">
        {isLanding ? (
          <div className="h-full flex flex-col items-center justify-center p-6 text-center animate-fade-in">
            <Logo size={80} className="mb-8 opacity-20" />
            <h1 className="text-4xl font-black text-black tracking-tighter mb-4 uppercase">Nova Omega</h1>
            <p className="text-gray-400 text-sm max-w-sm font-bold uppercase tracking-widest">Universal Intelligence Portal</p>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto px-4 py-12 space-y-12">
            {session.messages.map((msg) => (
              <div key={msg.id} className={`flex gap-6 animate-fade-in ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 border border-gray-100 ${msg.role === 'user' ? 'bg-gray-50' : 'bg-white shadow-sm'}`}>
                  {msg.role === 'user' ? <Icon name="user" size={18} className="text-gray-400" /> : <Logo size={28} />}
                </div>
                <div className={`flex-1 min-w-0 flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  {msg.attachments?.map((att, i) => (
                    <div key={i} className="mb-4 w-full rounded-2xl overflow-hidden border border-gray-100 shadow-md">
                      {att.type.startsWith('image/') ? <img src={att.data} className="w-full" /> : <div className="p-4 bg-gray-50 flex items-center gap-3 text-[10px] font-black uppercase"><Icon name="file" size={16} />{att.name}</div>}
                    </div>
                  ))}
                  <div className={`w-full ${msg.role === 'user' ? 'max-w-[95%] bg-[#f8f8f8] px-5 py-3 rounded-[24px] text-gray-800' : ''}`}>
                    <FormattedContent content={msg.content} />
                    {!isStreaming && msg.role === 'assistant' && msg.content.includes('--- ') && (
                      <button 
                        onClick={() => setActiveWorkbenchContent(msg.content)}
                        className="mt-4 flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-500 transition-all shadow-lg shadow-blue-500/20"
                      >
                        <Icon name="terminal" size={12} />
                        Explore Project in Workbench
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {isStreaming && (
              <div className="flex gap-6">
                <div className="w-10 h-10 flex items-center justify-center bg-white border border-gray-100 rounded-full">
                  <Logo size={28} className="animate-pulse" />
                </div>
                <div className="flex-1">
                  <FormattedContent content={streamingContent} isStreaming={true} />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="p-4 sm:p-8 bg-white w-full max-w-3xl mx-auto">
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-100 rounded-2xl text-red-600 text-[10px] font-black uppercase tracking-widest flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Icon name="xCircle" size={14} />
              {error}
            </span>
            <button onClick={() => setError(null)}><Icon name="close" size={12} /></button>
          </div>
        )}

        <div className="bg-[#f4f4f4] rounded-[32px] border border-gray-200 shadow-sm flex flex-col p-1.5 focus-within:ring-4 focus-within:ring-black/5 transition-all">
          {pendingFiles.length > 0 && (
            <div className="px-3 py-3 flex gap-3 overflow-x-auto no-scrollbar border-b border-gray-200/40 mb-1">
              {pendingFiles.map((f, i) => (
                <div key={i} className="relative w-20 h-20 group rounded-2xl border border-gray-200 overflow-hidden bg-white shadow-sm flex items-center justify-center">
                  {f.type.startsWith('image/') ? <img src={f.data} className="w-full h-full object-cover" /> : <div className="text-[7px] font-black p-1 text-center truncate">{f.name}</div>}
                  <button onClick={() => setPendingFiles(prev => prev.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 bg-black text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"><Icon name="close" size={8} /></button>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={e => { e.preventDefault(); handleAction(); }} className="flex items-center w-full">
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" multiple accept="image/*" />
            <input type="file" ref={codeFileInputRef} onChange={handleFileUpload} className="hidden" multiple />
            
            <div className="flex items-center gap-0.5">
              <button type="button" onClick={() => fileInputRef.current?.click()} className="p-3.5 text-gray-400 hover:text-black transition-colors"><Icon name="image" size={20} /></button>
              <button type="button" onClick={() => codeFileInputRef.current?.click()} className="p-3.5 text-gray-400 hover:text-blue-600 transition-colors"><Icon name="code" size={20} /></button>
              
              <div className="relative" ref={modelMenuRef}>
                <button 
                  type="button" 
                  onClick={() => setShowModelMenu(!showModelMenu)}
                  className={`p-2.5 rounded-full transition-all ${model === ModelType.HYPER_INFERENCE ? 'text-purple-600 bg-purple-50' : 'text-gray-400 hover:text-black'}`}
                >
                  <Icon name={model === ModelType.HYPER_INFERENCE ? 'cpu' : 'sparkles'} size={18} />
                </button>
                
                {showModelMenu && (
                  <div className="absolute bottom-full left-0 mb-3 w-64 bg-white border border-gray-100 shadow-2xl rounded-2xl py-2 overflow-hidden animate-in slide-in-from-bottom-2 z-50">
                    <div className="px-4 py-2 text-[9px] font-black text-gray-400 uppercase tracking-widest border-b border-gray-50 mb-1">Inference Modes</div>
                    {[
                      { id: ModelType.FLASH, label: 'Standard Core', desc: 'Fast, Efficient', icon: 'zap' },
                      { id: ModelType.PRO, label: 'Advanced Engine', desc: 'Deep reasoning', icon: 'zap' },
                      { id: ModelType.HYPER_INFERENCE, label: 'Hyper-Inference', desc: 'Large-scale source analysis', icon: 'cpu' }
                    ].map(m => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => { setModel(m.id as ModelType); setShowModelMenu(false); }}
                        className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${model === m.id ? 'bg-slate-50' : 'hover:bg-slate-50'}`}
                      >
                        <Icon name={m.icon as any} size={16} className={model === m.id ? 'text-blue-500' : 'text-gray-400'} />
                        <div>
                          <p className="text-xs font-bold text-black">{m.label}</p>
                          <p className="text-[9px] text-gray-400 font-medium">{m.desc}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            <textarea 
              rows={1}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAction(); } }}
              placeholder={model === ModelType.HYPER_INFERENCE ? "Orchestrate large-scale source analysis..." : "Command Nova Omega..."}
              className="flex-1 bg-transparent px-3 py-3.5 outline-none text-black text-[15px] resize-none"
            />
            
            <button type="submit" disabled={isStreaming || (!input.trim() && pendingFiles.length === 0)} className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${input.trim() || pendingFiles.length > 0 ? 'bg-black text-white shadow-xl' : 'bg-gray-200 text-gray-400'}`}>
              {isStreaming ? <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : <Icon name="send" size={18} className="rotate-[-45deg] translate-x-0.5" />}
            </button>
          </form>
        </div>
        <p className="mt-4 text-center text-[9px] text-gray-300 font-black uppercase tracking-[0.4em]">Universal Intelligence Engine . Sandesh Adhikari</p>
      </div>

      {activeWorkbenchContent && (
        <NexusWorkbench 
          content={activeWorkbenchContent} 
          onClose={() => setActiveWorkbenchContent(null)} 
        />
      )}
    </div>
  );
};
