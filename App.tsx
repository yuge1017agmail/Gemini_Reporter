import React, { useState, useEffect, useRef } from 'react';
import { generateTextResponse, generateSpeechFromText } from './services/geminiService';
import { ChatMessage, MessageRole } from './types';
import InputArea from './components/InputArea';
import ChatMessageBubble from './components/ChatMessageBubble';
import { Sparkles, MessageSquare } from 'lucide-react';

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (text: string) => {
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: MessageRole.USER,
      text: text,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      // 1. Generate Text Response
      // Prepare history for context
      const history = messages.map(m => ({
        role: m.role === MessageRole.USER ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));

      const responseText = await generateTextResponse(text, history);

      const botMessageId = (Date.now() + 1).toString();
      const botMessage: ChatMessage = {
        id: botMessageId,
        role: MessageRole.ASSISTANT,
        text: responseText,
        isLoadingAudio: true, // Start showing loading state for audio immediately
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, botMessage]);
      setLoading(false); // Text is done, allow user to input again if they want, though audio is processing

      // 2. Generate Speech Response (in background)
      try {
        const audioBuffer = await generateSpeechFromText(responseText);
        
        setMessages((prev) => 
          prev.map((msg) => 
            msg.id === botMessageId 
              ? { ...msg, audioBuffer, isLoadingAudio: false } 
              : msg
          )
        );
      } catch (audioError) {
        console.error("Failed to generate audio", audioError);
        setMessages((prev) => 
          prev.map((msg) => 
            msg.id === botMessageId 
              ? { ...msg, isLoadingAudio: false } // Just stop loading indicator
              : msg
          )
        );
      }

    } catch (error) {
      console.error("Error in chat flow:", error);
      const errorMessage: ChatMessage = {
        id: Date.now().toString(),
        role: MessageRole.ASSISTANT,
        text: "Sorry, I encountered an error. Please try again.",
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMessage]);
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-950 text-gray-100 font-sans">
      {/* Header */}
      <header className="flex-shrink-0 bg-gray-900/50 backdrop-blur-md border-b border-gray-800 p-4 flex items-center justify-center relative z-10">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-tr from-indigo-500 to-purple-600 p-2 rounded-xl shadow-lg shadow-purple-900/20">
            <Sparkles className="text-white" size={24} />
          </div>
          <div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
              Gemini Immersive
            </h1>
            <p className="text-xs text-gray-500">Voice-enabled Bilingual Chat</p>
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6 scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent">
        <div className="max-w-3xl mx-auto flex flex-col min-h-full justify-end">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center text-gray-600 py-20 opacity-60">
              <MessageSquare size={48} className="mb-4 text-gray-700" />
              <p className="text-lg">Start speaking or typing to chat with Gemini.</p>
              <p className="text-sm mt-2">Try saying: "你好" or "Tell me a story"</p>
            </div>
          ) : (
            messages.map((msg) => (
              <ChatMessageBubble key={msg.id} message={msg} />
            ))
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="flex-shrink-0 bg-gray-900/80 backdrop-blur-xl border-t border-gray-800/50 pb-6 pt-2 z-20">
        <InputArea onSendMessage={handleSendMessage} isLoading={loading} />
      </footer>
    </div>
  );
};

export default App;