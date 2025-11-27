import { GoogleGenAI } from "@google/genai";
import { Debtor } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeDebtors = async (debtors: Debtor[]): Promise<string> => {
  if (!debtors || debtors.length === 0) return "No debtor data available to analyze.";

  // Take top 25 critical debtors to provide a broader context for the AI
  const topDebtors = [...debtors]
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 25);

  const prompt = `
    You are an expert Debt Collection Analyst for a major utility company in Thailand.
    You have been provided with a list of the top 25 high-value outstanding accounts (Contract Accounts - CA), which are primarily religious institutions (Temples, Mosques, Churches).

    **Data:**
    ${JSON.stringify(topDebtors, null, 2)}

    **Task:**
    Please provide a comprehensive strategic analysis in Thai (Markdown format) including:

    1.  **Executive Summary & Risk Patterns**: 
        - Analyze the total debt exposure from this top group.
        - Identify any geographic clusters (e.g., are there many high debtors in a specific province like Nakhon Pathom or Ayutthaya?).
        - Identify anomalies (e.g., extremely high amounts compared to others).

    2.  **Priority Action List (Top 3)**:
        - Select the 3 most critical accounts that require immediate personal attention.
        - For each, explain *specifically* why they were chosen (e.g., "Highest absolute debt", "Located in high-density cluster").

    3.  **Tailored Collection Strategy**:
        - Provide a step-by-step guide on how to approach these specific institutions. 
        - Suggest a script or key talking points that respect the religious nature of the debtor while being firm about the need for payment.

    4.  **Operational Recommendation**:
        - Suggest how to group the remaining debtors for efficient field visits (e.g., "Group A: Central Region Route", "Group B: Southern Region Route").
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Unable to generate analysis.";
  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    return "Sorry, the AI analysis service is currently unavailable. Please try again later.";
  }
};