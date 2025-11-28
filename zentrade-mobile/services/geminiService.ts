import { GoogleGenAI } from "@google/genai";
import { Transaction } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeTradingPerformance = async (transactions: Transaction[], timeframe: string): Promise<string> => {
  if (transactions.length === 0) {
    return "尚無足夠的交易數據進行分析。請先新增一些交易記錄。";
  }

  // Summarize data to send fewer tokens and structured info
  const summary = transactions.map(t => ({
    d: t.date,
    s: t.symbol,
    t: t.type,
    pnl: t.pnl,
    tags: t.tags
  }));

  const totalPnL = transactions.reduce((sum, t) => sum + t.pnl, 0);
  const winRate = (transactions.filter(t => t.pnl > 0).length / transactions.length * 100).toFixed(1);

  const prompt = `
    你是一位專業的交易教練與分析師。請根據以下交易數據提供簡短、有洞察力的分析與建議。
    
    時間範圍: ${timeframe}
    總損益: ${totalPnL}
    勝率: ${winRate}%
    交易記錄 (JSON): ${JSON.stringify(summary)}

    請分析：
    1. 整體表現評估 (趨勢、穩定性)。
    2. 識別出的交易模式 (例如：特定標籤或類別表現較好/較差)。
    3. 給予 2-3 個具體的改進建議。
    
    請使用 Markdown 格式回答，保持語氣鼓勵且專業。請用繁體中文回答。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.7,
      }
    });
    return response.text || "無法生成分析報告，請稍後再試。";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "分析過程中發生錯誤，請檢查您的網路連線或 API Key。";
  }
};