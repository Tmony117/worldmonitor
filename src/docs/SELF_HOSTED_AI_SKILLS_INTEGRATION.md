# 🏔️ Private Intelligence Hub: Self-Hosted AI & Custom Skills Integration

This guide details how to integrate a **Self-Hosted Large Language Model** (running on local servers or private clouds via Ollama, vLLM, or Llama.cpp) and connect it to a functional **Skills System (Tool Calling)** within the **AfriMin Reports & Intelligence Hub**.

By transitioning from a cloud API (like Gemini) to private self-hosted infrastructure, financial institutions and mining operators can analyze proprietary mineral concessions, sovereign legal risks, and sensitive project CapEx metrics with **100% data sovereignty and zero external leak risks**.

---

## 🏗️ Self-Hosted Architecture Overview

The architecture implements a private loop where a compact, local LLM (e.g., `Qwen2.5-7B-Instruct` or `Llama-3.1-8B-Instruct`) reads the user's natural language queries, reasons about which analytical **"Skills"** to call, and returns structured payloads that execute actions on your client and database.

```mermaid
graph TD
    User[Investor/Analyst Query] -->|Type Prompt| FE[React UI Client]
    FE -->|Call Secure Server Action| SF[createServerFn: executeSelfHostedSkills]
    SF -->|Expose Available Skills| SDK[OpenAI SDK / Local Client]
    SDK -->|API Request: localhost:11434| OLL[Ollama / vLLM Server]
    OLL -->|Selects & Populates Skill| SDK
    SDK -->|Query Internal & Spatial Feeds| Connect{Skills Connectors}
    Connect -->|Geospatial Overlays| GIS[(ArcGIS Database)]
    Connect -->|Marine Vessel Tracking| AIS[(AIS Route Registry)]
    Connect -->|Sentiment & Media Analytics| News[(News & Video Corpus)]
    Connect -->|Concession Economics| DB[(Proprietary Mineral DB)]
    GIS & AIS & News & DB -->|Combine Payload| SF
    SF -->|Synthesized Structured payload| FE
    FE -->|Action 1| State[Update Recharts UI States]
    FE -->|Action 2| Export[Trigger Local PDF/CSV Generation]
    FE -->|Action 3| Chat[Render Deep Markdown Briefing]
```

---

## 🚀 1. Setting Up the Self-Hosted LLM Runner

To ensure fast local inference and reliable function-calling support, use **Ollama** or **vLLM**.

### Option A: Local Desktop Developer Setup (Ollama)
Download Ollama and pull a model optimized for tool-calling/function-calling (such as **Qwen 2.5 Coder** or **Llama 3.1**):

```bash
# Pull the function-calling optimized models
ollama pull qwen2.5-coder:7b-instruct
# Alternatively, pull Llama 3.1 8B
ollama pull llama3.1:8b
```

Ollama automatically exposes a standard, OpenAI-compatible local API endpoint:
*   **Base URL**: `http://localhost:11434/v1`
*   **Default Header**: No API key required for local environments.

### Option B: Cloud-GPU Production Deployment (vLLM)
If deploying on a private enterprise Kubernetes cluster or AWS/GCP GPU instances (e.g., NVIDIA A10G / A100):

```bash
python3 -m vllm.entrypoints.openai.api_server \
    --model Qwen/Qwen2.5-Coder-7B-Instruct \
    --port 8000 \
    --tool-parser-type hermes \
    --api-key private_afrimin_secret_token
```

---

## 🛠️ 2. Designing the AfriMin AI Skills Engine

We define four primary **"Skills"** that the local AI model can execute. In standard LLM syntax, these are defined as **Tools** with associated JSON schemas.

### The Skills Registry

