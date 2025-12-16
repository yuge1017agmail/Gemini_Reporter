import { GoogleGenAI, Modality } from "@google/genai";
import { decodeBase64, decodeAudioData, getAudioContext } from "../utils/audioUtils";

// Initialize Gemini Client
// IMPORTANT: process.env.API_KEY is injected by the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const GENERATION_MODEL = 'gemini-2.5-flash';
const SPEECH_MODEL = 'gemini-2.5-flash-preview-tts';

/**
 * Generates a text response from Gemini.
 */
export async function generateTextResponse(prompt: string, history: { role: string; parts: { text: string }[] }[] = []): Promise<string> {
  try {
    // Transform history to Gemini format if needed, though simple chat usually manages its own context.
    // For this simple implementation, we'll send the prompt directly or use a chat session if we wanted state.
    // We will use a fresh generation for simplicity to avoid managing complex Chat object state serialization,
    // but pass previous context as a simple prompt chain if needed. 
    // Here we assume the UI handles history display and we just send the latest prompt with system instruction.
    
    // Construct a prompt that includes context if you wish, 
    // but for this snippet we'll stick to a direct request with system instruction.
    
    const response = await ai.models.generateContent({
      model: GENERATION_MODEL,
      contents: [
        ...history, 
        { role: 'user', parts: [{ text: prompt }] }
      ],
      config: {
        systemInstruction: "You are a friendly and empathetic AI assistant. You are chatting with a user via voice. Keep your responses concise, conversational, and warm. Respond in the same language as the user (Chinese or English). Do not use markdown formatting like bold or headers too heavily, as this is a voice chat.",
      }
    });

    return response.text || "Sorry, I couldn't generate a response.";
  } catch (error) {
    console.error("Error generating text:", error);
    throw error;
  }
}

/**
 * Generates speech from text using Gemini TTS.
 */
export async function generateSpeechFromText(text: string): Promise<AudioBuffer> {
  try {
    const response = await ai.models.generateContent({
      model: SPEECH_MODEL,
      contents: [{ parts: [{ text: text }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { 
              voiceName: 'Zephyr' // Options: Puck, Charon, Kore, Fenrir, Zephyr
            },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    
    if (!base64Audio) {
      throw new Error("No audio data received from Gemini.");
    }

    const audioCtx = getAudioContext();
    const rawBytes = decodeBase64(base64Audio);
    const audioBuffer = await decodeAudioData(rawBytes, audioCtx, 24000, 1);
    
    return audioBuffer;

  } catch (error) {
    console.error("Error generating speech:", error);
    throw error;
  }
}