import React, { useState, useEffect, useRef } from 'react';
import { Mic, Send, MicOff, Loader2 } from 'lucide-react';

interface InputAreaProps {
  onSendMessage: (text: string) => void;
  isLoading: boolean;
}

const InputArea: React.FC<InputAreaProps> = ({ onSendMessage, isLoading }) => {
  const [inputText, setInputText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Initialize Web Speech API
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'zh-CN'; // Default to Chinese, but it often detects English mixed in

      recognitionRef.current.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        
        if (finalTranscript) {
             setInputText((prev) => {
                // Determine if we need a space (simple heuristic)
                const needsSpace = prev.length > 0 && !prev.endsWith(' ') && /^[a-zA-Z]/.test(finalTranscript);
                return prev + (needsSpace ? ' ' : '') + finalTranscript;
             });
        }
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
      };
    }
  }, []);

  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Your browser does not support speech recognition. Please try Chrome.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      setInputText(''); // Clear previous input on new recording
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  const handleSend = () => {
    if (inputText.trim()) {
      onSendMessage(inputText);
      setInputText('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto p-4">
      <div className="relative flex items-end gap-2 bg-gray-800 p-2 rounded-2xl shadow-xl border border-gray-700">
        <button
          onClick={toggleListening}
          className={`p-3 rounded-full transition-all duration-300 flex-shrink-0 ${
            isListening 
              ? 'bg-red-500 hover:bg-red-600 animate-pulse text-white' 
              : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
          }`}
          title={isListening ? "Stop Listening" : "Start Voice Input"}
          disabled={isLoading}
        >
          {isListening ? <MicOff size={24} /> : <Mic size={24} />}
        </button>

        <textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isListening ? "Listening..." : "Type a message or use voice..."}
          className="w-full bg-transparent text-white placeholder-gray-500 p-3 outline-none resize-none max-h-32 min-h-[50px] overflow-y-auto"
          rows={1}
          disabled={isLoading || isListening}
        />

        <button
          onClick={handleSend}
          disabled={!inputText.trim() || isLoading}
          className={`p-3 rounded-full transition-all duration-300 flex-shrink-0 ${
            inputText.trim() && !isLoading
              ? 'bg-blue-600 hover:bg-blue-500 text-white'
              : 'bg-gray-700 text-gray-500 cursor-not-allowed'
          }`}
        >
          {isLoading ? <Loader2 size={24} className="animate-spin" /> : <Send size={24} />}
        </button>
      </div>
      {isListening && (
        <p className="text-xs text-center text-gray-400 mt-2">
          Speak now. Tap the mic again to stop.
        </p>
      )}
    </div>
  );
};

export default InputArea;