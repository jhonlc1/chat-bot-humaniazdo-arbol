export interface TreeNode {
  id: string;
  text: string; // The question or statement at this node
  shortLabel: string; // Label for the visual tree node (e.g., "Frontend")
  left?: TreeNode; // The "No" or "Option A" branch
  right?: TreeNode; // The "Yes" or "Option B" branch
  isLeaf?: boolean; // If true, this is a final conclusion
  data?: any; // Extra metadata
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'bot' | 'system';
  content: string;
  timestamp: number;
}

export interface NavigationResult {
  direction: 'left' | 'right' | 'stay';
  reasoning: string;
  botResponse: string;
}
