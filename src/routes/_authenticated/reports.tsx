import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { Topbar } from "@/components/dashboard/Topbar";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SettingsSheet } from "@/components/dashboard/SettingsSheet";
import { ShortcutsDialog } from "@/components/dashboard/ShortcutsDialog";
import { UpgradeDialog } from "@/components/dashboard/UpgradeDialog";
import {
  FileBarChart,
  Lock,
  Sparkles,
  ArrowRight,
  TrendingUp,
  ShieldAlert,
  Send,
  Zap,
  Globe,
  Truck,
  Flame,
  Scale,
  BrainCircuit,
  PieChart,
  Grid,
  FileSpreadsheet,
  Download,
  AlertCircle,
  HelpCircle,
  Undo2,
  Coins,
  Activity,
  CheckCircle2,
  Clock,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ChartTooltip,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  ZAxis,
  BarChart,
  Bar,
  Legend,
} from "recharts";

export const Route = createFileRoute("/_authenticated/reports")({
  head: () => ({ meta: [{ title: "Intelligence Hub — AfriMin" }] }),
  component: ReportsPage,
});

// Area chart data: Mineral Forecasts (2024-2030)
const forecastData = [
  { year: "2024", Copper: 2.1, Cobalt: 170, Lithium: 25 },
  { year: "2025", Copper: 2.3, Cobalt: 185, Lithium: 45 },
  { year: "2026", Copper: 2.6, Cobalt: 200, Lithium: 80 },
  { year: "2027", Copper: 3.1, Cobalt: 230, Lithium: 150 },
  { year: "2028", Copper: 3.6, Cobalt: 260, Lithium: 240 },
  { year: "2029", Copper: 4.2, Cobalt: 300, Lithium: 380 },
  { year: "2030", Copper: 5.0, Cobalt: 350, Lithium: 520 },
];

// Scatter plot: ESG vs Grade
const esgGradeData = [
  { name: "Kamoa-Kakula (DRC)", esg: 74, grade: 2.56, reserves: 43.5, type: "Copper" },
  { name: "Mutanda (DRC)", esg: 42, grade: 0.62, reserves: 27.0, type: "Cobalt" },
  { name: "Tenke Fungurume (DRC)", esg: 55, grade: 2.90, reserves: 120.0, type: "Copper" },
  { name: "South Deep (RSA)", esg: 68, grade: 5.50, reserves: 30.0, type: "Gold" },
  { name: "Mogalakwena (RSA)", esg: 78, grade: 3.00, reserves: 246.0, type: "Platinum" },
  { name: "Husab (Namibia)", esg: 81, grade: 385, reserves: 280.0, type: "Uranium" }, // simplified representation
  { name: "Simandou (Guinea)", esg: 58, grade: 65.0, reserves: 2400.0, type: "Iron Ore" },
  { name: "Bikita (Zimbabwe)", esg: 60, grade: 1.40, reserves: 11.0, type: "Lithium" },
  { name: "Arcadia (Zimbabwe)", esg: 64, grade: 1.06, reserves: 73.0, type: "Lithium" },
  { name: "Jwaneng (Botswana)", esg: 88, grade: 125, reserves: 166.0, type: "Diamonds" },
];

// Stacked Bar: Country Reserve Capacities
const reserveShareData = [
  { country: "DRC", Copper: 65, Cobalt: 70, Lithium: 15, RareEarths: 10 },
  { country: "South Africa", Copper: 5, Cobalt: 0, Lithium: 5, RareEarths: 35 },
  { country: "Zambia", Copper: 25, Cobalt: 10, Lithium: 10, RareEarths: 5 },
  { country: "Guinea", Copper: 0, Cobalt: 5, Lithium: 20, RareEarths: 15 },
  { country: "Zimbabwe", Copper: 0, Cobalt: 5, Lithium: 45, RareEarths: 15 },
  { country: "Malawi", Copper: 0, Cobalt: 0, Lithium: 5, RareEarths: 20 },
];

// Geopolitical matrix
const geoMatrix = [
  { country: "DRC", geopolitical: 7.8, logistics: 8.4, regulatory: 6.2, power: 7.1, threat: "High" },
  { country: "South Africa", geopolitical: 4.8, logistics: 7.2, regulatory: 3.5, power: 8.9, threat: "High" },
  { country: "Zambia", geopolitical: 3.1, logistics: 5.8, regulatory: 3.8, power: 5.2, threat: "Moderate" },
  { country: "Guinea", geopolitical: 6.9, logistics: 7.0, regulatory: 6.5, power: 4.0, threat: "Elevated" },
  { country: "Zimbabwe", geopolitical: 8.2, logistics: 6.9, regulatory: 7.8, power: 7.5, threat: "Extreme" },
];

// AISC normalizations (Production Cost vs Profit Margin %)
const aiscMarginData = [
  { name: "Kamoa-Kakula (Cu)", cost: 35, margin: 65, type: "Copper" },
  { name: "Mutanda (Co)", cost: 82, margin: 18, type: "Cobalt" },
  { name: "South Deep (Au)", cost: 53, margin: 47, type: "Gold" },
  { name: "Ahafo (Au)", cost: 48, margin: 52, type: "Gold" },
  { name: "Arcadia (Li)", cost: 68, margin: 32, type: "Lithium" },
  { name: "Loulo-Gounkoto (Au)", cost: 59, margin: 41, type: "Gold" },
];

// CapEx ($M) & IRR sensitivity scenarios
const capexIrrData = [
  { name: "Kamoa Phase III", capex: 1200, irrBase: 42, irrConsensus: 49, irrDownside: 28, payback: 2.8 },
  { name: "Simandou Iron Ore", capex: 6200, irrBase: 19, irrConsensus: 23, irrDownside: 11, payback: 5.5 },
  { name: "Steenkampskraal REE", capex: 240, irrBase: 33, irrConsensus: 38, irrDownside: 20, payback: 3.2 },
  { name: "Arcadia Expansion", capex: 380, irrBase: 28, irrConsensus: 34, irrDownside: 15, payback: 3.6 },
];

// Asset Power dependency mix & carbon intensities (tCO2e/t product)
const assetPowerMixData = [
  { name: "Kamoa-Kakula (DRC)", grid: 85, solar: 5, diesel: 10, carbon: 0.22 },
  { name: "South Deep (RSA)", grid: 60, solar: 35, diesel: 5, carbon: 1.85 },
  { name: "Arcadia (Zim)", grid: 40, solar: 30, diesel: 30, carbon: 2.10 },
  { name: "Simandou (Guin)", grid: 10, solar: 20, diesel: 70, carbon: 4.80 },
];

// Corporate & State/Sovereign equity stakes
const corporateOwnershipData = [
  { name: "Kamoa-Kakula", sovereign: 20, foreign: 80, owner: "Ivanhoe & Zijin (39.6% ea)" },
  { name: "Tenke Fungurume", sovereign: 20, foreign: 80, owner: "CMOC (80.0%)" },
  { name: "Jwaneng Diamonds", sovereign: 50, foreign: 50, owner: "De Beers (50.0%)" },
  { name: "Simandou (Blk 1-2)", sovereign: 15, foreign: 85, owner: "WCS (45%) & Baowu (40%)" },
];

// Concession Operational Lifecycles
const lifecycleTimelineData = [
  { name: "Simandou Iron (Guinea)", stage: "Construction", progress: 85, estProd: "Q1 2027", depletion: "2065" },
  { name: "Songwe Rare Earths (Malawi)", stage: "Feasibility", progress: 65, estProd: "Q3 2029", depletion: "2048" },
  { name: "Steenkampskraal (RSA)", stage: "Construction", progress: 40, estProd: "Q3 2027", depletion: "2042" },
];