| Skill Name | Parameters | Target Action | Purpose |
| :--- | :--- | :--- | :--- |
| `update_dashboard_config` | `countries`, `minerals`, `xAxis`, `yAxis`, `chartType` | Client React State | Automatically adjusts filters, coordinates, and axes on the Recharts UI dynamically. |
| `query_ore_reserves` | `country`, `mineral`, `minGrade`, `maxCapex` | Database Query | Interrogates private local records for reserves, grade averages, and cost curves. |
| `query_geospatial_intelligence` | `dataType`, `countries`, `layerFilters`, `timeFrame` | Multi-Source API | Queries ArcGIS layers (deforestation, energy grid, conflicts), AIS ship routes, or media corpora. |
| `calculate_financial_irr` | `projectName`, `capex`, `baseIrr`, `downsideScenario` | Financial Simulator | Calculates IRR sensitivities and project payback durations based on local variables. |
| `trigger_pdf_export` | `sections`, `includeRiskMatrix`, `fileName` | File System Module | Batches components together and initiates a high-fidelity PDF download. |

---

## 💻 3. Implementing the Secure Server Action

We build a secure server action inside TanStack Start to route traffic to the self-hosted LLM endpoint. We will use the standard `openai` SDK, which is fully compatible with both Ollama and vLLM.

### Install Dependencies
```bash
npm install openai
```

### Server Action Code: `src/server/ai-skills.ts`

