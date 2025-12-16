export enum MessageRole {
  USER = 'user',
  ASSISTANT = 'assistant',
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  text: string;
  isAudioPlaying?: boolean;
  audioBuffer?: AudioBuffer; // Decoded audio for playback
  isLoadingAudio?: boolean;
  timestamp: number;
}

export enum AppState {
  IDLE = 'idle',
  LISTENING = 'listening', // User is speaking (Web Speech API)
  PROCESSING_TEXT = 'processing_text', // Gemini generating text
  GENERATING_SPEECH = 'generating_speech', // Gemini generating speech
  PLAYING = 'playing', // Playing back response
}

export interface AudioConfig {
  sampleRate: number;
}