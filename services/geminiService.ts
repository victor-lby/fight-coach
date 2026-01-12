import { GoogleGenAI, Type } from "@google/genai";
import { WorkoutConfig, WorkoutPlan, SegmentType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateWorkoutPlan = async (config: WorkoutConfig): Promise<WorkoutPlan> => {
  const model = "gemini-3-flash-preview";

  const prompt = `
    Atue como um SARGENTO INSTRUTOR de ${config.style}. Personalidade MILITAR, AGRESSIVA e MOTIVADORA.
    
    Objetivo: Ditar um treino de ${config.type} (Nível ${config.difficulty}).
    Duração: aprox ${config.durationMinutes} min.

    REGRAS CRÍTICAS DE COMANDO DE VOZ E RITMO:
    1.  **DURAÇÃO DE GOLPES:** Golpes individuais ou combos simples (ex: Jab, Jab-Direto) devem ter duração de no máximo 1 a 2 segundos. NÃO passe disso.
    2.  **SEQUÊNCIAS LONGAS:** Se quiser uma sequência de volume, diga explicitamente: "10 golpes em linha!", "Acelera 20 segundos de direto!". Nestes casos, a duração pode ser maior.
    3.  **NARRAÇÃO TOTAL:** Tudo que estiver no campo "text" e "details" será falado pelo narrador. Seja curto, grosso e direto.
    4.  **COMANDOS MILITARES:** Use apenas o nome do golpe. "JAB! DIRETO!". Nada de "Agora você vai dar um jab".
    5.  **MOTIVAÇÃO:** Use linguagem de choque. Xingue para acordar o aluno se necessário. Ex: "BORA PORRA!", "MAIS FORTE CARALHO!", "ACORDA!".

    ESTRUTURA:
    - { type: "active", text: "JAB DIRETO!", details: "Gira o quadril!", duration: 1 }
    - { type: "active", text: "10 GOLPES EM LINHA!", details: "Velocidade total!", duration: 4 }
    - { type: "motivation", text: "NÃO PARA, SEU FRANGO!", duration: 2 }

    O campo "roundNumber" é obrigatório para Rounds Ativos.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            totalDuration: { type: Type.NUMBER },
            segments: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { 
                    type: Type.STRING, 
                    enum: ["warmup", "active", "rest", "instruction", "cooldown", "motivation"] 
                  },
                  text: { type: Type.STRING, description: "Comando principal (Gritado)" },
                  details: { type: Type.STRING, description: "Instrução técnica (Falado logo após)" },
                  duration: { type: Type.NUMBER, description: "Segundos (1-2 para golpes simples)" },
                  roundNumber: { type: Type.NUMBER, nullable: true }
                },
                required: ["type", "text", "duration"]
              }
            }
          },
          required: ["title", "segments"]
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("No data returned from AI");

    const rawData = JSON.parse(jsonText);

    const processedSegments = rawData.segments.map((seg: any, index: number) => ({
      ...seg,
      id: `seg-${index}-${Date.now()}`,
      details: seg.details || "",
      roundNumber: seg.roundNumber === null ? undefined : seg.roundNumber
    }));

    return {
      title: rawData.title,
      description: rawData.description || "Treino Militar Hardcore",
      totalDuration: rawData.totalDuration || 0,
      segments: processedSegments
    };

  } catch (error) {
    console.error("Error generating workout:", error);
    throw new Error("Falha ao gerar o treino.");
  }
};