const PROMPTS = [
  {
    q: "Assess DRC Cobalt supply risks and logistics forecast.",
    a: `### **DRC Cobalt Supply Risks & Logistics Forecast (2026–2030)**

**1. Logistics Bottlenecks & Corridor Geopolitics**
*   **The Lobito Corridor Pivot**: Traditionally, >90% of DRC copper and cobalt flows out of crowded southern ports (Durban, Beira, Dar es Salaam) facing delays up to 40 days. The newly upgraded U.S./E.U.-backed **Lobito Railway** through Angola reduces transit times to Lobito Port to under 8 days. 
*   **Infrastructure Threat Level**: High. Despite the Lobito expansion, regional truck transport faces continuous fuel cost spikes and border clearance inefficiencies at Kasumbalesa.

**2. ESG Compliance & Labor Risks**
*   **Artisanal and Small-Scale Mining (ASM)**: Represents 10-15% of national cobalt output. Mixing ASM cobalt with industrial feedstocks poses serious ESG compliance challenges for downstream EV suppliers due to child labor and safety deficits.
*   **Mitigation Pathway**: Global buyers are shifting toward fully audited industrial-only deposits (e.g., Kamoa-Kakula, Mutanda) implementing blockchain-enabled batch tracing.

**3. Strategic Takeaways**
*   **Geopolitical Vulnerability**: High. Over 70% of refining capacity resides in China. Downstream supply chains must diversify and lock in long-term off-take agreements with audited African producers.`,
    riskScore: 78,
  },
  {
    q: "Explain Simandou Iron Ore infrastructure timeline & impact.",
    a: `### **Simandou Iron Ore Infrastructure Timeline & Market Impact**

**1. The Massive Infrastructure Feat**
*   **The Trans-Guinean Railway**: Involves a monumental 650km railway linking the Simandou mountains directly to a newly engineered deepwater port at Morebaya. This bypasses neighboring Liberia and keeps total logistics sovereignty within Guinea.
*   **Completion Timeline**: Track laying and port dredging are expected to achieve primary operational completion in **late 2026 / early 2027**, scaling to full design capacity of **120 Mtpa** by 2029.

**2. Global Market Disruption**
*   **High-Grade Premium (65%–66% Fe)**: Simandou's ultra-clean iron ore is highly coveted for green direct-reduced iron (DRI) steelmaking, which generates 70% fewer emissions than blast furnaces.
*   **Price Adjustments**: Global premium steelmaking grade iron ore will experience increased supply, narrowing the spread with lower-grade ores, and pressuring Australian/Brazilian high-cost mines.

**3. Jurisdictional Leverage**
*   **Geopolitical Risk**: 6.9/10. The Guinean military junta has historically suspended work to negotiate higher state ownership stakes. Downstream operators must budget for timeline contingencies of 6 to 9 months.`,
    riskScore: 69,
  },
  {
    q: "Compare Zimbabwe's Lithium spodumene refinery hurdles.",
    a: `### **Zimbabwe Lithium Spodumene Refining Capacity & Constraints**

**1. Spodumene Export Bans & Regulatory Pressures**
*   **The Raw Ore Ban**: The Zimbabwean government banned raw lithium ore exports, forcing producers like Huayou Cobalt (Arcadia) and Sinomine (Bikita) to build flotation concentrators locally.
*   **Value-Add Escalation**: The state is pressuring developers to establish **battery-grade lithium carbonate/hydroxide plants**, a much more complex chemical refining step.

**2. Critical Structural Obstacles**
*   **Severe Power Grid Deficits**: Regional power utility ZESA is plagued by aging coal stations and hydro shortages at Lake Kariba. Refineries require highly stable, multi-megawatt base loads that the national grid cannot guarantee.
*   **Reagent Access**: Chemicals like sodium carbonate must be imported from South Africa or Mozambique, adding massive logistics costs.

**3. Investment Recommendations**
*   **Refinement Viability**: Building local battery-grade refineries is highly uneconomical until the Kariba hydro grid stabilizes. Developers should focus on scaling ultra-pure concentrate (6% Li2O spodumene) and negotiate modular solar grid plants.`,
    riskScore: 82,
  },
];

