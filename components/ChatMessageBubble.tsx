import React, { useEffect, useRef, useState } from 'react';
import { MessageRole, ChatMessage } from '../types';
import { Play, Pause, Volume2, User, Bot, Loader2 } from 'lucide-react';
import { getAudioContext } from '../utils/audioUtils';

interface ChatMessageBubbleProps {
  message: ChatMessage;
}

const ChatMessageBubble: React.FC<ChatMessageBubbleProps> = ({ message }) => {
  const isUser = message.role === MessageRole.USER;
  const [isPlaying, setIsPlaying] = useState(false);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);

  // Stop audio when component unmounts or message changes
  useEffect(() => {
    return () => {
      stopAudio();
    };
  }, [message.id]);

  const playAudio = () => {
    if (!message.audioBuffer) return;

    const ctx = getAudioContext();
    // Stop any currently playing instance
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.stop();
      } catch (e) {
        // Ignore errors if already stopped
      }
    }

    const source = ctx.createBufferSource();
    source.buffer = message.audioBuffer;
    source.connect(ctx.destination);
    
    source.onended = () => {
      setIsPlaying(false);
      audioSourceRef.current = null;
    };

    source.start();
    audioSourceRef.current = source;
    setIsPlaying(true);
  };

  const stopAudio = () => {
    if (audioSourceRef.current) {
      try {
        audioSourceRef.current.stop();
      } catch (e) {
        // ignore
      }
      audioSourceRef.current = null;
    }
    setIsPlaying(false);
  };

  const toggleAudio = () => {
    if (isPlaying) {
      stopAudio();
    } else {
      playAudio();
    }
  };

  // Auto-play when audio buffer becomes available for the first time
  useEffect(() => {
    if (message.role === MessageRole.ASSISTANT && message.audioBuffer && !message.isAudioPlaying) {
      // Small delay to ensure UI is ready
      const timer = setTimeout(() => {
         playAudio();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [message.audioBuffer]);


  return (
    <div className={`flex w-full mb-6 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex max-w-[85%] md:max-w-[70%] gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
          isUser ? 'bg-indigo-600' : 'bg-emerald-600'
        }`}>
          {isUser ? <User size={20} /> : <Bot size={20} />}
        </div>

        {/* Bubble */}
        <div className={`flex flex-col gap-2`}>
           <div className={`p-4 rounded-2xl shadow-md text-base leading-relaxed whitespace-pre-wrap ${
            isUser 
              ? 'bg-indigo-600 text-white rounded-tr-none' 
              : 'bg-gray-800 text-gray-100 border border-gray-700 rounded-tl-none'
          }`}>
            {message.text}
          </div>

          {/* Audio Controls for Assistant */}
          {!isUser && (
            <div className="flex items-center gap-2">
              {message.isLoadingAudio ? (
                <div className="flex items-center gap-2 text-xs text-gray-400 bg-gray-800/50 px-3 py-1 rounded-full border border-gray-700/50">
                  <Loader2 size={12} className="animate-spin" />
                  <span>Generating voice...</span>
                </div>
              ) : message.audioBuffer ? (
                <button
                  onClick={toggleAudio}
                  className="flex items-center gap-2 text-xs font-medium bg-gray-800 hover:bg-gray-700 text-emerald-400 border border-emerald-900/30 px-3 py-1.5 rounded-full transition-colors"
                >
                  {isPlaying ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
                  {isPlaying ? "Stop" : "Replay"}
                </button>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ChatMessageBubble;