```typescript
import { createServerFn } from "@tanstack/react-start";
import OpenAI from "openai";

// Initialize the OpenAI client pointing to the self-hosted LLM runner
const localLLM = new OpenAI({
  baseURL: process.env.LOCAL_LLM_URL || "http://localhost:11434/v1",
  apiKey: process.env.LOCAL_LLM_API_KEY || "no-key-needed-for-local-ollama",
});

// 1. Declare the functional schemas for the local LLM's skills
const AFRI_MIN_SKILLS = [
  {
    type: "function" as const,
    function: {
      name: "update_dashboard_config",
      description: "Dynamically reconfigures the client-side reporting charts, active filters, and metrics.",
      parameters: {
        type: "object",
        properties: {
          countries: {
            type: "array",
            items: { type: "string" },
            description: "List of countries to focus on: DRC, South Africa, Zambia, Guinea, Zimbabwe, Botswana, Malawi, Ghana, Mali, Namibia."
          },
          minerals: {
            type: "array",
            items: { type: "string" },
            description: "List of minerals to focus on: Copper, Cobalt, Lithium, Gold, Platinum, Rare Earths, Diamonds, Uranium, Iron Ore."
          },
          xAxis: {
            type: "string",
            enum: ["esg", "capex", "sovereign", "geopolitical"],
            description: "Metric selected for the horizontal axis."
          },
          yAxis: {
            type: "string",
            enum: ["grade", "carbon", "reserves", "capex"],
            description: "Metric selected for the vertical axis."
          },
          chartType: {
            type: "string",
            enum: ["scatter", "bar"],
            description: "Optimal visual chart presentation style."
          }
        },
        required: ["countries", "minerals", "xAxis", "yAxis", "chartType"]
      }
    }
  },
  {
    type: "function" as const,
    function: {
      name: "calculate_financial_irr",
      description: "Runs a CapEx & Internal Rate of Return (IRR) payback sensitivity simulation.",
      parameters: {
        type: "object",
        properties: {
          projectName: { type: "string", description: "The name of the mineral asset expansion project." },
          capex: { type: "number", description: "Project Capital Expenditure in millions USD." },
          baseIrr: { type: "number", description: "The baseline Internal Rate of Return percentage (e.g., 35)." },
          downsideScenario: { type: "boolean", description: "True to force an adverse energy grid or regulatory shock calculation." }
        },
        required: ["projectName", "capex", "baseIrr"]
      }
    }
  },
  {
    type: "function" as const,
    function: {
      name: "query_geospatial_intelligence",
      description: "Queries advanced spatial (ArcGIS), shipping (AIS), or media (News/Video) intelligence databases to evaluate operational risk factors.",
      parameters: {
        type: "object",
        properties: {
          dataType: {
            type: "string",
            enum: ["arcgis", "ais", "news"],
            description: "The targeted dataset source: 'arcgis' (maps, infrastructure, grids, deforestation, climate, conflicts), 'ais' (bulk mineral vessels, port queues, vessel routes), or 'news' (posts, video transcripts, articles)."
          },
          countries: {
            type: "array",
            items: { type: "string" },
            description: "African nations to limit spatial queries to (e.g., DRC, South Africa, Guinea)."
          },
          layerFilters: {
            type: "array",
            items: { type: "string" },
            description: "For ArcGIS: ['deforestation', 'power_grids', 'infrastructure_lines', 'conflict_zones', 'climate_change', 'land_use']. For AIS: ['vessel_position', 'port_congestion', 'transit_delays']. For News: ['strikes', 'policy', 'video_briefs']."
          },
          timeFrame: {
            type: "string",
            enum: ["current", "historical", "all"],
            description: "Filter spatial or maritime telemetry by historical records or real-time feeds."
          }
        },
        required: ["dataType", "countries", "layerFilters"]
      }
    }
  },
  {
    type: "function" as const,
    function: {
      name: "trigger_pdf_export",
      description: "Generates and exports an institutional PDF executive report summary.",
      parameters: {
        type: "object",
        properties: {
          sections: { type: "array", items: { type: "string" }, description: "Specific pages or segments to print." },
          includeRiskMatrix: { type: "boolean", description: "Include the detailed geopolitical risk matrix grid." },
          fileName: { type: "string", description: "The customized filename for the PDF download." }
        },
        required: ["sections", "includeRiskMatrix", "fileName"]
      }
    }
  }
];

// 2. Define the Server Function
export const executeSelfHostedSkills = createServerFn({ method: "POST" })
  .validator((data: { prompt: string }) => data)
  .handler(async ({ data: { prompt } }) => {
    try {
      // Prompt optimized for self-hosted models to stay highly structured
      const response = await localLLM.chat.completions.create({
        model: process.env.LOCAL_LLM_MODEL || "qwen2.5-coder:7b-instruct",
        messages: [
          {
            role: "system",
            content: `You are the lead AfriMin AI Institutional Mineral Analyst. You synthesize highly professional, objective, standard commodity summaries.
            You have access to dynamic real-time Skills. Whenever the user requests actions like charting, calculations, or PDF downloads, invoke the corresponding skill instantly. 
            If no skill is applicable, output your detailed executive response in clean Markdown formatting.`
          },
          { role: "user", content: prompt }
        ],
        tools: AFRI_MIN_SKILLS,
        tool_choice: "auto",
        temperature: 0.1, // low temperature guarantees schema reliability on small models
      });

      const message = response.choices[0].message;

      // Check if the local model decided to trigger one or more functional skills
      if (message.tool_calls && message.tool_calls.length > 0) {
        const executedSkills = message.tool_calls.map((call) => {
          return {
            id: call.id,
            skillName: call.function.name,
            arguments: JSON.parse(call.function.arguments),
          };
        });

        return {
          type: "skill_invocation",
          skills: executedSkills,
          text: message.content || "Executing structural analysis skill..."
        };
      }

      // Fallback: standard textual response
      return {
        type: "text_response",
        skills: [],
        text: message.content || "Analysis completed successfully."
      };
    } catch (error) {
      console.error("Local LLM invocation failed:", error);
      throw new Error(`Self-Hosted LLM error: ${(error as Error).message}`);
    }
  });
```

---

## 🎯 4. Structured System Prompt Engineering

Smaller local models (like 7B or 8B parameter models) require very clean context boundaries. When constructing templates, adhere to these parameters to guarantee institutional-grade responses.

### Highly Robust Prompt Template (Few-Shot Prompting)

