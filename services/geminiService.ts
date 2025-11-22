import { GoogleGenAI, Type } from "@google/genai";
import { TreeNode, NavigationResult } from '../types';

const API_KEY = process.env.API_KEY;

// Initialize Gemini Client
// Note: In a production app, ensure the key is handled securely.
const ai = new GoogleGenAI({ apiKey: API_KEY });

/**
 * Analyzes the user's input against the current node's options to determine the path.
 */
export const analyzeNavigation = async (
  userInput: string,
  currentNode: TreeNode
): Promise<NavigationResult> => {
  if (!currentNode.left && !currentNode.right) {
    // Leaf node, just conversation
    return {
      direction: 'stay',
      reasoning: 'Leaf node reached.',
      botResponse: 'Hemos llegado a una conclusión. ¿Te gustaría empezar de nuevo o profundizar más en este tema?'
    };
  }

  const leftOption = currentNode.left ? currentNode.left.shortLabel + " (" + currentNode.left.text + ")" : "N/A";
  const rightOption = currentNode.right ? currentNode.right.shortLabel + " (" + currentNode.right.text + ")" : "N/A";

  const prompt = `
    You are the navigation engine for a binary decision tree chatbot.
    
    Current Context (The question the bot asked): "${currentNode.text}"
    
    Option A (Left Branch): ${leftOption}
    Option B (Right Branch): ${rightOption}
    
    User Input: "${userInput}"
    
    Task:
    1. Analyze if the user's input aligns more with Option A (Left) or Option B (Right).
    2. If the user is asking for clarification or talking about something unrelated, stay on the current node.
    3. Provide a short, natural conversational response acknowledging the choice or answering the question before moving.
    
    Output Schema:
    JSON with 'direction' ("left", "right", "stay"), 'reasoning' (short string), and 'botResponse' (string).
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            direction: { type: Type.STRING, enum: ['left', 'right', 'stay'] },
            reasoning: { type: Type.STRING },
            botResponse: { type: Type.STRING }
          },
          required: ['direction', 'reasoning', 'botResponse']
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No response from Gemini");

    return JSON.parse(jsonText) as NavigationResult;

  } catch (error) {
    console.error("Gemini Error:", error);
    // Fallback if AI fails
    return {
      direction: 'stay',
      reasoning: 'Error in processing',
      botResponse: 'Lo siento, tuve un problema procesando eso. ¿Podrías intentar reformular tu respuesta?'
    };
  }
};

/**
 * Generates a response for a leaf node or general chat if stuck.
 */
export const generateGeneralResponse = async (history: string[], userInput: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `You are a helpful expert assistant. Conversation history: ${history.join('\n')}. User just said: ${userInput}. Reply naturally in Spanish. Keep it brief.`
        });
        return response.text || "Lo siento, no puedo responder en este momento.";
    } catch (e) {
        return "Error de conexión con el cerebro AI.";
    }
}
