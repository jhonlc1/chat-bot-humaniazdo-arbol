import React from 'react';
import { ChatMessage } from '../types';

interface Props {
  message: ChatMessage;
}

const ChatMessageItem: React.FC<Props> = ({ message }) => {
  const isBot = message.role === 'bot';
  
  return (
    <div className={`flex w-full ${isBot ? 'justify-start' : 'justify-end'} mb-4 animate-fade-in-up`}>
      <div className={`max-w-[80%] flex flex-col ${isBot ? 'items-start' : 'items-end'}`}>
        <div
          className={`px-4 py-3 rounded-2xl shadow-md text-sm leading-relaxed ${
            isBot
              ? 'bg-slate-800 text-slate-200 rounded-bl-none border border-slate-700'
              : 'bg-blue-600 text-white rounded-br-none'
          }`}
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

export default ChatMessageItem;