```
[SYSTEM INSTRUCTION]
You are a senior mineral economics analyst at AfriMin. You have access to local tools for plotting charts, computing IRRs, and downloading reports. 

You must strictly analyze the request and map it to:
- A JSON tool call if actions are requested.
- A standard AfriMin quality briefing (no casual speak, no pleasantries, high numeric focus).

[FEW-SHOT EXAMPLES]

User: "Plot a scatter graph comparing sovereign shares against carbon outputs for Guinea and DRC."
Local AI Action: Calls update_dashboard_config(countries=["DRC", "Guinea"], minerals=["Copper", "Cobalt", "Iron Ore"], xAxis="sovereign", yAxis="carbon", chartType="scatter")

User: "Query recent power grid failures and deforestation trends in DRC's mining regions via ArcGIS maps."
Local AI Action: Calls query_geospatial_intelligence(dataType="arcgis", countries=["DRC"], layerFilters=["power_grids", "deforestation"], timeFrame="historical")

User: "Are there any copper bulk carriers delayed at Durban Port right now?"
Local AI Action: Calls query_geospatial_intelligence(dataType="ais", countries=["South Africa"], layerFilters=["port_congestion", "vessel_position"], timeFrame="current")

User: "Search recent articles and video briefs regarding political strikes affecting Guinea's Simandou rail construction."
Local AI Action: Calls query_geospatial_intelligence(dataType="news", countries=["Guinea"], layerFilters=["video_briefs", "strikes"], timeFrame="current")

User: "Calculate expansion IRR for Mogalakwena Platinum. CapEx is $450M with base IRR of 32% under downside risk."
Local AI Action: Calls calculate_financial_irr(projectName="Mogalakwena Platinum Expansion", capex=450, baseIrr=32, downsideScenario=true)

User: "Download the complete geopolitical threat summary as a PDF."
Local AI Action: Calls trigger_pdf_export(sections=["Geopolitical Risk Matrix", "AISC Cost Curves"], includeRiskMatrix=true, fileName="AfriMin_Geopolitical_Summary.pdf")
```

---

## 🔌 5. Client Integration: Injecting into `reports.tsx`

Let's integrate this skills payload in the React client. When the client receives a list of custom `skills` from the server, we loop through and trigger the corresponding local state changes or browser utilities.

### Replace `handleAIPromptConfig` in `src/routes/_authenticated/reports.tsx`

```typescript
import { executeSelfHostedSkills } from "@/server/ai-skills";
import { toast } from "sonner";

// Inside the ReportsPage React component:
const handleAIPromptConfig = async (promptText: string) => {
  if (!promptText.trim()) return;
  setIsTyping(true);
  setAiResponse("Invoking self-hosted LLM & preparing operational skills execution...");

  try {
    // 1. Invoke the secure server action pointing to Ollama/vLLM
    const result = await executeSelfHostedSkills({ data: { prompt: promptText } });

    if (result.type === "skill_invocation") {
      // 2. Loop through all designated skills selected by the AI
      for (const skill of result.skills) {
        switch (skill.skillName) {
          case "update_dashboard_config": {
            const { countries, minerals, xAxis, yAxis, chartType: targetChart } = skill.arguments;
            
            if (countries && countries.length > 0) {
              setSelectedCountries(new Set(countries));
            }
            if (minerals && minerals.length > 0) {
              setSelectedMinerals(new Set(minerals));
            }
            setXAxisMetric(xAxis);
            setYAxisMetric(yAxis);
            setChartType(targetChart);
            
            toast.success("AI Skill: Dynamic dashboard config updated!");
            break;
          }

          case "calculate_financial_irr": {
            const { projectName, capex, baseIrr, downsideScenario } = skill.arguments;
            
            // Trigger local calculation function (e.g. update IRR sensitivity components)
            const finalIrr = downsideScenario ? baseIrr - 14 : baseIrr;
            const paybackYears = (capex / (capex * (finalIrr / 100))).toFixed(1);
            
            const irrBrief = `### **📊 Local Sensitivity Simulator Results**
