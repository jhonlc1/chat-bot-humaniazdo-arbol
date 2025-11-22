export const PROJECT_SOURCES = [
  {
    name: 'index.tsx',
    content: `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

/**
 * ============================================================================
 * PUNTO DE ENTRADA (ENTRY POINT)
 * ============================================================================
 * Este archivo es el "interruptor de encendido" de la aplicación React.
 * Busca el elemento HTML con id 'root' e inyecta toda la aplicación (App) dentro.
 */

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);`
  },
  {
    name: 'constants.ts',
    content: `import { TreeNode } from './types';

/**
 * ============================================================================
 * ESTRUCTURA DE DATOS: ÁRBOL BINARIO (BINARY TREE)
 * ============================================================================
 * Este archivo define el "cerebro" estático del chatbot.
 * Utilizamos un Árbol Binario donde:
 * 1. Cada 'nodo' es una pregunta o estado de la conversación.
 * 2. 'left' (izquierda) representa una opción (ej. Opción A).
 * 3. 'right' (derecha) representa la alternativa (ej. Opción B).
 * 4. 'isLeaf' marca si hemos llegado a una conclusión final.
 */

export const INITIAL_TREE: TreeNode = {
  id: 'root',
  text: '¡Hola! Soy ArboBot. Para ayudarte mejor, necesito entender tu objetivo. ¿Estás buscando iniciar un nuevo proyecto de desarrollo o necesitas solucionar un problema existente?',
  shortLabel: 'Inicio',
  
  // RAMA IZQUIERDA: Desarrollo Nuevo
  left: {
    id: 'new-project',
    text: 'Excelente, un nuevo comienzo. ¿Te interesa más el desarrollo de aplicaciones Web o Móviles?',
    shortLabel: 'Nuevo Proyecto',
    // ... Sub-ramas anidadas recursivamente ...
    left: {
      id: 'web-dev',
      text: 'El mundo web es vasto. ¿Prefieres enfocarte en la interfaz visual (Frontend) o en la lógica del servidor (Backend)?',
      shortLabel: 'Web',
      left: {
        id: 'frontend',
        text: 'El Frontend es arte y código. ¿Prefieres un framework estructurado como Angular o una librería flexible como React?',
        shortLabel: 'Frontend',
        left: {
          id: 'angular',
          text: 'Angular es una opción robusta para empresas. Te recomiendo usar TypeScript estrictamente y estudiar RxJS.',
          shortLabel: 'Angular',
          isLeaf: true // Nodo final (Hoja)
        },
        right: {
          id: 'react',
          text: 'React es extremadamente popular y versátil. Te sugiero comenzar con Vite y Tailwind CSS para una gran experiencia.',
          shortLabel: 'React',
          isLeaf: true
        }
      },
      right: {
        id: 'backend',
        text: 'El motor de la aplicación. ¿Prefieres la velocidad de desarrollo de Node.js o la robustez de Python/Django?',
        shortLabel: 'Backend',
        left: {
          id: 'nodejs',
          text: 'Node.js es excelente para I/O intensivo. Express o NestJS son tus mejores aliados aquí.',
          shortLabel: 'Node.js',
          isLeaf: true
        },
        right: {
          id: 'python',
          text: 'Python es ideal si planeas integrar IA o análisis de datos en el futuro. Django o FastAPI son excelentes.',
          shortLabel: 'Python',
          isLeaf: true
        }
      }
    },
    right: {
      id: 'mobile-dev',
      text: 'Móvil es el futuro. ¿Quieres desarrollo nativo (Swift/Kotlin) o multiplataforma (Flutter/React Native)?',
      shortLabel: 'Móvil',
      left: {
        id: 'native',
        text: 'Nativo ofrece el mejor rendimiento. Si tienes recursos, ve por Swift para iOS y Kotlin para Android.',
        shortLabel: 'Nativo',
        isLeaf: true
      },
      right: {
        id: 'cross-platform',
        text: 'Multiplataforma ahorra tiempo. Flutter es excelente para UI consistente, React Native si vienes de la web.',
        shortLabel: 'Multiplat.',
        isLeaf: true
      }
    }
  },
  
  // RAMA DERECHA: Debugging / Solución de Problemas
  right: {
    id: 'debugging',
    text: 'Entiendo, vamos a arreglar eso. ¿Es un problema de rendimiento o un error funcional (crash/bug)?',
    shortLabel: 'Debugging',
    left: {
      id: 'performance',
      text: 'Los problemas de rendimiento son sutiles. ¿Es lentitud en la base de datos o en el renderizado del cliente?',
      shortLabel: 'Rendimiento',
      left: {
        id: 'db-perf',
        text: 'Revisa tus índices y consultas lentas. A veces un simple EXPLAIN ANALYZE salva el día.',
        shortLabel: 'Base de Datos',
        isLeaf: true
      },
      right: {
        id: 'client-perf',
        text: 'Usa el Profiler de tu navegador. Busca re-renders innecesarios o imágenes pesadas.',
        shortLabel: 'Cliente',
        isLeaf: true
      }
    },
    right: {
      id: 'bug-fix',
      text: 'Cazar bugs es nuestro trabajo. ¿El error es reproducible consistentemente o es intermitente?',
      shortLabel: 'Bug/Error',
      left: {
        id: 'reproducible',
        text: 'Si es reproducible, aísla el componente y crea un caso de prueba mínimo. La solución aparecerá pronto.',
        shortLabel: 'Consistente',
        isLeaf: true
      },
      right: {
        id: 'intermittent',
        text: 'Los errores intermitentes son difíciles (Race conditions?). Añade logs detallados y revisa la concurrencia.',
        shortLabel: 'Intermitente',
        isLeaf: true
      }
    }
  }
};`
  },
  {
    name: 'services/geminiService.ts',
    content: `import { GoogleGenAI, Type } from "@google/genai";
import { TreeNode, NavigationResult } from '../types';

/**
 * ============================================================================
 * INTEGRACIÓN IA: GEMINI API
 * ============================================================================
 * Este servicio actúa como el "traductor" entre el lenguaje natural del usuario
 * y la estructura rígida del Árbol Binario.
 */

const API_KEY = process.env.API_KEY;
const ai = new GoogleGenAI({ apiKey: API_KEY });

/**
 * Función Principal: analyzeNavigation
 * ------------------------------------
 * Analiza la intención del usuario para decidir si moverse a la izquierda o derecha.
 * 
 * @param userInput - Lo que escribió el usuario (ej. "Prefiero algo rápido como React")
 * @param currentNode - El nodo actual del árbol en el que estamos
 */
export const analyzeNavigation = async (
  userInput: string,
  currentNode: TreeNode
): Promise<NavigationResult> => {
  
  // Caso Base: Si no hay hijos (hoja), terminamos la navegación.
  if (!currentNode.left && !currentNode.right) {
    return {
      direction: 'stay',
      reasoning: 'Leaf node reached.',
      botResponse: 'Hemos llegado a una conclusión. ¿Te gustaría empezar de nuevo o profundizar más en este tema?'
    };
  }

  // Preparamos el contexto para la IA
  const leftOption = currentNode.left ? currentNode.left.shortLabel + " (" + currentNode.left.text + ")" : "N/A";
  const rightOption = currentNode.right ? currentNode.right.shortLabel + " (" + currentNode.right.text + ")" : "N/A";

  /**
   * PROMPT ENGINEERING
   * Le damos a Gemini:
   * 1. El rol (motor de navegación).
   * 2. El contexto actual (pregunta del nodo).
   * 3. Las dos opciones posibles (Izquierda vs Derecha).
   * 4. El input del usuario.
   * 
   * Le pedimos estrictamente un JSON con la dirección a tomar.
   */
  const prompt = \`
    You are the navigation engine for a binary decision tree chatbot.
    
    Current Context (The question the bot asked): "\${currentNode.text}"
    
    Option A (Left Branch): \${leftOption}
    Option B (Right Branch): \${rightOption}
    
    User Input: "\${userInput}"
    
    Task:
    1. Analyze if the user's input aligns more with Option A (Left) or Option B (Right).
    2. If the user is asking for clarification or talking about something unrelated, stay on the current node.
    3. Provide a short, natural conversational response acknowledging the choice or answering the question before moving.
    
    Output Schema:
    JSON with 'direction' ("left", "right", "stay"), 'reasoning' (short string), and 'botResponse' (string).
  \`;

  try {
    // Llamada a la API usando el modelo Gemini 2.5 Flash
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        // Definimos el esquema exacto de respuesta (Structured Output)
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            direction: { type: Type.STRING, enum: ['left', 'right', 'stay'] }, // La decisión clave
            reasoning: { type: Type.STRING }, // Explicación (para debug)
            botResponse: { type: Type.STRING } // Respuesta conversacional
          },
          required: ['direction', 'reasoning', 'botResponse']
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No response from Gemini");

    // Parseamos la respuesta JSON de la IA
    return JSON.parse(jsonText) as NavigationResult;

  } catch (error) {
    console.error("Gemini Error:", error);
    // Fallback: Si la IA falla, nos quedamos en el mismo lugar
    return {
      direction: 'stay',
      reasoning: 'Error in processing',
      botResponse: 'Lo siento, tuve un problema procesando eso. ¿Podrías intentar reformular tu respuesta?'
    };
  }
};

export const generateGeneralResponse = async (history: string[], userInput: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: \`You are a helpful expert assistant. Conversation history: \${history.join('\\n')}. User just said: \${userInput}. Reply naturally in Spanish. Keep it brief.\`
        });
        return response.text || "Lo siento, no puedo responder en este momento.";
    } catch (e) {
        return "Error de conexión con el cerebro AI.";
    }
}`
  },
  {
    name: 'App.tsx',
    content: `import React, { useState, useEffect, useRef } from 'react';
import { INITIAL_TREE } from './constants';
import { TreeNode, ChatMessage } from './types';
import { analyzeNavigation, generateGeneralResponse } from './services/geminiService';
import TreeVisualizer from './components/TreeVisualizer';
import ChatMessageItem from './components/ChatMessageItem';
import CodeViewer from './components/CodeViewer';
import { v4 as uuidv4 } from 'uuid';

const generateId = () => Math.random().toString(36).substring(2, 15);

/**
 * COMPONENTE PRINCIPAL (App)
 * Gestiona el estado de la aplicación y coordina la UI con la lógica.
 */
const App: React.FC = () => {
  // ESTADO 1: Puntero al nodo actual del árbol. Empieza en la raíz.
  const [currentNode, setCurrentNode] = useState<TreeNode>(INITIAL_TREE);
  
  // ESTADO 2: Historial de navegación (para visualización del camino recorrido).
  const [pathHistory, setPathHistory] = useState<string[]>([INITIAL_TREE.id]);
  
  // ESTADO 3: Historial del chat (mensajes de usuario y bot).
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Efecto Inicial: El bot saluda con el texto del nodo raíz.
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
  }, []);

  // Auto-scroll al final del chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  /**
   * Lógica de envío de mensaje
   */
  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;
    const userText = input.trim();
    
    // 1. Agregar mensaje del usuario a la UI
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
      // 2. Llamar a Gemini para decidir el siguiente paso en el árbol
      const navResult = await analyzeNavigation(userText, currentNode);
      let nextNode: TreeNode | undefined;
      let botText = navResult.botResponse;

      // 3. Actualizar el puntero del árbol según la decisión de la IA
      if (navResult.direction === 'left' && currentNode.left) {
          nextNode = currentNode.left;
      } else if (navResult.direction === 'right' && currentNode.right) {
          nextNode = currentNode.right;
      }

      // 4. Si hay un nuevo nodo, actualizamos estado
      if (nextNode) {
        setCurrentNode(nextNode); // Movemos el puntero
        setPathHistory(prev => [...prev, nextNode!.id]); // Guardamos el camino para el SVG
        
        // Concatenamos la respuesta natural + la siguiente pregunta del árbol
        if (!nextNode.isLeaf) {
           botText += \`\\n\\n\${nextNode.text}\`; 
        } else {
           botText += \`\\n\\n\${nextNode.text}\`;
        }
      } else if (navResult.direction === 'stay' && currentNode.isLeaf) {
           // Si ya terminamos el árbol, usamos chat general
           const context = messages.map(m => \`\${m.role}: \${m.content}\`);
           botText = await generateGeneralResponse(context, userText);
      }
      
      // 5. Agregar respuesta del bot a la UI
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

  // ... (Renderizado del componente) ...
  // El código de la UI se encuentra en el archivo real pero se omite aquí por brevedad en el snippet
  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col md:flex-row overflow-hidden">
      {/* Code Viewer Modal */}
      <CodeViewer isOpen={showCode} onClose={() => setShowCode(false)} />
      
      {/* ... Resto de la interfaz visual ... */}
      {/* Panel Izquierdo: Visualizador */}
      <div className="w-full md:w-1/2 lg:w-3/5 h-[40vh] md:h-screen p-4 flex flex-col border-b md:border-b-0 md:border-r border-slate-800 bg-slate-900/50">
         {/* Header con botón Ver Código */}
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
          
          {/* ... Tree Visualizer ... */}
          <div className="flex-1 relative rounded-xl overflow-hidden shadow-2xl border border-slate-800/50">
             <TreeVisualizer 
               root={INITIAL_TREE} 
               activeNodeId={currentNode.id}
               pathHistory={pathHistory}
             />
             {/* Legend ... */}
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

      {/* Panel Derecho: Chat */}
      <div className="w-full md:w-1/2 lg:w-2/5 h-[60vh] md:h-screen flex flex-col bg-slate-950 relative">
         {/* ... Chat UI ... */}
         <div className="p-4 border-b border-slate-800 bg-slate-900/80 backdrop-blur flex items-center justify-between">
           <div className="flex items-center gap-3">
             <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-blue-500/20">
               AI
             </div>
             <div>
               <h2 className="font-semibold text-slate-100">Asistente Inteligente</h2>
               <div className="flex items-center gap-1.5">
                 <div className={\`w-2 h-2 rounded-full \${isLoading ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'}\`}></div>
                 <span className="text-xs text-slate-400">{isLoading ? 'Pensando...' : 'Esperando input'}</span>
               </div>
             </div>
           </div>
        </div>

        {/* Messages */}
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

        {/* Input */}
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
export default App;`
  },
  {
    name: 'components/TreeVisualizer.tsx',
    content: `import React, { useEffect, useRef } from 'react';
import { TreeNode } from '../types';

/**
 * VISUALIZADOR RECURSIVO
 * Dibuja el árbol binario usando SVG y algoritmos recursivos.
 */

interface TreeVisualizerProps {
  root: TreeNode;
  activeNodeId: string;
  pathHistory: string[]; // Lista de IDs visitados para resaltar el camino
}

// Algoritmo para calcular coordenadas (X, Y) de cada nodo
const calculateNodePositions = (
  node: TreeNode, 
  level: number, 
  leftBound: number, 
  rightBound: number, 
  positions: Map<string, { x: number; y: number }>
) => {
  const x = (leftBound + rightBound) / 2; // Centro horizontal
  const y = level * 80 + 40; // Profundidad vertical
  positions.set(node.id, { x, y });
  
  // Recursión: Calcular posición de hijos
  if (node.left) calculateNodePositions(node.left, level + 1, leftBound, x, positions);
  if (node.right) calculateNodePositions(node.right, level + 1, x, rightBound, positions);
};

const TreeVisualizer: React.FC<TreeVisualizerProps> = ({ root, activeNodeId, pathHistory }) => {
  const positions = useRef(new Map<string, { x: number; y: number }>());
  const canvasWidth = 800;
  const canvasHeight = 600; 

  // Recalcular posiciones en cada render
  positions.current.clear();
  calculateNodePositions(root, 0, 0, canvasWidth, positions.current);

  // Renderizado Recursivo de Líneas (Aristas)
  const renderLinks = (node: TreeNode): React.ReactElement[] => {
    const links: React.ReactElement[] = [];
    const currentPos = positions.current.get(node.id);
    if (!currentPos) return [];

    const drawLink = (child: TreeNode) => {
      const childPos = positions.current.get(child.id);
      if (childPos) {
        // Determinar si esta conexión es parte del camino recorrido
        const nodeIndex = pathHistory.indexOf(node.id);
        const childIndex = pathHistory.indexOf(child.id);
        // Verificar secuencia directa en el historial
        const isTraversed = nodeIndex !== -1 && childIndex === nodeIndex + 1;

        links.push(
          <line
            key={\`\${node.id}-\${child.id}\`}
            x1={currentPos.x} y1={currentPos.y}
            x2={childPos.x} y2={childPos.y}
            stroke={isTraversed ? "#3b82f6" : "#334155"} // Azul si visitado, gris si no
            strokeWidth={isTraversed ? 3 : 1}
            className="transition-all duration-500"
          />
        );
        links.push(...renderLinks(child)); // Recursión
      }
    };
    if (node.left) drawLink(node.left);
    if (node.right) drawLink(node.right);
    return links;
  };

  // Renderizado Recursivo de Nodos (Círculos)
  const renderNodes = (node: TreeNode): React.ReactElement[] => {
    const elements: React.ReactElement[] = [];
    const pos = positions.current.get(node.id);
    if (pos) {
      const isActive = node.id === activeNodeId;
      const isVisited = pathHistory.includes(node.id);
      
      elements.push(
        <g key={node.id} className="transition-all duration-500">
          <circle
            cx={pos.x} cy={pos.y}
            r={isActive ? 20 : 14}
            fill={isActive ? "#3b82f6" : (isVisited ? "#1e293b" : "#0f172a")}
            stroke={isActive ? "#60a5fa" : (isVisited ? "#3b82f6" : "#475569")}
            strokeWidth={isActive ? 3 : 2}
            className="transition-all duration-300"
          />
          <text x={pos.x} y={pos.y + (isActive ? 35 : 30)} textAnchor="middle" 
                fill={isActive ? "#ffffff" : "#94a3b8"} 
                fontSize={isActive ? "12" : "10"}
                fontWeight={isActive ? "bold" : "normal"}
                className="pointer-events-none select-none">
            {node.shortLabel}
          </text>
        </g>
      );
      if (node.left) elements.push(...renderNodes(node.left));
      if (node.right) elements.push(...renderNodes(node.right));
    }
    return elements;
  };

  return (
    <div className="w-full h-full overflow-auto bg-slate-900 rounded-xl relative shadow-inner">
      <div className="absolute top-4 right-4 z-10 bg-slate-800/80 px-3 py-1 rounded-full text-xs text-slate-400 backdrop-blur-sm border border-slate-700">
        Estructura de Datos: Árbol Binario
      </div>
      <svg width={canvasWidth} height={canvasHeight} className="min-w-full min-h-full">
        {renderLinks(root)}
        {renderNodes(root)}
      </svg>
    </div>
  );
};
export default TreeVisualizer;`
  },
  {
    name: 'components/ChatMessageItem.tsx',
    content: `import React from 'react';
import { ChatMessage } from '../types';

interface Props {
  message: ChatMessage;
}

/**
 * COMPONENTE DE MENSAJE
 * Renderiza una burbuja de chat individual.
 */
const ChatMessageItem: React.FC<Props> = ({ message }) => {
  const isBot = message.role === 'bot';
  
  return (
    <div className={\`flex w-full \${isBot ? 'justify-start' : 'justify-end'} mb-4 animate-fade-in-up\`}>
      <div className={\`max-w-[80%] flex flex-col \${isBot ? 'items-start' : 'items-end'}\`}>
        <div
          className={\`px-4 py-3 rounded-2xl shadow-md text-sm leading-relaxed \${
            isBot
              ? 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
              : 'bg-blue-600 text-white rounded-br-none'
          }\`}
        >
          {message.content}
        </div>
        <span className="text-xs text-slate-500 mt-1 px-1">
          {isBot ? 'ArboBot' : 'Tú'}
        </span>
      </div>
    </div>
  );
};

export default ChatMessageItem;`
  },
  {
    name: 'types.ts',
    content: `export interface TreeNode {
  id: string;
  text: string; // La pregunta que hace el bot en este punto
  shortLabel: string; // Etiqueta corta para el gráfico visual
  left?: TreeNode; // Rama "Izquierda" (Opción A)
  right?: TreeNode; // Rama "Derecha" (Opción B)
  isLeaf?: boolean; // True si es una conclusión final
  data?: any;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'bot' | 'system';
  content: string;
  timestamp: number;
}

export interface NavigationResult {
  direction: 'left' | 'right' | 'stay'; // Decisión de la IA
  reasoning: string; // Por qué tomó esa decisión
  botResponse: string; // Qué debe decir el bot
}`
  },
  {
    name: 'components/CodeViewer.tsx',
    content: `import React, { useState } from 'react';
import { PROJECT_SOURCES } from '../sourceCode';

interface CodeViewerProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * VISOR DE CÓDIGO (MODO DOCENTE)
 * Permite leer y descargar el código fuente directamente desde la aplicación.
 */
const CodeViewer: React.FC<CodeViewerProps> = ({ isOpen, onClose }) => {
  const [activeFileIndex, setActiveFileIndex] = useState(0);

  if (!isOpen) return null;

  const activeFile = PROJECT_SOURCES[activeFileIndex];

  const handleDownload = () => {
    // Crea un único archivo de texto plano con todos los fuentes concatenados
    const header = "# Código Fuente del Proyecto ArboBot\\n# Generado para revisión docente\\n# Formato: Texto Plano Descomprimido\\n\\n";
    const content = PROJECT_SOURCES.map(f => 
      \`// ==========================================\\n// ARCHIVO: \${f.name}\\n// ==========================================\\n\${f.content}\\n\\n\`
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
        <div className="flex flex-1 overflow-hidden">
          <div className="w-1/4 bg-slate-900 border-r border-slate-700 overflow-y-auto">
            <div className="p-2 space-y-1">
              {PROJECT_SOURCES.map((file, index) => (
                <button
                  key={file.name}
                  onClick={() => setActiveFileIndex(index)}
                  className={\`w-full text-left px-3 py-2.5 rounded-lg text-sm font-mono transition-all duration-200 \${
                    index === activeFileIndex 
                      ? 'bg-blue-900/30 text-blue-300 border border-blue-800' 
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }\`}
                >
                  {file.name}
                </button>
              ))}
            </div>
          </div>
          <div className="w-3/4 bg-[#0d1117] overflow-auto custom-scrollbar relative">
             <div className="sticky top-0 left-0 right-0 bg-[#0d1117]/90 backdrop-blur border-b border-slate-800 px-4 py-2 flex items-center justify-between z-10">
                <span className="text-xs font-mono text-slate-500">{activeFile.name}</span>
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
export default CodeViewer;`
  },
  {
    name: 'metadata.json',
    content: `{
  "name": "ArboBot AI",
  "description": "Un chatbot inteligente que combina el poder de Gemini con estructuras de datos de árbol binario para la toma de decisiones estructurada.",
  "requestFramePermissions": []
}`
  },
  {
    name: 'index.html',
    content: `<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>ArboBot AI - Binary Tree Chatbot</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&display=swap" rel="stylesheet">
    <style>
      body {
        font-family: 'Inter', sans-serif;
        background-color: #0f172a; /* Slate 900 */
        color: #e2e8f0; /* Slate 200 */
      }
      /* Custom Scrollbar */
      ::-webkit-scrollbar {
        width: 8px;
        height: 8px;
      }
      ::-webkit-scrollbar-track {
        background: #1e293b; 
      }
      ::-webkit-scrollbar-thumb {
        background: #475569; 
        border-radius: 4px;
      }
      ::-webkit-scrollbar-thumb:hover {
        background: #64748b; 
      }
    </style>
  <script type="importmap">
{
  "imports": {
    "react/": "https://aistudiocdn.com/react@^19.2.0/",
    "react": "https://aistudiocdn.com/react@^19.2.0",
    "uuid": "https://aistudiocdn.com/uuid@^13.0.0",
    "@google/genai": "https://aistudiocdn.com/@google/genai@^1.30.0",
    "react-dom/": "https://aistudiocdn.com/react-dom@^19.2.0/"
  }
}
</script>
</head>
  <body>
    <div id="root"></div>
    <script type="module" src="/index.tsx"></script>
  </body>
</html>`
  }
];