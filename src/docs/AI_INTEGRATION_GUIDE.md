# AI Integration Guide: Connecting the Intelligence Hub to Live Gemini

This guide explains how to replace the client-side simulated AI synthesis and Natural Language Parser (NLP) in the **AfriMin Reports & Intelligence Hub** with a live, server-side **Google Gemini API** integration using **TanStack Start Server Functions** and structured JSON outputs.

---

## 🏗️ Architecture Overview

The live integration will transition from client-side keyword matching to an active, structured LLM reasoning loop:

```mermaid
graph TD
    User[Investor Query / Preset Prompt] -->|Submit| FE[React UI Client]
    FE -->|Call Server Function| SF[createServerFn: getGeminiReport]
    SF -->|Secure API Key| GEM[Google Gemini API]
    GEM -->|Structured Response| SF
    SF -->|Typed Data Bundle| FE
    FE -->|Update Recharts| Charts[Dynamic Plotter]
    FE -->|Render Markdown| Brief[AI Executive Brief]
```

---

## 1. Project Dependencies

Install the official Google Gen AI SDK in your project:

```bash
npm install @google/generative-ai
```

Add your Gemini API Key to your secure environment variables (`.env` or `.env.local`):

```env
GEMINI_API_KEY=your_actual_google_gemini_api_key_here
```

---

## 2. Server-Side Action (TanStack Start)

Create a secure Server Function to prevent exposing your API keys to the browser. Under TanStack Start, you can define this directly at the top of your route file or in a utility folder.

### Server Function: `src/routes/_authenticated/reports.tsx`

```typescript
import { createServerFn } from "@tanstack/react-start";
import { GoogleGenAI, Type } from "@google/generative-ai";

// Initialize Gemini on the server side
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export const getGeminiReport = createServerFn({ method: "POST" })
  .validator((prompt: string) => prompt)
  .handler(async ({ data: userPrompt }) => {
    try {
      // Use gemini-2.5-flash for rapid, cost-effective structured responses
      const model = ai.getGenerativeModel({ model: "gemini-2.5-flash" });

      const systemInstruction = `
        You are the AfriMin lead AI Mining Analyst. You provide institutional, investor-grade commodity
        briefings matching Wood Mackenzie and S&P Global standards.
        
        Analyze the user's natural language request. You must output:
        1. An executive analysis in Markdown format (use bullet points, bold text).
        2. An aggregate Geopolitical Risk Score (0 = Safe, 100 = Critical).
        3. A parsed structured dashboard configuration reflecting the user's focus.
      `;

      // Define strict JSON Schema for the output to populate charts
      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          analysis: {
            type: Type.STRING,
            description: "The Markdown formatted executive briefing analysis."
          },
          riskScore: {
            type: Type.INTEGER,
            description: "The calculated geopolitical risk score from 0 to 100."
          },
          config: {
            type: Type.OBJECT,
            properties: {
              countries: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Array of country names extracted: DRC, South Africa, Zambia, Guinea, Zimbabwe, Botswana, Malawi, Ghana, Mali, Namibia."
              },
              minerals: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: "Array of minerals extracted: Copper, Cobalt, Lithium, Gold, Platinum, Rare Earths, Diamonds, Uranium, Iron Ore."
              },
              xAxis: {
                type: Type.STRING,
                description: "The optimal x-axis metric: esg, capex, sovereign, geopolitical."
              },
              yAxis: {
                type: Type.STRING,
                description: "The optimal y-axis metric: grade, carbon, reserves, capex."
              },
              chartType: {
                type: Type.STRING,
                description: "Chart type selection: scatter, bar."
              }
            },
            required: ["countries", "minerals", "xAxis", "yAxis", "chartType"]
          }
        },
        required: ["analysis", "riskScore", "config"]
      };

      const response = await model.generateContent({
        contents: userPrompt,
        generationConfig: {
          systemInstruction,
          responseMimeType: "application/json",
          responseSchema: responseSchema,
          temperature: 0.1, // low temperature for precise, predictable mapping
        }
      });

      const resultText = response.text();
      return JSON.parse(resultText);
    } catch (error) {
      console.error("Gemini API invocation failed:", error);
      throw new Error("AI Synthesis failed. Please verify API key configuration.");
    }
  });
```

---

## 3. Connecting the Frontend (Client Integration)

Now, swap out the simulated `setTimeout` typewriter parser with your server function inside the `ReportsPage` component:

### Update `handleAIPromptConfig` in `reports.tsx`

```typescript
const handleAIPromptConfig = async (promptText: string) => {
  if (!promptText.trim()) return;
  setIsTyping(true);
  setAiResponse("AI Copilot is analyzing geopolitical matrices and project cost curves...");

  try {
    // 1. Invoke the secure server-side Gemini function
    const result = await getGeminiReport({ data: promptText });

    // 2. Destructure the parsed AI responses
    const { analysis, riskScore, config } = result;

    // 3. Update the dynamic chart plotter states instantly
    if (config.countries && config.countries.length > 0) {
      setSelectedCountries(new Set(config.countries));
    }
    if (config.minerals && config.minerals.length > 0) {
      setSelectedMinerals(new Set(config.minerals));
    }
    setXAxisMetric(config.xAxis);
    setYAxisMetric(config.yAxis);
    setChartType(config.chartType as "scatter" | "bar");

    // 4. Update Chat console state
    setAiResponse(analysis);
    setChatHistory((prev) => [
      { q: promptText, a: analysis, score: riskScore },
      ...prev,
    ]);

    toast.success("AI Copilot successfully re-aligned dashboards!");
  } catch (err) {
    toast.error("Failed to fetch live AI synthesis. Using local fallback.");
    console.error(err);
  } finally {
    setIsTyping(false);
  }
};
```

---

## 🌟 Structured Prompt Engineering Best Practices

To guarantee high-fidelity Wood Mackenzie-style takeaways, ensure your prompt templates enforce the following instructions:
- **Tone**: Analytical, objective, institutional (avoid hype, exclamation marks, or vague summaries).
- **Hard Data**: Instruct the model to cite specific reserves tonnage (`reservesT`), operational grades (`grade`), and operating margins relative to current spot pricing.
- **Logistical Precision**: Prompt the model to incorporate localized infrastructure pipelines (e.g. Durban Congestion, Lobito Railway capacity, Load shedding stages).
- **JV Structure**: Incorporate local state sovereign equity parameters (e.g., Gécamines holding in DRC, Debswana 50/50 split in Botswana) when analyzing geopolitical safety.
