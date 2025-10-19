import { GoogleGenAI } from "@google/genai";
import { Scene } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

function formatStoryHistory(scenes: Scene[], lang: 'en' | 'ar'): string {
  if (scenes.length === 0) {
      return lang === 'ar' ? "القصة لم تبدأ بعد." : "The story has not yet begun.";
  }
  const labels = {
    en: { turn: "TURN", playerAction: "PLAYER ACTION", situation: "SITUATION" },
    ar: { turn: "الدور", playerAction: "فعل اللاعب", situation: "الحالة" }
  };
  const l = labels[lang];

  return scenes.map((scene, index) => `
[${l.turn} ${index + 1}]
${l.playerAction}: ${scene.playerAction}
${l.situation}: ${scene.description}
`).join('\n---\n');
}

export async function generateAdventureScene(
  storyHistory: Scene[],
  playerAction: string,
  lang: 'en' | 'ar'
): Promise<{ description: string; imageUrl: string }> {
  
  const storyPrompt = lang === 'en' 
  ? `
    You are a dark fantasy text-adventure game master. Create a rich, immersive, and challenging world.
    Your descriptions should be atmospheric and concise, about 1-2 paragraphs long.
    The player's actions have consequences. If the player does something impossible, describe why it fails.
    Always end your response by describing the new situation, leaving it open for the player's next move.
    Do not break character or use game-like meta-language like "What do you do next?".
    Just describe the scene and the outcome of the action.

    PREVIOUS EVENTS:
    ${formatStoryHistory(storyHistory, 'en')}

    LATEST PLAYER ACTION:
    "${playerAction}"

    YOUR TASK:
    Describe what happens next as a direct result of the LATEST PLAYER ACTION.
  `
  : `
    أنت سيد لعبة مغامرات نصية من نوع الخيال المظلم. قم بإنشاء عالم غني وغامر ومليء بالتحديات.
    يجب أن تكون أوصافك جوية وموجزة، حوالي 1-2 فقرة.
    أفعال اللاعب لها عواقب. إذا فعل اللاعب شيئًا مستحيلًا، صف سبب فشله.
    أنهِ دائمًا ردك بوصف الموقف الجديد، واتركه مفتوحًا لحركة اللاعب التالية.
    لا تخرج عن الشخصية أو تستخدم لغة وصفية تشبه الألعاب مثل "ماذا ستفعل بعد ذلك؟".
    فقط صف المشهد ونتيجة الفعل.
    يجب أن يكون ردك بالكامل باللغة العربية.

    الأحداث السابقة:
    ${formatStoryHistory(storyHistory, 'ar')}

    آخر إجراء للاعب:
    "${playerAction}"

    مهمتك:
    صف ما سيحدث بعد ذلك كنتيجة مباشرة لآخر إجراء للاعب.
  `;

  const textModel = 'gemini-2.5-pro';
  const textResponse = await ai.models.generateContent({
    model: textModel,
    contents: storyPrompt,
  });

  const description = textResponse.text.trim();

  // The image prompt should ideally be in English for better results from the image model.
  // We'll generate an English translation of the Arabic description for the image prompt.
  let imagePromptContent = description;
  if (lang === 'ar' && description) {
    try {
        const translationResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            // FIX: Improved prompt for more evocative image generation source text.
            contents: `Translate the following atmospheric scene description from Arabic to English. The translation should be concise and evocative, suitable for an image generation prompt. Arabic: "${description}"`
        });
        imagePromptContent = translationResponse.text.trim();
    } catch(e) {
        console.error("Failed to translate description for image prompt, using original.", e);
        // Fallback to original description if translation fails
    }
  }

  const imagePrompt = `${imagePromptContent}, dark fantasy, epic, cinematic lighting, detailed digital painting, atmospheric`;
  
  const imageModel = 'imagen-4.0-generate-001';
  const imageResponse = await ai.models.generateImages({
    model: imageModel,
    prompt: imagePrompt,
    config: {
      numberOfImages: 1,
      aspectRatio: '16:9',
      outputMimeType: 'image/jpeg',
    }
  });

  const base64ImageBytes = imageResponse.generatedImages[0].image.imageBytes;
  const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;

  if (!description || !imageUrl) {
    throw new Error("Failed to generate scene from AI.");
  }
  
  return { description, imageUrl };
}