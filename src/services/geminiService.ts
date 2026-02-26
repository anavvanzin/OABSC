import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenAI({ apiKey });

export const verifyEntityWithAI = async (entityName: string, city: string, type: string) => {
  const model = "gemini-3-flash-preview";
  const prompt = `Verifique as informações mais recentes sobre a ${type} "${entityName}" na cidade de ${city}, Santa Catarina. 
  Procure especificamente por:
  1. Nome do atual Presidente (se OAB) ou Coordenador do curso de Direito (se Faculdade).
  2. E-mail institucional de contato.
  3. Telefone atualizado.
  4. Endereço da sede ou campus.
  
  Retorne os dados em um formato estruturado e cite as fontes encontradas via Google Search.`;

  try {
    const response = await genAI.models.generateContent({
      model,
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        tools: [{ googleSearch: {} }],
      },
    });
    return response.text;
  } catch (error) {
    console.error("Error verifying entity:", error);
    return "Erro ao realizar a verificação automática.";
  }
};

export const fastAIChat = async (message: string, history: any[]) => {
  const model = "gemini-flash-lite-latest";
  
  try {
    const response = await genAI.models.generateContent({
      model,
      contents: [
        ...history,
        { parts: [{ text: message }] }
      ],
      config: {
        systemInstruction: "Você é um assistente rápido e direto focado em ajudar com os dados da OAB e Faculdades de SC. Responda de forma concisa e útil.",
      },
    });
    return response.text;
  } catch (error) {
    console.error("Error in Fast AI chat:", error);
    return "Desculpe, erro ao processar sua solicitação.";
  }
};
