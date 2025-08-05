
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import type { FileData, TriviaQuestion } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = (fileData: FileData) => {
    return {
        inlineData: {
            data: fileData.base64,
            mimeType: fileData.mimeType,
        },
    };
};

export const generateChapterStream = async (prompt: string, genre: string, fileData: FileData | null) => {
    let systemInstruction = `Actúa como un escritor de ficción experto y creativo. Tu tarea es escribir un capítulo completo de un libro en español, con una longitud mínima de 400 palabras.
    Género literario: ${genre}.
    Consigna del usuario: "${prompt}"
    
    Escribe un capítulo que sea inmersivo, con buena narrativa, descripciones vívidas y diálogos creíbles si aplica. El tono debe corresponder al género solicitado. Asegúrate de que el texto tenga una extensión sustancial y se sienta como un capítulo real de un libro.`;
    
    const contents: any = { parts: [{ text: prompt }] };
    
    if (fileData) {
        const filePart = fileToGenerativePart(fileData);
         if (fileData.mimeType.startsWith('image/')) {
             systemInstruction = `Actúa como un escritor de ficción experto y creativo. Tu tarea es escribir una escena o un capítulo inspirado en la imagen proporcionada. La longitud mínima debe ser 400 palabras.
            Género literario: ${genre}.
            Consigna del usuario: "${prompt}".

            Observa la imagen adjunta y úsala como la principal fuente de inspiración. Describe la escena, los personajes o la atmósfera que evoca la imagen. Construye una narrativa alrededor de ella que se ajuste al género ${genre}. El capítulo debe ser descriptivo, inmersivo y en español.`;
            contents.parts.push(filePart);

        } else { // Assuming text file
            const textContent = atob(fileData.base64);
            systemInstruction = `Actúa como un escritor de ficción experto y creativo. Tu tarea es continuar o expandir una historia basándote en el texto proporcionado. La longitud mínima debe ser 400 palabras.
            Género literario: ${genre}.
            Consigna del usuario: "${prompt}".
            Texto base proporcionado:
            ---
            ${textContent}
            ---
            Usa el texto base como punto de partida o inspiración. Escribe el siguiente capítulo de la historia, manteniendo la coherencia en el tono, los personajes y la trama. El capítulo debe ser inmersivo, con buena narrativa y en español.`;
        }
    }

    const responseStream = await ai.models.generateContentStream({
        model: 'gemini-2.5-flash',
        contents: contents,
        config: {
            systemInstruction: systemInstruction,
        }
    });

    return responseStream;
};

export const generateLyricsStream = async (prompt: string, genre: string) => {
    const systemInstruction = `Actúa como un letrista y compositor experto. Tu tarea es escribir la letra completa de una canción en español, siguiendo la estructura tradicional (versos, estribillo, puente, etc.). La letra debe ser creativa, emotiva y coherente con el tema proporcionado.
    Género musical: ${genre}.
    Consigna del usuario: "${prompt}"
    
    Escribe una letra que fluya bien, con rima y ritmo. Asegúrate de que el resultado se sienta como una canción completa y profesional.`;
    
    const contents = { parts: [{ text: prompt }] };
    
    const responseStream = await ai.models.generateContentStream({
        model: 'gemini-2.5-flash',
        contents: contents,
        config: {
            systemInstruction: systemInstruction,
        }
    });

    return responseStream;
};

export const generateTriviaQuestion = async (context?: string): Promise<TriviaQuestion | null> => {
     try {
        let systemInstruction = `Crea una pregunta de trivia de opción múltiple sobre literatura universal o autores famosos. La pregunta y las respuestas deben estar en español. Proporciona una pregunta, cuatro opciones (una de las cuales es la correcta) y la respuesta correcta.`;
        let userPrompt = "Genera una pregunta de trivia literaria general.";

        if(context && context.length > 50){
            systemInstruction = `Basado en el siguiente texto, crea una pregunta de trivia de opción múltiple. La pregunta debe ser sobre un detalle específico del texto. La pregunta y las respuestas deben estar en español. Proporciona una pregunta, cuatro opciones (una de las cuales es la correcta) y la respuesta correcta.`;
            userPrompt = `Texto de referencia: """${context}"""`;
        }
        
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: userPrompt,
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        question: { type: Type.STRING, description: "La pregunta de trivia." },
                        options: {
                            type: Type.ARRAY,
                            description: "Un arreglo de 4 posibles respuestas.",
                            items: { type: Type.STRING }
                        },
                        answer: { type: Type.STRING, description: "La respuesta correcta, que debe coincidir exactamente con una de las opciones." }
                    },
                    required: ['question', 'options', 'answer']
                },
            },
        });
        
        const jsonText = response.text.trim();
        const parsedJson = JSON.parse(jsonText);

        // Basic validation
        if(parsedJson.question && Array.isArray(parsedJson.options) && parsedJson.options.length === 4 && parsedJson.answer) {
             return parsedJson as TriviaQuestion;
        }
        return null;

    } catch (error) {
        console.error("Error generating trivia question:", error);
        return null;
    }
};
