import React, { useState, useEffect, useRef } from 'react';
import { INITIAL_TREE } from './constants';
import { TreeNode, ChatMessage } from './types';
import { analyzeNavigation, generateGeneralResponse } from './services/geminiService';
import TreeVisualizer from './components/TreeVisualizer';
import ChatMessageItem from './components/ChatMessageItem';
import CodeViewer from './components/CodeViewer';
import { v4 as uuidv4 } from 'uuid';

// Simple UUID generator fallback
const generateId = () => Math.random().toString(36).substring(2, 15);

const App: React.FC = () => {
  const [currentNode, setCurrentNode] = useState<TreeNode>(INITIAL_TREE);
  const [pathHistory, setPathHistory] = useState<string[]>([INITIAL_TREE.id]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Initialize chat with the root node question
  useEffect(() => {
    if (messages.length === 0) {
      const initialMsg: ChatMessage = {
        id: generateId(),
        role: 'bot',
        content: INITIAL_TREE.text,
        timestamp: Date.now()
      };
      setMessages([initialMsg]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    const newUserMsg: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: userText,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, newUserMsg]);
    setInput('');
    setIsLoading(true);

    try {
      // 1. Analyze Intent using Gemini against the binary tree structure
      const navResult = await analyzeNavigation(userText, currentNode);

      // 2. Process Navigation
      let nextNode: TreeNode | undefined;
      let botText = navResult.botResponse;

      if (navResult.direction === 'left' && currentNode.left) {
        nextNode = currentNode.left;
      } else if (navResult.direction === 'right' && currentNode.right) {
        nextNode = currentNode.right;
      }

      // 3. Update State
      if (nextNode) {
        setCurrentNode(nextNode);
        setPathHistory(prev => [...prev, nextNode!.id]);
        
        // If the next node has a question (text), append it to the bot's response from Gemini
        // to keep the flow moving.
        if (!nextNode.isLeaf) {
           // Optional: Add a slight delay or combine messages
           botText += `\n\n${nextNode.text}`; 
        } else {
           // It is a leaf, append the final advice from the tree
           botText += `\n\n${nextNode.text}`;
        }
      } else if (navResult.direction === 'stay' && currentNode.isLeaf) {
          // If we are at a leaf and user keeps talking, just use general chat
           const context = messages.map(m => `${m.role}: ${m.content}`);
           botText = await generateGeneralResponse(context, userText);
      }

      const newBotMsg: ChatMessage = {
        id: generateId(),
        role: 'bot',
        content: botText,
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, newBotMsg]);

    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, {
        id: generateId(),
        role: 'bot',
        content: "Hubo un error de conexión. Por favor intenta de nuevo.",
        timestamp: Date.now()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setCurrentNode(INITIAL_TREE);
    setPathHistory([INITIAL_TREE.id]);
    setMessages([{
      id: generateId(),
      role: 'bot',
      content: INITIAL_TREE.text,
      timestamp: Date.now()
    }]);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col md:flex-row overflow-hidden">
      {/* Code Viewer Modal */}
      <CodeViewer isOpen={showCode} onClose={() => setShowCode(false)} />

      {/* Left Panel: Tree Visualization */}
      <div className="w-full md:w-1/2 lg:w-3/5 h-[40vh] md:h-screen p-4 flex flex-col border-b md:border-b-0 md:border-r border-slate-800 bg-slate-900/50">
        <div className="mb-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
              ArboBot AI
            </h1>
            <p className="text-slate-400 text-xs mt-1">
              Navegación Semántica en Árbol Binario
            </p>
          </div>
          <div className="flex gap-2">
             <button 
              onClick={() => setShowCode(true)}
              className="px-3 py-1.5 text-xs bg-blue-600 hover:bg-blue-500 border border-blue-500 hover:border-blue-400 rounded-md transition-colors text-white flex items-center gap-1 font-medium shadow-lg shadow-blue-900/30"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>
              Ver Código
            </button>
            <button 
              onClick={handleReset}
              className="px-3 py-1.5 text-xs bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-md transition-colors text-slate-300"
            >
              Reiniciar
            </button>
          </div>
        </div>
        <div className="flex-1 relative rounded-xl overflow-hidden shadow-2xl border border-slate-800/50">
           <TreeVisualizer 
             root={INITIAL_TREE} 
             activeNodeId={currentNode.id}
             pathHistory={pathHistory}
           />
           {/* Legend Overlay */}
           <div className="absolute bottom-4 left-4 bg-slate-900/80 p-3 rounded-lg border border-slate-700 backdrop-blur text-xs space-y-2 pointer-events-none">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                <span className="text-slate-300">Nodo Activo</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-slate-800 border border-blue-600"></div>
                <span className="text-slate-300">Visitado</span>
              </div>
               <div className="flex items-center gap-2">
                <div className="w-8 h-0.5 bg-blue-500"></div>
                <span className="text-slate-300">Ruta AI</span>
              </div>
           </div>
        </div>
      </div>

      {/* Right Panel: Chat Interface */}
      <div className="w-full md:w-1/2 lg:w-2/5 h-[60vh] md:h-screen flex flex-col bg-slate-950 relative">
        
        {/* Chat Header */}
        <div className="p-4 border-b border-slate-800 bg-slate-900/80 backdrop-blur flex items-center justify-between">
           <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-blue-500/20">
               AI
             </div>
             <div>
               <h2 className="font-semibold text-slate-100">Asistente Inteligente</h2>
               <div className="flex items-center gap-1.5">
                 <div className={`w-2 h-2 rounded-full ${isLoading ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}`}></div>
                 <span className="text-xs text-slate-400">{isLoading ? 'Pensando...' : 'Esperando input'}</span>
               </div>
             </div>
           </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <ChatMessageItem key={msg.id} message={msg} />
          ))}
          {isLoading && (
            <div className="flex justify-start animate-fade-in">
               <div className="bg-slate-800 border border-slate-700 px-4 py-3 rounded-2xl rounded-bl-none">
                 <div className="flex gap-1">
                   <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{animationDelay: '0ms'}}></span>
                   <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></span>
                   <span className="w-2 h-2 bg-slate-500 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></span>
                 </div>
               </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-slate-900 border-t border-slate-800">
          <div className="relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Escribe tu respuesta..."
              disabled={isLoading}
              className="w-full bg-slate-950 text-slate-200 placeholder-slate-500 border border-slate-700 rounded-xl pl-4 pr-12 py-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all shadow-inner"
            />
            <button
              onClick={handleSendMessage}
              disabled={isLoading || !input.trim()}
              className="absolute right-2 p-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-lg transition-colors shadow-lg shadow-blue-900/20"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
                <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
              </svg>
            </button>
          </div>
          <p className="text-center text-[10px] text-slate-600 mt-2">
            Powered by Gemini 2.5 Flash & Binary Search Trees
          </p>
        </div>
      </div>
    </div>
  );
};

export default App;