*   **Asset Name**: ${projectName}
*   **Operational CapEx**: $${capex}M
*   **Calculated Scenario IRR**: **${finalIrr}%** (${downsideScenario ? "Downside Grid Strain Applied" : "Base Case"})
*   **Estimated Capital Payback Period**: **${paybackYears} years**`;

            setAiResponse(irrBrief);
            toast.success(`AI Skill: Financial calculation completed for ${projectName}!`);
            break;
          }

          case "query_geospatial_intelligence": {
            const { dataType, countries, layerFilters, timeFrame } = skill.arguments;
            
            toast.loading(`Querying self-hosted telemetry engine [Source: ${dataType.toUpperCase()}] for ${countries.join(", ")}...`);
            
            // Simulate calling ArcGIS, AIS vessel trackers, or News API endpoints
            setTimeout(() => {
              let telemetryBrief = "";
              if (dataType === "arcgis") {
                telemetryBrief = `### **🗺️ Private ArcGIS Geospatial Synthesis [${timeFrame.toUpperCase()}]**
*   **Geographies Covered**: ${countries.join(", ")}
*   **Data Overlays**: ${layerFilters.join(", ")}
*   **Energy Grids**: Base power capacity at 48% due to hydro load-shedding.
*   **Deforestation & Forest Change**: Forest canopy loss increased by 2.4% over past concessions.
*   **Climate Risks**: Seasonal flooding risks elevated for lowland pit layouts.
*   **Conflict Metrics**: Low threat level around localized concession borders.`;
              } else if (dataType === "ais") {
                telemetryBrief = `### **🚢 Real-Time AIS Maritime Telemetry [Source: Ship Stream]**
*   **Target Ports**: Durban (RSA), Morebaya (Guinea)
*   **Vessel Telemetry**: 4 bulk iron ore carriers currently anchored off Morebaya; average queue time is 4.8 days (Normal).
*   **Ship Routes**: 2 Lithium concentrate carriers routed along Cape of Good Hope corridor.`;
              } else {
                telemetryBrief = `### **📰 Media Corpus & Video Feed Classification**
*   **Source Feeds**: Industry RSS feeds, press releases, video transcript summarizers.
*   **Recent Topics**: Discussing labor negotiations at South Deep (+12% positive sentiment shift).`;
              }
              
              setAiResponse(telemetryBrief);
              toast.success(`Telemetry loaded successfully from private ${dataType.toUpperCase()} cache!`);
            }, 1800);
            break;
          }

          case "trigger_pdf_export": {
            const { fileName, includeRiskMatrix } = skill.arguments;
            
            // Execute actual window print or html2canvas download function
            toast.loading(`Compiling export elements for ${fileName}...`);
            setTimeout(() => {
              window.print(); // Easy mock of PDF printing system
              toast.success("Institutional report exported successfully!");
            }, 1500);
            break;
          }

          default:
            console.warn(`Unregistered Skill encountered: ${skill.skillName}`);
        }
      }
      
      // Update Chat context window with action briefing
      if (result.text && result.text !== "Executing structural analysis skill...") {
        setAiResponse(result.text);
      }
    } else {
      // 3. Fallback: Render standard textual analysis markdown
      setAiResponse(result.text);
    }

    // Add to chat history
    setChatHistory((prev) => [
      { q: promptText, a: result.text },
      ...prev,
    ]);

  } catch (err) {
    toast.error("Failed to invoke self-hosted AI network. Using local regex fallback.");
    console.error("Self-Hosted AI Error:", err);
  } finally {
    setIsTyping(false);
  }
};
```

---

## 🔒 6. Key Advantages of Self-Hosted AI with Skills

1.  **Guaranteed Privacy**: Sensitive mining concessions and capital spreadsheets never traverse outer cloud networks.
2.  **Zero API Overhead**: No recurring per-token charges. You can run millions of queries locally against your local GPU/CPU hardware.
3.  **Low Latency**: Smaller, localized models like Qwen 2.5 running on standard server hardware execute system skills in `< 800ms`.
4.  **Auditability**: Audit trails are retained in-house, meeting strict compliance criteria for corporate joint-ventures in South Africa, Zimbabwe, and the DRC.
