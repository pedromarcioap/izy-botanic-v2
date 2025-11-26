import { GoogleGenerativeAI } from "@google/generative-ai";
import type { CycleStat } from '../types';


export const getAIInsights = async (stats: CycleStat[], apiKey: string): Promise<string> => {
    if (!apiKey) {
        return "Configure sua chave de API para receber insights.";
    }

    const ai = new GoogleGenerativeAI(apiKey);

    console.log("Calling Gemini to generate insights from user stats:", stats);

    const prompt = `Aja como um coach de produtividade gentil e motivador. Analise os seguintes dados de sessão de foco e forneça um insight curto (máximo 2 frases) e encorajador em Português do Brasil. Dados: ${JSON.stringify(stats)}`;

    try {
        const result = await ai.getGenerativeModel({ model: 'gemini-1.5-flash' }).generateContent({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
        });
        const response = result.response;
        return response.text() || "Continue o bom trabalho!";
    } catch (e) {
        console.error("Gemini Insight Error:", e);
        return "Não foi possível gerar insights no momento.";
    }
};