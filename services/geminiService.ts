
import { GoogleGenAI, Type, Modality } from "@google/genai";
// FIX: `ArtStyle` is an enum used as a value, so it was imported using a value import instead of `import type`.
import { type StoryGenerationResponse, Genre, ArtStyle } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const storyModel = 'gemini-2.5-pro';
const imageModel = 'gemini-2.5-flash-image';
const ttsModel = 'gemini-2.5-flash-preview-tts';

function getArtStylePrompt(style: ArtStyle): string {
  switch (style) {
    case ArtStyle.Cartoon:
      return 'in a dark, gritty cartoon style similar to modern animated horror series';
    case ArtStyle.Realistic:
      return 'in a photorealistic, cinematic horror style, high detail, dramatic lighting';
    case ArtStyle.Anime:
      return 'in a dark, atmospheric anime style, similar to classic horror anime, detailed characters and backgrounds';
    case ArtStyle.PixelArt:
      return 'in the style of a 16-bit SNES horror RPG, detailed pixel art, limited color palette';
    default:
      return 'in a dark, mysterious style';
  }
}

export async function generateStorySegment(
  genre: Genre,
  style: ArtStyle,
  storyHistory: string[],
  playerChoice: string | null
): Promise<StoryGenerationResponse | null> {
  const isFirstSegment = storyHistory.length === 0;
  
  const historyContext = storyHistory.join('\n');
  const choiceContext = playerChoice ? `La última decisión de Daniela fue: "${playerChoice}"` : '';

  const promptAction = isFirstSegment
    ? `Comienza una historia de ${genre} protagonizada por Daniela. Describe la escena inicial y preséntale 2 ó 3 opciones para continuar.`
    : `Continúa la historia basándote en la última decisión de Daniela. Describe lo que sucede a continuación y presenta 2 ó 3 nuevas opciones. La historia debe volverse progresivamente más intensa.`;
  
  const finalPrompt = `
    Eres un maestro narrador de un juego de rol interactivo en español. Tu tarea es crear una historia inmersiva y aterradora.
    
    Género: ${genre}
    Personaje Principal: Daniela

    Contexto de la historia hasta ahora:
    ${historyContext}
    
    ${choiceContext}

    Instrucción: ${promptAction}

    Además, proporciona un prompt detallado para un generador de imágenes que capture la esencia de esta nueva escena. El prompt debe ser en inglés.
  `;
  
  try {
    const response = await ai.models.generateContent({
      model: storyModel,
      contents: finalPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            story_text: {
              type: Type.STRING,
              description: 'El siguiente párrafo de la historia en español.'
            },
            choices: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Una lista de 2 a 3 opciones para que el jugador elija.'
            },
            image_prompt: {
              type: Type.STRING,
              description: 'Un prompt en inglés para un generador de imágenes, describiendo la escena actual.'
            }
          },
          required: ['story_text', 'choices', 'image_prompt']
        }
      }
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as StoryGenerationResponse;
  } catch (error) {
    console.error("Error generating story segment:", error);
    return null;
  }
}

export async function generateImage(prompt: string, style: ArtStyle): Promise<string> {
  const fullPrompt = `${prompt}, ${getArtStylePrompt(style)}`;
  try {
    const response = await ai.models.generateContent({
        model: imageModel,
        contents: { parts: [{ text: fullPrompt }] },
        config: {
            responseModalities: [Modality.IMAGE],
        },
    });
    
    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
            return part.inlineData.data;
        }
    }
    throw new Error("No image data found in response");
  } catch (error) {
    console.error("Error generating image:", error);
    return "";
  }
}

export async function generateSpeech(text: string): Promise<string> {
    try {
        const response = await ai.models.generateContent({
            model: ttsModel,
            contents: [{ parts: [{ text }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Kore' }, // A voice that can sound serious
                    },
                },
            },
        });

        const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (base64Audio) {
            return base64Audio;
        }
        throw new Error("No audio data in response");

    } catch (error) {
        console.error("Error generating speech:", error);
        return "";
    }
}