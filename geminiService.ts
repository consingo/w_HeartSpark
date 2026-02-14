
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { UserMode, Devotional } from "../types";

// Always use new GoogleGenAI({ apiKey: process.env.API_KEY })
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateStory = async (topic: string, mode: UserMode) => {
  const ai = getAI();
  const audience = mode === UserMode.KID ? "children (5-8)" : "teenagers (13-18)";
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Write a FAST-PACED biblical or moral story for ${audience} about ${topic}. 
    Provide it as JSON with fields: title, content (array of 3 short, punchy paragraphs), and moral/reflection. 
    Keep text brief to ensure rapid display.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          content: { type: Type.ARRAY, items: { type: Type.STRING } },
          moral: { type: Type.STRING }
        },
        required: ["title", "content", "moral"]
      }
    }
  });
  return JSON.parse(response.text);
};

export const generateDevotional = async (mode: UserMode): Promise<Devotional> => {
  const ai = getAI();
  const tone = mode === UserMode.KID ? "simple, encouraging, and fun for a young child" : "deep, reflective, and relatable for a teenager";
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate a daily devotional for a ${mode === UserMode.KID ? 'child' : 'teenager'}. 
    The tone should be ${tone}. 
    Include:
    1. A relevant Bible verse.
    2. Its reference (Book Chapter:Verse).
    3. A short, impactful reflection (2-3 sentences).
    4. A personal prayer prompt.
    Return only valid JSON.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          scripture: { type: Type.STRING },
          reference: { type: Type.STRING },
          reflection: { type: Type.STRING },
          prayerPrompt: { type: Type.STRING }
        },
        required: ["scripture", "reference", "reflection", "prayerPrompt"]
      }
    }
  });
  return JSON.parse(response.text);
};

export const generateIllustration = async (prompt: string, mode: UserMode) => {
  const ai = getAI();
  const style = mode === UserMode.KID ? "Kids book art" : "Modern digital art";
    
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: { parts: [{ text: `${style}: ${prompt}` }] },
    config: { imageConfig: { aspectRatio: "1:1" } }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  return 'https://picsum.photos/400/400';
};

export const generateQuiz = async (topic: string, mode: UserMode) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Generate exactly 30 challenging biblical or moral knowledge questions about ${topic} for ${mode} mode. 
    These should come from a massive pool of 2000+ potential questions.
    Ensure explanations are clear and helpful for character building.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING }, minItems: 4, maxItems: 4 },
                correctAnswer: { type: Type.INTEGER },
                explanation: { type: Type.STRING }
              },
              required: ["question", "options", "correctAnswer", "explanation"]
            },
            minItems: 30,
            maxItems: 30
          }
        },
        required: ["questions"]
      }
    }
  });
  return JSON.parse(response.text);
};

export const generateSermonAudio = async (text: string, mode: UserMode) => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash-preview-tts",
    contents: [{ parts: [{ text: `Encouraging message: ${text}` }] }],
    config: {
      responseModalities: [Modality.AUDIO],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: mode === UserMode.KID ? 'Kore' : 'Zephyr' },
        },
      },
    },
  });
  return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
};