function ReportsPage() {
  // MASTER ASSETS array for Dynamic report generation
  const MASTER_ASSETS = [
    { name: "Kamoa-Kakula", country: "DRC", mineral: "Copper", grade: 2.56, esg: 74, capex: 1200, sovereign: 20, geopolitical: 7.8, carbon: 0.22, reserves: 43.5 },
    { name: "Mutanda", country: "DRC", mineral: "Cobalt", grade: 0.62, esg: 42, capex: 450, sovereign: 20, geopolitical: 7.8, carbon: 3.10, reserves: 27.0 },
    { name: "Tenke Fungurume", country: "DRC", mineral: "Copper", grade: 2.90, esg: 55, capex: 850, sovereign: 20, geopolitical: 7.8, carbon: 1.45, reserves: 120.0 },
    { name: "South Deep", country: "South Africa", mineral: "Gold", grade: 5.50, esg: 68, capex: 650, sovereign: 10, geopolitical: 4.8, carbon: 1.85, reserves: 30.0 },
    { name: "Mogalakwena", country: "South Africa", mineral: "Platinum", grade: 3.00, esg: 78, capex: 950, sovereign: 0, geopolitical: 4.8, carbon: 1.20, reserves: 246.0 },
    { name: "Ahafo", country: "Ghana", mineral: "Gold", grade: 2.00, esg: 72, capex: 320, sovereign: 10, geopolitical: 2.5, carbon: 0.85, reserves: 8.4 },
    { name: "Loulo-Gounkoto", country: "Mali", mineral: "Gold", grade: 4.10, esg: 65, capex: 400, sovereign: 20, geopolitical: 5.5, carbon: 1.10, reserves: 9.7 },
    { name: "Husab", country: "Namibia", mineral: "Uranium", grade: 0.38, esg: 81, capex: 1100, sovereign: 10, geopolitical: 2.2, carbon: 0.50, reserves: 280.0 },
    { name: "Simandou", country: "Guinea", mineral: "Iron Ore", grade: 65.0, esg: 58, capex: 6200, sovereign: 15, geopolitical: 6.9, carbon: 4.80, reserves: 2400.0 },
    { name: "Bikita", country: "Zimbabwe", mineral: "Lithium", grade: 1.40, esg: 60, capex: 220, sovereign: 0, geopolitical: 8.2, carbon: 1.90, reserves: 11.0 },
    { name: "Arcadia", country: "Zimbabwe", mineral: "Lithium", grade: 1.06, esg: 64, capex: 380, sovereign: 0, geopolitical: 8.2, carbon: 2.10, reserves: 73.0 },
    { name: "Jwaneng", country: "Botswana", mineral: "Diamonds", grade: 1.25, esg: 88, capex: 500, sovereign: 50, geopolitical: 1.8, carbon: 0.40, reserves: 166.0 },
    { name: "Songwe Hill", country: "Malawi", mineral: "Rare Earths", grade: 1.50, esg: 70, capex: 180, sovereign: 15, geopolitical: 3.1, carbon: 0.95, reserves: 21.0 }
  ];

  // Unique list of Countries and Minerals for options
  const ALL_COUNTRIES = ["DRC", "South Africa", "Zambia", "Guinea", "Zimbabwe", "Botswana", "Malawi", "Ghana", "Mali", "Namibia"];
  const ALL_MINERALS = ["Copper", "Cobalt", "Lithium", "Gold", "Platinum", "Rare Earths", "Diamonds", "Uranium", "Iron Ore"];

  // Configurator React state hooks
  const [selectedCountries, setSelectedCountries] = useState<Set<string>>(() => new Set(ALL_COUNTRIES));
  const [selectedMinerals, setSelectedMinerals] = useState<Set<string>>(() => new Set(ALL_MINERALS));
  const [xAxisMetric, setXAxisMetric] = useState<string>("esg");
  const [yAxisMetric, setYAxisMetric] = useState<string>("grade");
  const [chartType, setChartType] = useState<"scatter" | "bar">("scatter");

  // Dynamic filter lists
  const toggleCountry = (country: string) => {
    setSelectedCountries((prev) => {
      const next = new Set(prev);
      if (next.has(country)) next.delete(country);
      else next.add(country);
      return next;
    });
  };

  const toggleMineral = (mineral: string) => {
    setSelectedMinerals((prev) => {
      const next = new Set(prev);
      if (next.has(mineral)) next.delete(mineral);
      else next.add(mineral);
      return next;
    });
  };

  const setAllCountries = (all: boolean) => {
    setSelectedCountries(all ? new Set(ALL_COUNTRIES) : new Set());
  };

  const [aiPromptInput, setAiPromptInput] = useState("");

  const handleAIPromptConfig = (promptText: string) => {
    if (!promptText.trim()) return;
    setIsTyping(true);

    const text = promptText.toLowerCase();

    // 1. Countries Parser
    const newCountries = new Set<string>();
    if (text.includes("drc") || text.includes("congo")) newCountries.add("DRC");
    if (text.includes("south africa") || text.includes("rsa") || text.includes("eskom")) newCountries.add("South Africa");
    if (text.includes("zambia")) newCountries.add("Zambia");
    if (text.includes("guinea")) newCountries.add("Guinea");
    if (text.includes("zimbabwe") || text.includes("zim")) newCountries.add("Zimbabwe");
    if (text.includes("botswana")) newCountries.add("Botswana");
    if (text.includes("malawi")) newCountries.add("Malawi");
    if (text.includes("ghana")) newCountries.add("Ghana");
    if (text.includes("mali")) newCountries.add("Mali");
    if (text.includes("namibia")) newCountries.add("Namibia");

    // 2. Minerals Parser
    const newMinerals = new Set<string>();
    if (text.includes("copper")) newMinerals.add("Copper");
    if (text.includes("cobalt")) newMinerals.add("Cobalt");
    if (text.includes("lithium")) newMinerals.add("Lithium");
    if (text.includes("gold")) newMinerals.add("Gold");
    if (text.includes("platinum") || text.includes("pgm")) newMinerals.add("Platinum");
    if (text.includes("rare earth") || text.includes("ree")) newMinerals.add("Rare Earths");
    if (text.includes("diamond")) newMinerals.add("Diamonds");
    if (text.includes("uranium")) newMinerals.add("Uranium");
    if (text.includes("iron")) newMinerals.add("Iron Ore");

    // 3. X-Axis
    let targetX = xAxisMetric;
    if (text.includes("esg") || text.includes("governance") || text.includes("social")) targetX = "esg";
    else if (text.includes("capex") || text.includes("capital cost") || text.includes("investment")) targetX = "capex";
    else if (text.includes("sovereign") || text.includes("state stake") || text.includes("jv")) targetX = "sovereign";
    else if (text.includes("geopolitical") || text.includes("geopolitics") || text.includes("political")) targetX = "geopolitical";

    // 4. Y-Axis
    let targetY = yAxisMetric;
    if (text.includes("grade") || text.includes("purity")) targetY = "grade";
    else if (text.includes("carbon") || text.includes("emission") || text.includes("intensity")) targetY = "carbon";
    else if (text.includes("reserve") || text.includes("tonnage") || text.includes("volume")) targetY = "reserves";
    else if (text.includes("capex") || text.includes("capital")) targetY = "capex";

    // 5. Chart Type
    let targetChart = chartType;
    if (text.includes("bar") || text.includes("column") || text.includes("histogram")) targetChart = "bar";
    if (text.includes("scatter") || text.includes("correlation") || text.includes("matrix") || text.includes("quadrant")) targetChart = "scatter";

    setTimeout(() => {
      if (newCountries.size > 0) setSelectedCountries(newCountries);
      if (newMinerals.size > 0) setSelectedMinerals(newMinerals);
      setXAxisMetric(targetX);
      setYAxisMetric(targetY);
      setChartType(targetChart);
      setIsTyping(false);

      import("sonner").then(({ toast }) => {
        toast.success("AI Copilot updated report configuration based on your prompt!");
      });
    }, 1200);
  };

  const { user, upgrade, downgrade } = useAuth();
  const [selectedPrompt, setSelectedPrompt] = useState<number | null>(null);
  const [aiResponse, setAiResponse] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [chatHistory, setChatHistory] = useState<{ q: string; a: string; score?: number }[]>([]);
  const [customInput, setCustomInput] = useState("");

  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isPro = user?.tier === "pro";

  // Handle preset AI prompts click
  const handlePromptClick = (index: number) => {
    if (isTyping) return;
    const prompt = PROMPTS[index];
    setSelectedPrompt(index);
    setIsTyping(true);
    setAiResponse("");

    let i = 0;
    const fullText = prompt.a;
    const speed = 8; // typing speed ms

    const timer = setInterval(() => {
      if (i < fullText.length) {
        setAiResponse((prev) => prev + fullText.charAt(i));
        i++;
      } else {
        clearInterval(timer);
        setIsTyping(false);
        setChatHistory((prev) => [
          { q: prompt.q, a: prompt.a, score: prompt.riskScore },
          ...prev,
        ]);
      }
    }, speed);
  };

  // Handle custom question submit
  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim() || isTyping) return;

    const query = customInput;
    setCustomInput("");
    setIsTyping(true);
    setAiResponse("");

    const mockResponse = `### **AI Synthesis: "${query}"**

**1. Geopolitical Sentiment Analysis**
*   This region exhibits elevated regulatory volatility. The sovereign mining tax regime has been updated twice in the past 18 months, indicating a trend toward resource nationalism.
*   **Infrastructure Reliability**: Logistic corridors are congested, but international mining consortiums are financing bypass highways.

**2. Grade & Supply Correlation**
*   Deposits in this area are generally high-grade, offsetting the elevated logistical cost base.
*   **Supply Risk Profile**: ESG scores remain critical due to water scarcity and grid reliance.

**3. AI Recommendation**
*   Joint-venture partnerships with local black-empowerment or state companies are highly recommended to secure long-term mining concession stability. Ensure sovereign dispute clauses are structured under international arbitration courts.`;

    let i = 0;
    const speed = 8;
    const timer = setInterval(() => {
      if (i < mockResponse.length) {
        setAiResponse((prev) => prev + mockResponse.charAt(i));
        i++;
      } else {
        clearInterval(timer);
        setIsTyping(false);
        setChatHistory((prev) => [{ q: query, a: mockResponse, score: 55 }, ...prev]);
      }
    }, speed);
  };

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <Topbar
        onUpgrade={() => setUpgradeOpen(true)}
        onToggleNews={() => {}}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <div className="flex flex-1 overflow-hidden">
        <AppSidebar
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenHelp={() => setHelpOpen(true)}
        />

        <main className="relative flex-1 overflow-y-auto p-6 bg-background">
          {/* Demo Control Utility Banner */}
          <div className="mb-4 flex items-center justify-between rounded-xl border border-primary/20 bg-primary/5 px-4 py-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              <span className="font-medium">Demo Control Utility:</span>
              <span className="text-muted-foreground">Test gated screens or pro dashboards instantly.</span>
            </div>
            <div className="flex gap-2">
              {isPro ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={downgrade}
                  className="h-7 rounded-lg border-border text-[10px] uppercase tracking-wider gap-1.5 hover:bg-destructive/10 hover:text-destructive transition-all"
                >
                  <Undo2 className="h-3 w-3" /> Downgrade to Free (Lock)
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="default"
                  onClick={upgrade}
                  className="h-7 rounded-lg text-[10px] uppercase tracking-wider gap-1.5 bg-primary hover:bg-primary/90 transition-all font-semibold"
                >
                  <Sparkles className="h-3 w-3" /> Upgrade to Pro (Demo Bypass)
                </Button>
              )}
            </div>
          </div>

          {!isPro ? (
            /* Gated access sheet (beautiful paywall) */
            <div className="flex min-h-[80vh] flex-col items-center justify-center p-4">
              <div className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-border/80 bg-card/65 p-8 shadow-2xl backdrop-blur-xl text-center">
                <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-primary via-accent to-primary" />
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 border border-primary/20 text-primary shadow-[0_0_15px_rgba(var(--primary),0.25)]">
                  <Lock className="h-6 w-6" />
                </div>

                <h2 className="mt-6 font-display text-3xl font-bold tracking-tight">
                  AfriMin Intelligence Hub
                </h2>
                <p className="mx-auto mt-3 max-w-lg text-sm text-muted-foreground">
                  Access institutional-grade mineral reporting, geopolitical risk matrices, and multi-year supply projections matching Wood Mackenzie standards.
                </p>

                <div className="mt-8 grid grid-cols-1 gap-3 text-left sm:grid-cols-2">
                  <div className="flex items-start gap-3 rounded-xl border border-border/40 bg-background/35 p-3.5">
                    <BrainCircuit className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider">AI Mining Analyst</h4>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Query complex regulatory shifts and logistics corridors with live AI synthesis.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl border border-border/40 bg-background/35 p-3.5">
                    <TrendingUp className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider">2030 Supply Forecasts</h4>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Interactive multi-year models mapping battery metal output and refining constraints.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl border border-border/40 bg-background/35 p-3.5">
                    <Globe className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider">Geopolitical Risk Matrix</h4>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Jurisdictional ratings covering power outages, logistics, and resource nationalism.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl border border-border/40 bg-background/35 p-3.5">
                    <FileSpreadsheet className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider">Wood Mac Intelligence</h4>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Detailed ore reserve, operational grade, and corporate ownership breakdowns.
                      </p>
                    </div>
                  </div>
                </div>

                <Separator className="my-8 bg-border/60" />

                <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Button
                    onClick={upgrade}
                    className="w-full sm:w-auto px-6 py-5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/95 flex items-center justify-center gap-2 text-sm font-semibold shadow-lg shadow-primary/20 hover:-translate-y-0.5 hover:scale-[1.02] transition-all"
                  >
                    <Sparkles className="h-4 w-4" /> Demo Bypass: Unlock Instantly
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setUpgradeOpen(true)}
                    className="w-full sm:w-auto px-6 py-5 rounded-xl border-border bg-transparent hover:bg-secondary text-sm flex items-center justify-center gap-1.5 transition-all"
                  >
                    Enterprise License <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            /* Premium Pro Intelligence Cockpit */
            <div className="space-y-6 animate-in fade-in duration-500">
              {/* Header block */}
              <div className="flex flex-col justify-between gap-4 border-b border-border/60 pb-5 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.25em] text-primary font-bold">
                    <FileBarChart className="h-3.5 w-3.5" /> AfriMin Intelligence Hub
                  </div>
                  <h1 className="mt-1.5 font-display text-3xl font-bold leading-none tracking-tight">
                    Institutional Reports & Insights
                  </h1>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Analytical synthesis, supply forecasts, and interactive AI mineral copilot.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" className="border-border text-xs gap-1.5 rounded-lg">
                    <Download className="h-3.5 w-3.5" /> Export PDF Report
                  </Button>
                  <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 text-xs gap-1.5 rounded-lg">
                    <Sparkles className="h-3.5 w-3.5 animate-pulse" /> AI Synthesis Brief
                  </Button>
                </div>
              </div>

              {/* Main dual-column container */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                {/* Column Left: AI Mining Copilot Chat (Span 5) */}
                <div className="lg:col-span-5 flex flex-col rounded-2xl border border-border/70 bg-card/65 p-4 shadow-xl backdrop-blur-xl h-[680px]">
                  <div className="flex items-center gap-2 border-b border-border/50 pb-3 mb-3">
                    <div className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 text-primary border border-primary/20">
                      <BrainCircuit className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold leading-none">AI Mining Analyst</h3>
                      <span className="text-[10px] text-primary flex items-center gap-1 mt-0.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary animate-ping" />
                        Online · Ready to Synthesize
                      </span>
                    </div>
                  </div>

                  {/* Prepopulated prompt buttons */}
                  <div className="space-y-2 mb-3">
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Suggested Prompts</span>
                    <div className="flex flex-col gap-1.5">
                      {PROMPTS.map((p, idx) => (
                        <button
                          key={idx}
                          disabled={isTyping}
                          onClick={() => handlePromptClick(idx)}
                          className={`flex items-start text-left p-2 rounded-lg border text-xs transition-all ${
                            selectedPrompt === idx
                              ? "bg-primary/10 border-primary text-foreground"
                              : "bg-background/40 border-border/60 text-muted-foreground hover:border-primary/40 hover:bg-secondary/40 hover:text-foreground"
                          }`}
                        >
                          <Send className="mr-2 h-3 w-3 mt-0.5 shrink-0 text-primary" />
                          <span className="line-clamp-1 font-medium">{p.q}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Response Screen */}
                  <div className="flex-1 rounded-xl border border-border/50 bg-background/55 p-3 overflow-hidden flex flex-col">
                    <ScrollArea className="flex-1 pr-2">
                      {chatHistory.length === 0 && !isTyping ? (
                        <div className="flex flex-col items-center justify-center text-center h-[260px] text-muted-foreground p-4">
                          <Sparkles className="h-8 w-8 text-primary/40 mb-2 animate-bounce" />
                          <h4 className="text-xs font-semibold uppercase tracking-wider">Awaiting Inquiry</h4>
                          <p className="text-xs max-w-[240px] mt-1">
                            Click one of the suggested prompts above or write a custom question below to stream deep institutional analysis.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {/* Streaming / Current Typist Response */}
                          {isTyping && (
                            <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 relative">
                              <span className="absolute top-2 right-2 text-[9px] uppercase font-semibold text-primary animate-pulse tracking-wider">AI Streaming</span>
                              <div className="prose prose-sm dark:prose-invert font-sans text-xs leading-relaxed text-foreground whitespace-pre-wrap">
                                {aiResponse}
                              </div>
                            </div>
                          )}

                          {/* Historical responses */}
                          {chatHistory.map((item, idx) => (
                            <div key={idx} className="space-y-2 border-b border-border/30 pb-3 last:border-0 last:pb-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-semibold text-xs text-primary bg-primary/15 px-2 py-0.5 rounded-md">Query</span>
                                {item.score && (
                                  <span className="text-[10px] uppercase font-mono text-destructive flex items-center gap-1">
                                    <ShieldAlert className="h-3 w-3" /> Risk score: {item.score}/100
                                  </span>
                                )}
                              </div>
                              <p className="text-xs font-medium pl-1 text-foreground">{item.q}</p>
                              <div className="rounded-lg border border-border/40 bg-secondary/35 p-3 prose prose-sm dark:prose-invert font-sans text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap">
                                {item.a}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                  </div>

                  {/* Input form */}
                  <form onSubmit={handleCustomSubmit} className="mt-3 flex gap-2">
                    <input
                      type="text"
                      disabled={isTyping}
                      value={customInput}
                      onChange={(e) => setCustomInput(e.target.value)}
                      placeholder="Ask the AI Analyst something else..."
                      className="flex-1 h-9 rounded-lg border border-border bg-background/50 px-3 text-xs focus:outline-none focus:border-primary transition-all text-foreground"
                    />
                    <Button type="submit" disabled={isTyping || !customInput.trim()} size="sm" className="h-9 w-9 p-0 bg-primary hover:bg-primary/90 rounded-lg">
                      <Send className="h-3.5 w-3.5" />
                    </Button>
                  </form>
                </div>

                {/* Column Right: Advanced Investor Cockpit (Span 7) */}
                <div className="lg:col-span-7 flex flex-col h-[680px]">
                  <Tabs defaultValue="supply" className="flex flex-col h-full">
                    <TabsList className="grid w-full grid-cols-5 bg-secondary/40 border border-border/60 p-1 rounded-xl shrink-0">
                      <TabsTrigger value="supply" className="text-[10px] sm:text-[11px] py-1.5 rounded-lg font-medium cursor-pointer transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Supply & Reserves</TabsTrigger>
                      <TabsTrigger value="costs" className="text-[10px] sm:text-[11px] py-1.5 rounded-lg font-medium cursor-pointer transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Costs & Margins</TabsTrigger>
                      <TabsTrigger value="esg" className="text-[10px] sm:text-[11px] py-1.5 rounded-lg font-medium cursor-pointer transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">ESG & JV Shares</TabsTrigger>
                      <TabsTrigger value="risk" className="text-[10px] sm:text-[11px] py-1.5 rounded-lg font-medium cursor-pointer transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">Risk & Lifecycles</TabsTrigger>
                      <TabsTrigger value="builder" className="text-[10px] sm:text-[11px] py-1.5 rounded-lg font-semibold cursor-pointer transition-all text-primary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground flex items-center justify-center gap-1"><Sparkles className="h-3 w-3 animate-pulse" /> Dynamic Builder</TabsTrigger>
                    </TabsList>

                    <ScrollArea className="flex-1 mt-4 pr-2">
                      {/* Tab 1: Supply & Reserves */}
                      <TabsContent value="supply" className="space-y-4 outline-none">
                        {/* Row 1: Area Chart (Supply Forecasts) */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 rounded-2xl border border-border/70 bg-card/65 p-4 shadow-xl backdrop-blur-xl">
                          <div className="md:col-span-8 flex flex-col h-[260px]">
                            <div className="flex items-center justify-between mb-2">
                              <div>
                                <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                                  <TrendingUp className="h-4 w-4 text-primary" /> Supply Projections (2024–2030)
                                </h3>
                                <p className="text-[9px] text-muted-foreground">Annual forecasts in millions of tonnes (Copper) & kilotonnes (Cobalt/Lithium)</p>
                              </div>
                            </div>
                            <div className="flex-1 w-full mt-2">
                              <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={forecastData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                                  <defs>
                                    <linearGradient id="colorCopper" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorCobalt" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="5%" stopColor="#eab308" stopOpacity={0.4} />
                                      <stop offset="95%" stopColor="#eab308" stopOpacity={0} />
                                    </linearGradient>
                                    <linearGradient id="colorLithium" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4} />
                                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                    </linearGradient>
                                  </defs>
                                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.4} />
                                  <XAxis dataKey="year" stroke="var(--muted-foreground)" fontSize={9} tickLine={false} />
                                  <YAxis stroke="var(--muted-foreground)" fontSize={9} tickLine={false} />
                                  <ChartTooltip
                                    contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "10px" }}
                                  />
                                  <Legend wrapperStyle={{ fontSize: "9px", marginTop: "5px" }} />
                                  <Area type="monotone" dataKey="Copper" name="Copper (Mt)" stroke="#10b981" fillOpacity={1} fill="url(#colorCopper)" strokeWidth={1.5} />
                                  <Area type="monotone" dataKey="Cobalt" name="Cobalt (kt)" stroke="#eab308" fillOpacity={1} fill="url(#colorCobalt)" strokeWidth={1.5} />
                                  <Area type="monotone" dataKey="Lithium" name="Lithium (kt)" stroke="#ef4444" fillOpacity={1} fill="url(#colorLithium)" strokeWidth={1.5} />
                                </AreaChart>
                              </ResponsiveContainer>
                            </div>
                          </div>
                          {/* AI Forecast Brief */}
                          <div className="md:col-span-4 flex flex-col justify-between border-t md:border-t-0 md:border-l border-border/50 pt-3 md:pt-0 md:pl-4">
                            <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.18em] text-primary font-bold">
                              <Sparkles className="h-3 w-3 animate-pulse" /> AI Forecast Brief
                            </div>
                            <div className="flex-1 mt-2 text-[10px] leading-relaxed text-muted-foreground space-y-2">
                              <p>
                                <strong className="text-foreground">Supply Surge:</strong> Critical transition metals are poised for a massive CAGR of <span className="text-primary font-mono font-bold">+18.4%</span> through 2030, driven by battery demand.
                              </p>
                              <p>
                                <strong className="text-foreground">Logistical Hubs:</strong> Developers securing early rail capacity on the Angolan **Lobito Corridor** enjoy a significant logistics cost and lead-time advantage.
                              </p>
                            </div>
                            <div className="mt-3 flex items-center justify-between bg-primary/5 rounded-lg border border-primary/20 px-2 py-1">
                              <span className="text-[9px] text-muted-foreground uppercase">Supply Outlook</span>
                              <Badge variant="outline" className="border-primary text-[9px] py-0 text-primary font-mono font-bold bg-primary/10">Strong Growth</Badge>
                            </div>
                          </div>
                        </div>

                        {/* Row 2: Stacked Bar Reserves Capacity */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 rounded-2xl border border-border/70 bg-card/65 p-4 shadow-xl backdrop-blur-xl">
                          <div className="md:col-span-8 flex flex-col h-[260px]">
                            <div className="mb-2">
                              <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                                <PieChart className="h-4 w-4 text-accent" /> Regional Reserve Share Dominance
                              </h3>
                              <p className="text-[9px] text-muted-foreground">Proportion of regional resources (%) by key critical mining nations</p>
                            </div>
                            <div className="flex-1 w-full mt-1">
                              <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={reserveShareData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.3} />
                                  <XAxis dataKey="country" stroke="var(--muted-foreground)" fontSize={9} />
                                  <YAxis stroke="var(--muted-foreground)" fontSize={9} />
                                  <ChartTooltip
                                    contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "10px" }}
                                  />
                                  <Legend wrapperStyle={{ fontSize: "8px" }} />
                                  <Bar dataKey="Copper" stackId="a" fill="#10b981" />
                                  <Bar dataKey="Cobalt" stackId="a" fill="#eab308" />
                                  <Bar dataKey="Lithium" stackId="a" fill="#ef4444" />
                                  <Bar dataKey="RareEarths" name="REE" stackId="a" fill="#a855f7" />
                                </BarChart>
                              </ResponsiveContainer>
                            </div>
                          </div>
                          {/* AI Reserves Brief */}
                          <div className="md:col-span-4 flex flex-col justify-between border-t md:border-t-0 md:border-l border-border/50 pt-3 md:pt-0 md:pl-4">
                            <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.18em] text-primary font-bold">
                              <Sparkles className="h-3 w-3 animate-pulse" /> AI Reserves Brief
                            </div>
                            <div className="flex-1 mt-2 text-[10px] leading-relaxed text-muted-foreground space-y-2">
                              <p>
                                <strong className="text-foreground">Sovereign Monopolies:</strong> The DRC holds a massive consolidated copper-cobalt lock, while Zimbabwe and South Africa control the bulk of lithium and highly prized heavy rare earths.
                              </p>
                              <p>
                                <strong className="text-foreground">Key Action:</strong> Multi-mineral procurement portfolios should split regional concentration to safeguard against local regulatory updates.
                              </p>
                            </div>
                            <div className="mt-3 flex items-center justify-between bg-primary/5 rounded-lg border border-primary/20 px-2 py-1">
                              <span className="text-[9px] text-muted-foreground uppercase">Geographic Spread</span>
                              <Badge variant="outline" className="border-primary text-[9px] py-0 text-primary font-mono font-bold bg-primary/10">High Concentration</Badge>
                            </div>
                          </div>
                        </div>
                      </TabsContent>

                      {/* Tab 2: Costs & Margins (AISC profit margins, Capex IRR Scenario Matrix) */}
                      <TabsContent value="costs" className="space-y-4 outline-none">
                        {/* AISC cost curve stacked bar */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 rounded-2xl border border-border/70 bg-card/65 p-4 shadow-xl backdrop-blur-xl">
                          <div className="md:col-span-8 flex flex-col h-[260px]">
                            <div>
                              <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                                <Coins className="h-4 w-4 text-emerald-500" /> AISC Cost Curve & Operating Margins
                              </h3>
                              <p className="text-[9px] text-muted-foreground">All-in Sustaining Costs (AISC) normalized as a percentage (%) of current spot price</p>
                            </div>
                            <div className="flex-1 w-full mt-2">
                              <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={aiscMarginData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.3} />
                                  <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={8} tickLine={false} />
                                  <YAxis stroke="var(--muted-foreground)" fontSize={9} />
                                  <ChartTooltip
                                    contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "10px" }}
                                  />
                                  <Legend wrapperStyle={{ fontSize: "8px" }} />
                                  <Bar dataKey="cost" name="AISC Cost (% of Spot)" stackId="cost_margin" fill="#ef4444" opacity={0.8} />
                                  <Bar dataKey="margin" name="Operating Margin (%)" stackId="cost_margin" fill="#10b981" />
                                </BarChart>
                              </ResponsiveContainer>
                            </div>
                          </div>
                          {/* AI Profitability Brief */}
                          <div className="md:col-span-4 flex flex-col justify-between border-t md:border-t-0 md:border-l border-border/50 pt-3 md:pt-0 md:pl-4">
                            <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.18em] text-primary font-bold">
                              <Sparkles className="h-3 w-3 animate-pulse" /> AI Profitability Brief
                            </div>
                            <div className="flex-1 mt-2 text-[10px] leading-relaxed text-muted-foreground space-y-2">
                              <p>
                                <strong className="text-foreground">Margin Highlights:</strong> Premium gold assets in Ghana (Ahafo) and copper assets in DRC (Kamoa-Kakula) achieve massive <span className="text-primary font-semibold font-mono">52% - 65% margins</span> due to high grades.
                              </p>
                              <p>
                                <strong className="text-foreground">Cobalt Sensitivity:</strong> Mutanda sits at <span className="text-destructive font-semibold font-mono">82% cost-to-spot ratio</span>, showing high vulnerability to price dips.
                              </p>
                            </div>
                            <div className="mt-3 flex items-center justify-between bg-primary/5 rounded-lg border border-primary/20 px-2 py-1">
                              <span className="text-[9px] text-muted-foreground uppercase">Capital Yield</span>
                              <Badge variant="outline" className="border-primary text-[9px] py-0 text-primary font-mono font-bold bg-primary/10">Grade Dependent</Badge>
                            </div>
                          </div>
                        </div>

                        {/* CapEx & IRR scenario matrix */}
                        <div className="rounded-2xl border border-border/70 bg-card/65 p-4 shadow-xl backdrop-blur-xl">
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                                <Activity className="h-4 w-4 text-primary" /> Capital Allocation & Scenario Sensitivity
                              </h3>
                              <p className="text-[9px] text-muted-foreground">Internal Rate of Return (IRR %) models across standard price scenarios</p>
                            </div>
                            <Badge variant="outline" className="text-[9px] font-mono border-primary/30 text-primary uppercase">Investor View</Badge>
                          </div>

                          <div className="overflow-x-auto mt-2">
                            <table className="w-full text-left border-collapse text-[11px]">
                              <thead>
                                <tr className="border-b border-border/60 text-muted-foreground">
                                  <th className="py-1.5 font-medium">Major Asset</th>
                                  <th className="py-1.5 font-medium text-center">CapEx Intensity</th>
                                  <th className="py-1.5 font-medium text-center text-destructive">Downside IRR</th>
                                  <th className="py-1.5 font-medium text-center text-amber-500">Base IRR</th>
                                  <th className="py-1.5 font-medium text-center text-primary">Consensus IRR</th>
                                  <th className="py-1.5 font-medium text-right">Payback (Yrs)</th>
                                </tr>
                              </thead>
                              <tbody>
                                {capexIrrData.map((row) => (
                                  <tr key={row.name} className="border-b border-border/30 hover:bg-secondary/25 transition-colors">
                                    <td className="py-2 font-semibold text-foreground">{row.name}</td>
                                    <td className="py-2 text-center font-mono font-semibold">${row.capex}M</td>
                                    <td className="py-2 text-center font-mono text-destructive bg-destructive/5">{row.irrDownside}%</td>
                                    <td className="py-2 text-center font-mono text-amber-500 bg-amber-500/5">{row.irrBase}%</td>
                                    <td className="py-2 text-center font-mono text-primary bg-primary/5">{row.irrConsensus}%</td>
                                    <td className="py-2 text-right font-mono text-foreground">{row.payback} yrs</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          {/* AI CapEx briefing */}
                          <div className="mt-3 border-t border-border/40 pt-2 text-[10px] leading-relaxed text-muted-foreground">
                            <p>
                              <strong className="text-foreground">IRR Sensitivity Analysis:</strong> Simandou's $6.2B heavy infrastructure CapEx profile requires a prolonged <span className="text-foreground">5.5-year payback</span>, placing significant reliance on long-term high-grade iron ore premiums, whereas junior rare-earths assets present highly agile, fast-payback entries.
                            </p>
                          </div>
                        </div>
                      </TabsContent>

                      {/* Tab 3: ESG, Power & JV Shares */}
                      <TabsContent value="esg" className="space-y-4 outline-none">
                        {/* ESG Grade vs Score Scatter Plot */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 rounded-2xl border border-border/70 bg-card/65 p-4 shadow-xl backdrop-blur-xl">
                          <div className="md:col-span-8 flex flex-col h-[260px]">
                            <div className="mb-2">
                              <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                                <Grid className="h-4 w-4 text-primary" /> Grade vs ESG Risk Matrix
                              </h3>
                              <p className="text-[9px] text-muted-foreground">Isolating asset quality. Higher ESG score indicates lower ESG risk.</p>
                            </div>
                            <div className="flex-1 w-full mt-1">
                              <ResponsiveContainer width="100%" height="100%">
                                <ScatterChart margin={{ top: 10, right: 10, bottom: 0, left: -20 }}>
                                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.3} />
                                  <XAxis type="number" dataKey="esg" name="ESG Score" stroke="var(--muted-foreground)" fontSize={9} label={{ value: "ESG Score", position: "insideBottom", offset: -2, fontSize: 8 }} />
                                  <YAxis type="number" dataKey="grade" name="Grade" stroke="var(--muted-foreground)" fontSize={9} />
                                  <ZAxis type="number" dataKey="reserves" range={[40, 400]} name="Reserves" unit="Mt" />
                                  <ChartTooltip
                                    cursor={{ strokeDasharray: "3 3" }}
                                    contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "10px" }}
                                  />
                                  <Scatter name="Assets" data={esgGradeData} fill="#10b981" line={false} />
                                </ScatterChart>
                              </ResponsiveContainer>
                            </div>
                          </div>
                          {/* AI ESG Brief */}
                          <div className="md:col-span-4 flex flex-col justify-between border-t md:border-t-0 md:border-l border-border/50 pt-3 md:pt-0 md:pl-4">
                            <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.18em] text-primary font-bold">
                              <Sparkles className="h-3 w-3 animate-pulse" /> AI Quadrant Brief
                            </div>
                            <div className="flex-1 mt-2 text-[10px] leading-relaxed text-muted-foreground space-y-2">
                              <p>
                                <strong className="text-foreground">ESG Quadrants:</strong> Premium operators like **Jwaneng** and **Mogalakwena** sit in the high-grade, high-ESG safety quadrant, securing preferential borrowing terms from global climate funds.
                              </p>
                            </div>
                            <div className="mt-3 flex items-center justify-between bg-primary/5 rounded-lg border border-primary/20 px-2 py-1">
                              <span className="text-[9px] text-muted-foreground uppercase">ESG Alignment</span>
                              <Badge variant="outline" className="border-primary text-[9px] py-0 text-primary font-mono font-bold bg-primary/10">Cap-Aligned</Badge>
                            </div>
                          </div>
                        </div>

                        {/* Power Source Dependency & Decarbonization */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 rounded-2xl border border-border/70 bg-card/65 p-4 shadow-xl backdrop-blur-xl">
                          <div className="md:col-span-8 flex flex-col h-[240px]">
                            <div>
                              <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                                <Flame className="h-4 w-4 text-orange-500" /> Operational Power Dependency Mix (%)
                              </h3>
                              <p className="text-[9px] text-muted-foreground">Clean grid vs renewable solar vs diesel generator carbon base</p>
                            </div>
                            <div className="flex-1 w-full mt-2">
                              <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={assetPowerMixData} layout="vertical" margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.3} />
                                  <XAxis type="number" stroke="var(--muted-foreground)" fontSize={9} />
                                  <YAxis dataKey="name" type="category" stroke="var(--muted-foreground)" fontSize={8} width={90} />
                                  <ChartTooltip
                                    contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "10px" }}
                                  />
                                  <Legend wrapperStyle={{ fontSize: "8px" }} />
                                  <Bar dataKey="grid" name="Clean/Sovereign Grid" stackId="power" fill="#10b981" />
                                  <Bar dataKey="solar" name="Renewable Solar/Battery" stackId="power" fill="#eab308" />
                                  <Bar dataKey="diesel" name="Diesel Generators" stackId="power" fill="#ef4444" />
                                </BarChart>
                              </ResponsiveContainer>
                            </div>
                          </div>
                          {/* AI Decarbonization brief */}
                          <div className="md:col-span-4 flex flex-col justify-between border-t md:border-t-0 md:border-l border-border/50 pt-3 md:pt-0 md:pl-4">
                            <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.18em] text-primary font-bold">
                              <Sparkles className="h-3 w-3 animate-pulse" /> AI Decarbonization Brief
                            </div>
                            <div className="flex-1 mt-2 text-[10px] leading-relaxed text-muted-foreground space-y-2">
                              <p>
                                <strong className="text-foreground">Carbon Metrics:</strong> DRC Kamoa mine reports a very low carbon intensity of <span className="text-primary font-mono font-bold">0.22 tCO2e/t</span> due to Grid Hydro.
                              </p>
                              <p>
                                <strong className="text-foreground">High Footprint:</strong> Simandou's heavy diesel relies on solar grid infrastructure expansions to lower its <span className="text-destructive font-mono">4.80 tCO2e/t</span> intensity.
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Corporate & Sovereign JV shares */}
                        <div className="rounded-2xl border border-border/70 bg-card/65 p-4 shadow-xl backdrop-blur-xl">
                          <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                            <Scale className="h-4 w-4 text-primary" /> Corporate & Sovereign JV Alignment Split
                          </h3>
                          <p className="text-[9px] text-muted-foreground">National state equity vs foreign private capital share percentages</p>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
                            {corporateOwnershipData.map((row) => (
                              <div key={row.name} className="border border-border/60 bg-background/45 rounded-xl p-3 flex flex-col justify-between">
                                <div className="flex items-start justify-between">
                                  <div>
                                    <h4 className="text-xs font-semibold text-foreground">{row.name}</h4>
                                    <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">{row.owner}</p>
                                  </div>
                                  <Badge className="text-[8px] bg-primary/10 text-primary border-primary/20 py-0 uppercase">Sovereign JV</Badge>
                                </div>
                                <div className="mt-3">
                                  <div className="flex items-center justify-between text-[10px] mb-1 font-mono">
                                    <span className="text-muted-foreground">State Ownership</span>
                                    <span className="text-primary font-bold">{row.sovereign}%</span>
                                  </div>
                                  <div className="h-1.5 rounded-full bg-secondary overflow-hidden flex">
                                    <div className="h-full bg-primary" style={{ width: `${row.sovereign}%` }} />
                                    <div className="h-full bg-primary/20" style={{ width: `${row.foreign}%` }} />
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                          <div className="mt-3 border-t border-border/40 pt-2 text-[10px] leading-relaxed text-muted-foreground">
                            <p>
                              <strong className="text-foreground">JV Strategic Alignment:</strong> De Beers' 50/50 corporate partnership in Botswana (Jwaneng) is rated the absolute benchmark for sovereign relations, vastly minimizing regional nationalization and tax escalation threats.
                            </p>
                          </div>
                        </div>
                      </TabsContent>

                      {/* Tab 4: Risk & Concession Lifecycles */}
                      <TabsContent value="risk" className="space-y-4 outline-none">
                        {/* Geopolitical Risk Index Table */}
                        <div className="rounded-2xl border border-border/70 bg-card/65 p-4 shadow-xl backdrop-blur-xl">
                          <div>
                            <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                              <ShieldAlert className="h-4 w-4 text-destructive" /> Geopolitical Risk Matrix
                            </h3>
                            <p className="text-[9px] text-muted-foreground">Evaluating risk parameters (0 = Safe, 10 = High Deficit) for key African mining hubs</p>
                          </div>

                          <div className="mt-3 overflow-x-auto">
                            <table className="w-full text-left border-collapse text-xs">
                              <thead>
                                <tr className="border-b border-border/60 text-muted-foreground">
                                  <th className="py-2 font-medium">Jurisdiction</th>
                                  <th className="py-2 font-medium flex items-center gap-1"><Globe className="h-3.5 w-3.5" /> Geopolitical</th>
                                  <th className="py-2 font-medium"><Truck className="h-3.5 w-3.5 inline mr-1" />Logistics</th>
                                  <th className="py-2 font-medium"><Scale className="h-3.5 w-3.5 inline mr-1" />Regulatory</th>
                                  <th className="py-2 font-medium"><Flame className="h-3.5 w-3.5 inline mr-1" />Power Grid</th>
                                  <th className="py-2 font-medium text-right">Aggregate Threat</th>
                                </tr>
                              </thead>
                              <tbody>
                                {geoMatrix.map((row) => (
                                  <tr key={row.country} className="border-b border-border/30 hover:bg-secondary/25 transition-colors">
                                    <td className="py-2.5 font-semibold text-foreground">{row.country}</td>
                                    <td className="py-2.5">
                                      <span className={`font-mono px-2 py-0.5 rounded ${row.geopolitical >= 7 ? "text-destructive bg-destructive/10" : "text-amber-500 bg-amber-500/10"}`}>
                                        {row.geopolitical.toFixed(1)}
                                      </span>
                                    </td>
                                    <td className="py-2.5">
                                      <span className={`font-mono px-2 py-0.5 rounded ${row.logistics >= 7 ? "text-destructive bg-destructive/10" : "text-amber-500 bg-amber-500/10"}`}>
                                        {row.logistics.toFixed(1)}
                                      </span>
                                    </td>
                                    <td className="py-2.5">
                                      <span className={`font-mono px-2 py-0.5 rounded ${row.regulatory >= 7 ? "text-destructive bg-destructive/10" : "text-primary bg-primary/10"}`}>
                                        {row.regulatory.toFixed(1)}
                                      </span>
                                    </td>
                                    <td className="py-2.5">
                                      <span className={`font-mono px-2 py-0.5 rounded ${row.power >= 7 ? "text-destructive bg-destructive/10" : "text-amber-500 bg-amber-500/10"}`}>
                                        {row.power.toFixed(1)}
                                      </span>
                                    </td>
                                    <td className="py-2.5 text-right">
                                      <Badge className={`uppercase text-[9px] tracking-wider ${
                                        row.threat === "Extreme"
                                          ? "bg-destructive text-destructive-foreground hover:bg-destructive"
                                          : row.threat === "High"
                                          ? "bg-amber-600 text-white hover:bg-amber-600"
                                          : "bg-primary text-primary-foreground hover:bg-primary"
                                      }`}>
                                        {row.threat}
                                      </Badge>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* Operational lifecycle timelines */}
                        <div className="rounded-2xl border border-border/70 bg-card/65 p-4 shadow-xl backdrop-blur-xl">
                          <div className="flex items-center justify-between mb-2">
                            <div>
                              <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                                <Clock className="h-4 w-4 text-primary" /> Concession Operational Lifecycle Timeline
                              </h3>
                              <p className="text-[9px] text-muted-foreground">Milestones, development progress & estimated depletion metrics</p>
                            </div>
                            <Badge variant="outline" className="text-[9px] font-mono border-primary/20 text-primary bg-primary/5 uppercase">Lifecycles</Badge>
                          </div>

                          <div className="space-y-4 mt-3">
                            {lifecycleTimelineData.map((row) => (
                              <div key={row.name} className="border border-border/40 bg-background/45 rounded-xl p-3">
                                <div className="flex items-center justify-between text-xs mb-2">
                                  <span className="font-semibold text-foreground">{row.name}</span>
                                  <span className="text-[10px] text-muted-foreground font-mono">
                                    Est. Production: <strong className="text-primary">{row.estProd}</strong> · Depletion: <strong className="text-foreground">{row.depletion}</strong>
                                  </span>
                                </div>
                                <div className="relative">
                                  {/* Progress bar */}
                                  <div className="flex items-center justify-between text-[9px] mb-1 font-mono uppercase tracking-wider">
                                    <span className="text-muted-foreground">{row.stage} Phase</span>
                                    <span className="text-primary font-bold">{row.progress}% complete</span>
                                  </div>
                                  <div className="h-2 rounded-full bg-secondary overflow-hidden">
                                    <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${row.progress}%` }} />
                                  </div>
                                </div>
                                {/* CSS Concession Milestones */}
                                <div className="grid grid-cols-4 gap-1 text-[8px] text-center mt-2 uppercase font-semibold text-muted-foreground">
                                  <div className="text-primary flex flex-col items-center">
                                    <CheckCircle2 className="h-3 w-3 text-primary mb-0.5" /> Exploration
                                  </div>
                                  <div className="text-primary flex flex-col items-center">
                                    <CheckCircle2 className="h-3 w-3 text-primary mb-0.5" /> Feasibility
                                  </div>
                                  <div className={`flex flex-col items-center ${row.stage === "Construction" ? "text-primary font-bold animate-pulse" : ""}`}>
                                    <div className={`h-2 w-2 rounded-full mb-1 border-2 ${row.stage === "Construction" ? "bg-primary border-primary" : "border-border bg-secondary"}`} /> Construction
                                  </div>
                                  <div className="flex flex-col items-center">
                                    <div className="h-2 w-2 rounded-full mb-1 border-2 border-border bg-secondary" /> Commissioning
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                          {/* AI Lifecycle Brief */}
                          <div className="mt-3 border-t border-border/40 pt-2 text-[10px] leading-relaxed text-muted-foreground">
                            <p>
                              <strong className="text-foreground">Concession Lifecycle Takeaway:</strong> Simandou's construction has achieved an impressive <span className="text-foreground">85% mechanical progress</span>, maintaining a rigid pathway to late-2026 test production. Ensuring contract extensions remain secure throughout the long 40-year life-of-mine is critical for early amortisation.
                            </p>
                          </div>
                        </div>
                      </TabsContent>

                      {/* Tab 5: Dynamic Report Configurator */}
                      <TabsContent value="builder" className="space-y-4 outline-none">
                        {/* Section 1: Configurator Controls Panel */}
                        <div className="rounded-2xl border border-border/70 bg-card/65 p-4 shadow-xl backdrop-blur-xl space-y-3">
                          <div>
                            <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-primary">
                              <Sparkles className="h-4 w-4 animate-pulse" /> Custom Report Configurator
                            </h3>
                            <p className="text-[9px] text-muted-foreground">Select minerals, countries, and correlation axes to generate custom investor charts</p>
                          </div>

                          {/* Dynamic AI Copilot Command Input Bar */}
                          <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 flex flex-col gap-2">
                            <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.18em] text-primary font-bold">
                              <BrainCircuit className="h-3.5 w-3.5 animate-pulse text-primary" /> AI Report Configurator Copilot
                            </div>
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                handleAIPromptConfig(aiPromptInput);
                                setAiPromptInput("");
                              }}
                              className="flex gap-2"
                            >
                              <input
                                type="text"
                                value={aiPromptInput}
                                onChange={(e) => setAiPromptInput(e.target.value)}
                                placeholder="e.g. 'Compare Lithium and Cobalt capex vs carbon intensity in Zimbabwe and Guinea as a bar chart'"
                                className="flex-1 h-8 rounded-lg border border-primary/30 bg-background/55 px-3 text-[11px] focus:outline-none focus:border-primary text-foreground"
                              />
                              <Button type="submit" size="sm" className="h-8 bg-primary hover:bg-primary/95 text-[10px] uppercase font-bold tracking-wider font-sans cursor-pointer">
                                Configure Chart
                              </Button>
                            </form>
                            <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                              <span className="text-[8px] uppercase tracking-wider text-muted-foreground font-semibold">Try AI presets:</span>
                              <button
                                type="button"
                                onClick={() => handleAIPromptConfig("Correlate Gold ESG vs Grades in RSA and Ghana")}
                                className="text-[9px] text-primary hover:underline bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-md cursor-pointer"
                              >
                                "Gold ESG vs Grades RSA & Ghana"
                              </button>
                              <button
                                type="button"
                                onClick={() => handleAIPromptConfig("Compare Copper and Cobalt capex vs carbon in DRC as a bar chart")}
                                className="text-[9px] text-primary hover:underline bg-primary/10 border border-primary/20 px-2 py-0.5 rounded-md cursor-pointer"
                              >
                                "DRC Copper/Cobalt CapEx vs Carbon"
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-border/40 pt-3">
                            {/* Country selection badging */}
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between text-[10px] uppercase font-semibold text-muted-foreground">
                                <span>Countries Filter</span>
                                <div className="flex gap-2 font-mono">
                                  <button type="button" onClick={() => setAllCountries(true)} className="text-primary hover:underline cursor-pointer">All</button>
                                  <span>·</span>
                                  <button type="button" onClick={() => setAllCountries(false)} className="text-muted-foreground hover:text-foreground cursor-pointer">None</button>
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {ALL_COUNTRIES.map((country) => {
                                  const active = selectedCountries.has(country);
                                  return (
                                    <button
                                      key={country}
                                      type="button"
                                      onClick={() => toggleCountry(country)}
                                      className={`text-[9px] px-2 py-0.5 rounded-full border transition-all cursor-pointer ${
                                        active
                                          ? "bg-primary/15 border-primary text-primary font-medium"
                                          : "bg-background/40 border-border text-muted-foreground hover:border-border-hover"
                                      }`}
                                    >
                                      {country}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Mineral selection badging */}
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between text-[10px] uppercase font-semibold text-muted-foreground">
                                <span>Minerals Filter</span>
                                <div className="flex gap-2 font-mono">
                                  <button type="button" onClick={() => setAllMinerals(true)} className="text-primary hover:underline cursor-pointer">All</button>
                                  <span>·</span>
                                  <button type="button" onClick={() => setAllMinerals(false)} className="text-muted-foreground hover:text-foreground cursor-pointer">None</button>
                                </div>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {ALL_MINERALS.map((min) => {
                                  const active = selectedMinerals.has(min);
                                  return (
                                    <button
                                      key={min}
                                      type="button"
                                      onClick={() => toggleMineral(min)}
                                      className={`text-[9px] px-2 py-0.5 rounded-full border transition-all cursor-pointer ${
                                        active
                                          ? "bg-accent/15 border-accent text-accent font-medium"
                                          : "bg-background/40 border-border text-muted-foreground hover:border-border-hover"
                                      }`}
                                    >
                                      {min}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>

                          {/* Axis mapping dropdown selectors */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 border-t border-border/40 pt-3">
                            <div className="flex flex-col gap-1">
                              <label className="text-[9px] uppercase font-semibold text-muted-foreground">X-Axis Variable</label>
                              <select
                                value={xAxisMetric}
                                onChange={(e) => setXAxisMetric(e.target.value)}
                                className="h-8 rounded-lg border border-border bg-background px-2 text-xs focus:outline-none focus:border-primary text-foreground"
                              >
                                <option value="esg">ESG Score (Risk)</option>
                                <option value="capex">CapEx Intensity ($M)</option>
                                <option value="sovereign">Sovereign JV Share (%)</option>
                                <option value="geopolitical">Geopolitical Risk Index</option>
                              </select>
                            </div>

                            <div className="flex flex-col gap-1">
                              <label className="text-[9px] uppercase font-semibold text-muted-foreground">Y-Axis Variable</label>
                              <select
                                value={yAxisMetric}
                                onChange={(e) => setYAxisMetric(e.target.value)}
                                className="h-8 rounded-lg border border-border bg-background px-2 text-xs focus:outline-none focus:border-primary text-foreground"
                              >
                                <option value="grade">Ore Grade (%)</option>
                                <option value="carbon">Carbon Intensity (tCO2e/t)</option>
                                <option value="reserves">Reserve Tonnage (Mt)</option>
                                <option value="capex">CapEx Intensity ($M)</option>
                              </select>
                            </div>

                            <div className="flex flex-col gap-1">
                              <label className="text-[9px] uppercase font-semibold text-muted-foreground">Plot Graph Type</label>
                              <select
                                value={chartType}
                                onChange={(e) => setChartType(e.target.value as "scatter" | "bar")}
                                className="h-8 rounded-lg border border-border bg-background px-2 text-xs focus:outline-none focus:border-primary text-foreground"
                              >
                                <option value="scatter">Correlation Scatter Plot</option>
                                <option value="bar">Comparative Bar Chart</option>
                              </select>
                            </div>
                          </div>
                        </div>

                        {/* Section 2: Custom generated chart and briefing */}
                        {(() => {
                          const filteredAssets = MASTER_ASSETS.filter(
                            (a) => selectedCountries.has(a.country) && selectedMinerals.has(a.mineral)
                          ).map((a) => ({
                            name: `${a.name} (${a.country})`,
                            x: Number(a[xAxisMetric as keyof typeof a]),
                            y: Number(a[yAxisMetric as keyof typeof a]),
                            mineral: a.mineral,
                            country: a.country
                          }));

                          const metricLabels: Record<string, string> = {
                            esg: "ESG Score (0-100)",
                            capex: "CapEx Intensity ($M)",
                            sovereign: "Sovereign JV Share (%)",
                            geopolitical: "Geopolitical Risk Index (0-10)",
                            grade: "Ore Grade (%)",
                            carbon: "Carbon Intensity (tCO2e/t)",
                            reserves: "Reserve Tonnage (Mt)"
                          };

                          const countryNames = Array.from(selectedCountries).join(", ");
                          const mineralNames = Array.from(selectedMinerals).join(", ");

                          const handleExportReport = () => {
                            const countryLabel = selectedCountries.size === ALL_COUNTRIES.length ? "All African Hubs" : countryNames || "None";
                            const mineralLabel = selectedMinerals.size === ALL_MINERALS.length ? "All Commodities" : mineralNames || "None";
                            import("sonner").then(({ toast }) => {
                              toast.success(`Custom report generated for ${countryLabel} focusing on ${mineralLabel} plotting ${metricLabels[xAxisMetric]} against ${metricLabels[yAxisMetric]}. PDF export started!`);
                            });
                          };

                          return (
                            <div className="space-y-4">
                              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 rounded-2xl border border-border/70 bg-card/65 p-4 shadow-xl backdrop-blur-xl">
                                <div className="md:col-span-8 flex flex-col h-[280px]">
                                  <div className="flex items-center justify-between mb-2">
                                    <div>
                                      <h3 className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 text-foreground">
                                        <TrendingUp className="h-4 w-4 text-primary animate-pulse" /> Live Custom Generated Analysis
                                      </h3>
                                      <p className="text-[9px] text-muted-foreground font-medium">
                                        Plotting <strong className="text-foreground">{metricLabels[xAxisMetric]}</strong> (X) vs <strong className="text-foreground">{metricLabels[yAxisMetric]}</strong> (Y)
                                      </p>
                                    </div>
                                    <Badge variant="outline" className="text-[8px] font-mono border-primary/20 text-primary uppercase">Filtered: {filteredAssets.length} Assets</Badge>
                                  </div>
                                  <div className="flex-1 w-full mt-1">
                                    {filteredAssets.length === 0 ? (
                                      <div className="flex flex-col items-center justify-center text-center h-full text-muted-foreground p-4">
                                        <AlertCircle className="h-7 w-7 text-primary/40 mb-1" />
                                        <h4 className="text-[10px] font-semibold uppercase tracking-wider">No Assets Found</h4>
                                        <p className="text-[9px] max-w-[200px] mt-0.5">Please check at least one country and one mineral filter above.</p>
                                      </div>
                                    ) : chartType === "scatter" ? (
                                      <ResponsiveContainer width="100%" height="100%">
                                        <ScatterChart margin={{ top: 10, right: 10, bottom: 5, left: -20 }}>
                                          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.3} />
                                          <XAxis type="number" dataKey="x" name={metricLabels[xAxisMetric]} stroke="var(--muted-foreground)" fontSize={8} label={{ value: metricLabels[xAxisMetric], position: "insideBottom", offset: -2, fontSize: 8 }} />
                                          <YAxis type="number" dataKey="y" name={metricLabels[yAxisMetric]} stroke="var(--muted-foreground)" fontSize={8} />
                                          <ChartTooltip
                                            cursor={{ strokeDasharray: "3 3" }}
                                            contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "10px" }}
                                          />
                                          <Scatter name="Assets" data={filteredAssets} fill="#10b981" line={false} />
                                        </ScatterChart>
                                      </ResponsiveContainer>
                                    ) : (
                                      <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={filteredAssets} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.3} />
                                          <XAxis dataKey="name" stroke="var(--muted-foreground)" fontSize={8} tickLine={false} />
                                          <YAxis stroke="var(--muted-foreground)" fontSize={8} />
                                          <ChartTooltip
                                            contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px", fontSize: "10px" }}
                                          />
                                          <Legend wrapperStyle={{ fontSize: "8px" }} />
                                          <Bar dataKey="y" name={metricLabels[yAxisMetric]} fill="#10b981" />
                                          <Bar dataKey="x" name={metricLabels[xAxisMetric]} fill="#eab308" />
                                        </BarChart>
                                      </ResponsiveContainer>
                                    )}
                                  </div>
                                </div>
                                {/* Dynamic AI Briefing Card */}
                                <div className="md:col-span-4 flex flex-col justify-between border-t md:border-t-0 md:border-l border-border/50 pt-3 md:pt-0 md:pl-4">
                                  <div className="flex items-center gap-1.5 text-[9px] uppercase tracking-[0.18em] text-primary font-bold">
                                    <Sparkles className="h-3 w-3 animate-pulse" /> AI Synthesis Brief
                                  </div>
                                  <div className="flex-1 mt-2 text-[10px] leading-relaxed text-muted-foreground space-y-2">
                                    <p>
                                      <strong className="text-foreground">Configured Parameters:</strong> Evaluated <span className="text-foreground">{filteredAssets.length} assets</span> across <span className="text-foreground">{selectedCountries.size} jurisdictions</span>.
                                    </p>
                                    <p>
                                      {filteredAssets.length === 0 ? (
                                        "No target mining assets match the configured filter profile. Add more variables."
                                      ) : (
                                        <>
                                          <strong className="text-foreground">Average Correlation:</strong> The selected portfolio has an average X-value metric of <span className="text-primary font-mono font-bold">{(filteredAssets.reduce((acc, a) => acc + a.x, 0) / filteredAssets.length).toFixed(1)}</span> and Y-value of <span className="text-accent font-mono font-bold">{(filteredAssets.reduce((acc, a) => acc + a.y, 0) / filteredAssets.length).toFixed(1)}</span>.
                                        </>
                                      )}
                                    </p>
                                    <p>
                                      <strong className="text-foreground">Takeaway:</strong> Sovereign equity stakes correlate with logistics risk indices, prioritizing high-grade operations.
                                    </p>
                                  </div>
                                  <Button onClick={handleExportReport} size="sm" className="mt-3 w-full bg-primary hover:bg-primary/95 text-[10px] uppercase font-bold tracking-wider gap-1.5 h-8 cursor-pointer">
                                    <Download className="h-3 w-3" /> Export Custom Report
                                  </Button>
                                </div>
                              </div>
                            </div>
                          );
                        })()}
                      </TabsContent>
                    </ScrollArea>
                  </Tabs>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      <UpgradeDialog open={upgradeOpen} onOpenChange={setUpgradeOpen} />
      <SettingsSheet
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
      />
      <ShortcutsDialog open={helpOpen} onOpenChange={setHelpOpen} />
    </div>
  );
}
