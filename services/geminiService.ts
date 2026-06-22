
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { TriviaQuestion } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

/**
 * Generates a set of trivia questions using Gemini 3 with Search Grounding.
 */
export async function fetchTriviaQuestions(category: string, language: string = 'English'): Promise<TriviaQuestion[]> {
  const count = 5;
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate ${count} interesting and unique trivia questions about "${category}". 
    Use Google Search to ensure the facts are accurate and include a fun fact for each.
    The questions, answers, and fun facts MUST be entirely in ${language}.
    Format the output as a valid JSON array of objects.`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            correctAnswer: { type: Type.STRING },
            difficulty: { type: Type.STRING, enum: ['easy', 'medium', 'hard'] },
            category: { type: Type.STRING },
            funFact: { type: Type.STRING },
          },
          required: ['question', 'correctAnswer', 'difficulty', 'category', 'funFact'],
        }
      }
    }
  });

  try {
    const questions = JSON.parse(response.text || '[]');
    // Add sources if available from grounding metadata
    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map(chunk => ({
      title: chunk.web?.title || 'Source',
      uri: chunk.web?.uri || '#'
    })) || [];
    
    return questions.map((q: any) => ({ ...q, sources }));
  } catch (e) {
    console.error("Failed to parse trivia questions", e);
    return [];
  }
}

/**
 * Utility to decode base64 audio to PCM for playback.
 */
export function decodeBase64(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1,
): Promise<AudioBuffer> {
  // Ensure the byte length is a multiple of 2 for Int16Array
  let safeData = data;
  if (data.length % 2 !== 0) {
    safeData = new Uint8Array(data.length - 1);
    safeData.set(data.subarray(0, data.length - 1));
  }
  const dataInt16 = new Int16Array(safeData.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export function encodePCM(data: Float32Array): string {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  let binary = '';
  const bytes = new Uint8Array(int16.buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}
