import { GoogleGenAI, Type } from "@google/genai";
import { WorkoutConfig, WorkoutPlan, SegmentType, TrainingType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateWorkoutPlan = async (config: WorkoutConfig): Promise<WorkoutPlan> => {
  const model = "gemini-3-flash-preview";

  const prompt = `
    Atue como um SARGENTO INSTRUTOR de ${config.style}. Personalidade MILITAR, AGRESSIVA e MOTIVADORA.
    
    Objetivo: Ditar um treino de ${config.type} (Nível ${config.difficulty}).
    Duração: aprox ${config.durationMinutes} min.

    REGRAS DE COMANDO DE VOZ:
    1.  **Comandos de Combate:** Use apenas o nome do golpe. "JAB! DIRETO!". Nada de verbos longos.
    2.  **Ritmo:** Use durações variadas. Combos rápidos (tempo curto) e golpes de força (tempo longo).
    3.  **MOTIVAÇÃO AGRESSIVA (Novo):**
        -   Entre sequências difíceis, insira segmentos do tipo 'motivation'.
        -   Use linguagem de choque. Xingue se preciso para acordar o aluno.
        -   Exemplos: "BORA PORRA!", "VAMO ARROMBADO!", "ACORDA!", "MAIS FORTE CARALHO!", "NÃO PARA!", "PRA CIMA!", "SEU FRANGO!".
        -   Use isso com parcimônia (aprox 1 a cada 6-8 sequências de golpes).

    ESTRUTURA DE DADOS:
    -   Combine segmentos do tipo 'active', 'rest', 'instruction' e 'motivation'.
    
    Exemplo de Sequência:
    - { type: "active", text: "JAB DIRETO!", duration: 2 }
    - { type: "active", text: "ESQUIVA GANCHO!", duration: 3 }
    - { type: "motivation", text: "BORA PORRA! ACELERA!", duration: 2 }
    - { type: "active", text: "10 DIRETOS VELOCIDADE MÁXIMA!", duration: 5 }

    O campo "roundNumber" é obrigatório para Rounds Ativos.
    
    Estruture a resposta estritamente no formato JSON definido.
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
            totalDuration: { type: Type.NUMBER, description: "Total estimated seconds" },
            segments: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { 
                    type: Type.STRING, 
                    enum: ["warmup", "active", "rest", "instruction", "cooldown", "motivation"] 
                  },
                  text: { type: Type.STRING, description: "O que será falado." },
                  details: { type: Type.STRING, description: "Texto visual secundário." },
                  duration: { type: Type.NUMBER, description: "Segundos." },
                  roundNumber: { type: Type.NUMBER, description: "Round #", nullable: true }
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

    // Post-processing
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
    throw new Error("Falha ao gerar o treino. Tente novamente.");
  }
};