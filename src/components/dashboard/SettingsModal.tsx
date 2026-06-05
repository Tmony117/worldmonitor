import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  X,
  Key,
  RefreshCw,
  Bell,
  LayoutGrid,
  Database,
  Cpu,
  Code,
  Shield,
  Info,
  Server,
  KeyRound,
  Eye,
  EyeOff
} from "lucide-react";
import { type Commodity } from "@/data/commodities";
import { toast } from "sonner";

// Reusable custom switch that matches the design (solid purple when active, clean gray/secondary when inactive)
function ToggleSwitch({
  checked,
  onChange,
  isDark,
  id
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  isDark: boolean;
  id?: string;
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#7C3AED] focus:ring-offset-2 ${checked ? "bg-[#7C3AED]" : isDark ? "bg-slate-700" : "bg-slate-200"
        }`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${checked ? "translate-x-4" : "translate-x-0"
          }`}
      />
    </button>
  );
}

export function SettingsModal({
  open,
  onOpenChange,
  theme = "dark",
  onOpenDashboardSettings,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  activeCommodities?: Set<Commodity>;
  toggleCommodity?: (c: Commodity) => void;
  setAllCommodities?: (all: boolean) => void;
  theme?: "dark" | "light";
  onOpenDashboardSettings?: () => void;
}) {
  const isDark = theme === "dark";

  // Primary navigation tabs (Dashboard item is an interactive action that swaps layout dialogs)
  type TabId = "notifications" | "datasources" | "aifeeds" | "api" | "privacy";
  const [activeTab, setActiveTab] = React.useState<TabId>("notifications");

  // Local state for intelligence alerts (custom toggles requested by user)
  const [conflictAlerts, setConflictAlerts] = React.useState(true);
  const [satelliteDelta, setSatelliteDelta] = React.useState(true);

  // Local states for mock tabs
  const [confidenceThreshold, setConfidenceThreshold] = React.useState(85);
  const [armGroupClassification, setArmGroupClassification] = React.useState(true);
  const [extractionExpansion, setExtractionExpansion] = React.useState(true);
  const [apiKeyVisible, setApiKeyVisible] = React.useState(false);
  const [anonymizeData, setAnonymizeData] = React.useState(true);
  const [offlineCache, setOfflineCache] = React.useState(false);

  // Sync local state when the modal opens
  React.useEffect(() => {
    if (open) {
      // Initialize alerts from localStorage if available, otherwise default to true
      const storedConflict = localStorage.getItem("afrimin.intel.conflict");
      const storedSatellite = localStorage.getItem("afrimin.intel.satellite");
      setConflictAlerts(storedConflict !== "false");
      setSatelliteDelta(storedSatellite !== "false");
    }
  }, [open]);

  const handleSave = () => {
    // Save custom intelligence alerts configuration
    localStorage.setItem("afrimin.intel.conflict", String(conflictAlerts));
    localStorage.setItem("afrimin.intel.satellite", String(satelliteDelta));

    toast.success("Intelligence configuration saved successfully");
    onOpenChange(false);
  };

  const handleDiscard = () => {
    toast.info("Changes discarded");
    onOpenChange(false);
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        {/* Overlay backdrop */}
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity duration-300" />

        {/* Centered Modal Container */}
        <DialogPrimitive.Content
          className={`fixed left-1/2 top-1/2 z-50 w-[95%] max-w-[950px] -translate-x-1/2 -translate-y-1/2 rounded-2xl p-6 shadow-2xl border duration-200 select-none flex flex-col max-h-[90vh] overflow-hidden focus:outline-none font-sans ${isDark
              ? "bg-card border-border text-foreground"
              : "bg-white border-slate-200 text-slate-900"
            }`}
        >

          {/* Header */}
          <div className={`flex items-center justify-between border-b pb-3 ${isDark ? "border-border" : "border-slate-100"}`}>
            <DialogPrimitive.Title className={`text-xl font-bold font-display tracking-tight flex items-center gap-2 ${isDark ? "text-foreground" : "text-slate-800"}`}>
              <span className="h-2 w-2 rounded-full bg-[#7C3AED]" />
              Intelligence Configuration
            </DialogPrimitive.Title>
            <DialogPrimitive.Close
              className={`rounded-lg p-1.5 transition-colors cursor-pointer focus:outline-none ${isDark
                  ? "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                  : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                }`}
            >
              <X className="h-5 w-5" />
            </DialogPrimitive.Close>
          </div>

          {/* Scrollable Body Content */}
          <div className="flex-1 overflow-y-auto pr-1 py-1">

            {/* Top Profile & Plan Dashboard Row */}
            <div className={`grid grid-cols-1 md:grid-cols-12 gap-3 py-4 border-b ${isDark ? "border-border" : "border-slate-100"}`}>

              {/* Card 1: User Profile Card (Left, Widest) */}
              <div
                className={`md:col-span-5 border rounded-xl p-3 flex items-start gap-3 ${isDark ? "border-border bg-background/50" : "border-slate-200 bg-slate-50"
                  }`}
              >
                {/* SVG avatar sketch/portrait */}
                <div
                  className={`relative h-12 w-12 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center border ${isDark ? "bg-slate-950 border-slate-800" : "bg-slate-900 border-slate-700"
                    }`}
                >
                  <svg className="w-10 h-10 text-purple-300" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="24" cy="24" r="22" fill="#1E1E2E" stroke="#5B21B6" strokeWidth="1" />
                    {/* Hair outline */}
                    <path d="M12 24C12 16 16 13 24 13C32 13 36 16 36 24C36 30 33 34 24 34C15 34 12 30 12 24Z" fill="#3B0764" />
                    {/* Face outline */}
                    <path d="M17 25C17 21 19 19 24 19C29 19 31 21 31 25C31 29 28 32 24 32C20 32 17 29 17 25Z" fill="#FEE2E2" />
                    {/* Hair sketch details */}
                    <path d="M14 20C17 15 22 14 24 14C26 14 31 15 34 20C35 23 34 27 34 27C34 27 30 23 24 23C18 23 14 27 14 27C14 27 13 23 14 20Z" fill="#1E0038" />
                    {/* Glasses/Details */}
                    <rect x="18" y="22" width="5" height="3" rx="1" stroke="#7C3AED" strokeWidth="1.5" />
                    <rect x="25" y="22" width="5" height="3" rx="1" stroke="#7C3AED" strokeWidth="1.5" />
                    <line x1="23" y1="23.5" x2="25" y2="23.5" stroke="#7C3AED" strokeWidth="1.5" />
                    {/* Shirt */}
                    <path d="M15 38C17 34 20 33 24 33C28 33 31 34 33 38C34 40 33 42 24 42C15 42 14 40 15 38Z" fill="#4C1D95" />
                    <path d="M22 33L24 36L26 33" stroke="#FEE2E2" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </div>

                <div className="flex-1 min-w-0">
                  <h4 className={`font-display text-sm font-bold truncate ${isDark ? "text-foreground" : "text-slate-800"}`}>Samuel ANNAN</h4>
                  <p className={`text-[11px] font-medium leading-tight mt-0.5 break-words ${isDark ? "text-muted-foreground" : "text-slate-500"}`}>
                    Head of Intelligence • Geospatial Analysis & Risk Mitigation
                  </p>

                  {/* Action Links */}
                  <div className="flex items-center gap-3.5 mt-2.5">
                    <button
                      className={`text-[9px] font-bold tracking-wider flex items-center gap-1 hover:underline cursor-pointer focus:outline-none ${isDark ? "text-purple-300" : "text-[#7C3AED]"
                        }`}
                    >
                      <Key className="h-3 w-3" />
                      SECURITY CREDENTIALS
                    </button>
                    <button
                      className={`text-[9px] font-bold tracking-wider flex items-center gap-1 hover:underline cursor-pointer focus:outline-none ${isDark ? "text-muted-foreground hover:text-foreground" : "text-slate-400 hover:text-slate-600"
                        }`}
                    >
                      <RefreshCw className="h-3 w-3" />
                      AUDIT LOG
                    </button>
                  </div>
                </div>
              </div>

              {/* Card 2: Usage / GIS Data Requests Card (Middle) */}
              <div
                className={`md:col-span-4 border rounded-xl p-3 flex flex-col justify-between ${isDark ? "border-border bg-background/50" : "border-slate-200 bg-slate-50"
                  }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className={`text-[9px] font-bold tracking-wider ${isDark ? "text-muted-foreground" : "text-slate-400"}`}>GIS DATA REQUESTS</span>
                  <span className={`text-[9px] font-bold font-mono px-2 py-0.5 rounded-full tabular ${isDark ? "bg-purple-950/50 text-purple-300" : "bg-[#F3E8FF] text-[#7C3AED]"
                    }`}>28%</span>
                </div>
                <div className={`text-lg font-extrabold tracking-tight font-display tabular mt-1.5 ${isDark ? "text-foreground" : "text-slate-800"}`}>
                  14,209 / 50k
                </div>
                <div className={`w-full h-1.5 rounded-full overflow-hidden mt-2.5 ${isDark ? "bg-secondary" : "bg-slate-200"}`}>
                  <div className="bg-[#7C3AED] h-full rounded-full transition-all duration-500" style={{ width: "28%" }} />
                </div>
              </div>

              {/* Card 3: Active Plan Badge Card (Right, Solid Background) */}
              <div className="md:col-span-3 bg-[#7C3AED] rounded-xl p-3 text-white flex flex-col justify-between shadow-sm relative overflow-hidden">
                <div>
                  <span className="text-[9px] font-bold text-purple-200 tracking-wider">ACTIVE PLAN</span>
                  <h4 className="text-sm font-extrabold tracking-tight font-display mt-0.5 truncate">Continental Enterprise</h4>
                  <p className="text-[10px] text-purple-100/80 mt-0.5">Renewal: Oct 2024</p>
                </div>
                <button className="mt-2.5 w-full bg-white/20 hover:bg-white/30 text-white font-bold text-[9px] py-1.5 px-2 rounded-lg text-center transition-colors tracking-wider uppercase focus:outline-none">
                  MANAGE
                </button>
              </div>

            </div>

            {/* Split Content Area (Sidebar Left, Content Right) */}
            <div className="flex flex-col md:flex-row gap-5 mt-4 min-h-[340px]">

              {/* Left Navigation Sidebar */}
              <nav className={`w-full md:w-44 shrink-0 flex flex-row md:flex-col gap-1 overflow-x-auto md:overflow-x-visible pb-2 md:pb-0 border-b md:border-b-0 ${isDark ? "border-border" : "border-slate-100"}`}>

                {/* 1. Notifications (Active state item) */}
                <button
                  onClick={() => setActiveTab("notifications")}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer focus:outline-none whitespace-nowrap ${activeTab === "notifications"
                      ? isDark
                        ? "bg-[#7C3AED]/20 text-purple-300 font-bold font-sans"
                        : "bg-[#F3E8FF] text-[#7C3AED] font-sans"
                      : isDark
                        ? "text-muted-foreground hover:text-foreground hover:bg-secondary/30 font-sans"
                        : "text-slate-500 hover:text-slate-800 hover:bg-slate-50 font-sans"
                    }`}
                >
                  <Bell className="h-4 w-4" />
                  Notifications
                </button>

                {/* 2. Dashboard tab - Closes modal and opens dashboard preferences side slider */}
                <button
                  onClick={() => {
                    onOpenChange(false);
                    onOpenDashboardSettings?.();
                  }}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer focus:outline-none whitespace-nowrap text-slate-500 hover:text-slate-800 hover:bg-slate-50 font-sans`}
                >
                  <LayoutGrid className="h-4 w-4" />
                  Dashboard
                </button>

                {/* 3. Data Sources */}
                <button
                  onClick={() => setActiveTab("datasources")}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer focus:outline-none whitespace-nowrap ${activeTab === "datasources"
                      ? isDark
                        ? "bg-[#7C3AED]/20 text-purple-300 font-bold font-sans"
                        : "bg-[#F3E8FF] text-[#7C3AED] font-sans"
                      : isDark
                        ? "text-muted-foreground hover:text-foreground hover:bg-secondary/30 font-sans"
                        : "text-slate-500 hover:text-slate-800 hover:bg-slate-50 font-sans"
                    }`}
                >
                  <Database className="h-4 w-4" />
                  Data Sources
                </button>

                {/* 4. AI Feeds */}
                <button
                  onClick={() => setActiveTab("aifeeds")}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer focus:outline-none whitespace-nowrap ${activeTab === "aifeeds"
                      ? isDark
                        ? "bg-[#7C3AED]/20 text-purple-300 font-bold font-sans"
                        : "bg-[#F3E8FF] text-[#7C3AED] font-sans"
                      : isDark
                        ? "text-muted-foreground hover:text-foreground hover:bg-secondary/30 font-sans"
                        : "text-slate-500 hover:text-slate-800 hover:bg-slate-50 font-sans"
                    }`}
                >
                  <Cpu className="h-4 w-4" />
                  AI Feeds
                </button>

                {/* 5. API Access */}
                <button
                  onClick={() => setActiveTab("api")}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer focus:outline-none whitespace-nowrap ${activeTab === "api"
                      ? isDark
                        ? "bg-[#7C3AED]/20 text-purple-300 font-bold font-sans"
                        : "bg-[#F3E8FF] text-[#7C3AED] font-sans"
                      : isDark
                        ? "text-muted-foreground hover:text-foreground hover:bg-secondary/30 font-sans"
                        : "text-slate-500 hover:text-slate-800 hover:bg-slate-50 font-sans"
                    }`}
                >
                  <Code className="h-4 w-4" />
                  API Access
                </button>

                {/* 6. Privacy */}
                <button
                  onClick={() => setActiveTab("privacy")}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer focus:outline-none whitespace-nowrap ${activeTab === "privacy"
                      ? isDark
                        ? "bg-[#7C3AED]/20 text-purple-300 font-bold font-sans"
                        : "bg-[#F3E8FF] text-[#7C3AED] font-sans"
                      : isDark
                        ? "text-muted-foreground hover:text-foreground hover:bg-secondary/30 font-sans"
                        : "text-slate-500 hover:text-slate-800 hover:bg-slate-50 font-sans"
                    }`}
                >
                  <Shield className="h-4 w-4" />
                  Privacy
                </button>

              </nav>

              {/* Right Content Pane */}
              <div
                className={`flex-1 border rounded-xl p-4 flex flex-col justify-between min-h-[300px] ${isDark ? "border-border bg-background/30" : "border-slate-100 bg-slate-50/50"
                  }`}
              >

                {/* 1. Notifications Tab */}
                {activeTab === "notifications" && (
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className={`text-base font-bold font-display ${isDark ? "text-foreground" : "text-slate-800"}`}>Intelligence Notifications</h3>
                      <p className={`text-[11px] mt-0.5 ${isDark ? "text-muted-foreground" : "text-slate-500"}`}>
                        Manage how and when you receive critical operational alerts.
                      </p>

                      {/* Notification Cards Group Container */}
                      <div className={`mt-4 border rounded-xl overflow-hidden shadow-sm ${isDark ? "border-border bg-card" : "border-slate-200 bg-white"}`}>
                        {/* Card 1: Critical Conflict Alerts */}
                        <div className="p-3.5 flex items-center justify-between gap-4">
                          <div className="space-y-0.5">
                            <h4 className={`text-xs font-bold ${isDark ? "text-foreground" : "text-slate-800"}`}>Critical Conflict Alerts</h4>
                            <p className={`text-[11px] leading-normal ${isDark ? "text-muted-foreground" : "text-slate-500"}`}>
                              Immediate notification for detected armed movement near concessions.
                            </p>
                          </div>
                          <ToggleSwitch checked={conflictAlerts} onChange={setConflictAlerts} isDark={isDark} />
                        </div>

                        <div className={`border-t ${isDark ? "border-border" : "border-slate-100"}`} />

                        {/* Card 2: Satellite Extraction Delta */}
                        <div className="p-3.5 flex items-center justify-between gap-4">
                          <div className="space-y-0.5">
                            <h4 className={`text-xs font-bold ${isDark ? "text-foreground" : "text-slate-800"}`}>Satellite Extraction Delta</h4>
                            <p className={`text-[11px] leading-normal ${isDark ? "text-muted-foreground" : "text-slate-500"}`}>
                              Weekly digest comparing imagery vs declared output.
                            </p>
                          </div>
                          <ToggleSwitch checked={satelliteDelta} onChange={setSatelliteDelta} isDark={isDark} />
                        </div>
                      </div>
                    </div>
                    <div className={`text-[10px] mt-4 flex items-center gap-1 ${isDark ? "text-muted-foreground/60" : "text-slate-400"}`}>
                      <Info className="h-3 w-3 flex-shrink-0" />
                      Alert updates are synced directly to your field terminals in real-time.
                    </div>
                  </div>
                )}

                {/* 3. Data Sources Tab */}
                {activeTab === "datasources" && (
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className={`text-base font-bold font-display ${isDark ? "text-foreground" : "text-slate-800"}`}>Geospatial Data Sources</h3>
                      <p className={`text-[11px] mt-0.5 ${isDark ? "text-muted-foreground" : "text-slate-500"}`}>Configure live external mapping feeds and registries connected to AfriMin.</p>

                      <div className="mt-4 space-y-2">
                        {[
                          { name: "Copernicus Sentinel-2 Imagery", type: "Satellite Feed", status: "Connected", sync: "15m ago" },
                          { name: "ACLED Conflict Feed", type: "Geopolitical Database", status: "Connected", sync: "2m ago" },
                          { name: "National Concession Registries", type: "Government Portal", status: "Synced", sync: "3h ago" }
                        ].map((src, i) => (
                          <div
                            key={i}
                            className={`border rounded-xl p-3 flex items-center justify-between shadow-sm ${isDark ? "border-border bg-card" : "border-slate-200 bg-white"
                              }`}
                          >
                            <div className="flex items-start gap-2.5">
                              <Server className="h-4 w-4 text-[#7C3AED] mt-0.5" />
                              <div>
                                <h4 className={`text-xs font-bold ${isDark ? "text-foreground" : "text-slate-800"}`}>{src.name}</h4>
                                <span className={`text-[10px] font-semibold uppercase ${isDark ? "text-muted-foreground/80" : "text-slate-400"}`}>{src.type}</span>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${isDark ? "text-emerald-400 bg-emerald-950/30" : "text-emerald-600 bg-emerald-50"
                                }`}>
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                {src.status}
                              </span>
                              <p className={`text-[9px] mt-0.5 ${isDark ? "text-muted-foreground/60" : "text-slate-400"}`}>Synced {src.sync}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      className={`w-full mt-4 font-bold text-xs py-2 rounded-lg text-center transition-colors focus:outline-none ${isDark ? "bg-secondary hover:bg-secondary/80 text-foreground" : "bg-slate-100 hover:bg-slate-200 text-slate-700"
                        }`}
                    >
                      + ADD NEW DATA FEED
                    </button>
                  </div>
                )}

                {/* 4. AI Feeds Tab */}
                {activeTab === "aifeeds" && (
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className={`text-base font-bold font-display ${isDark ? "text-foreground" : "text-slate-800"}`}>AI Feed Models</h3>
                      <p className={`text-[11px] mt-0.5 ${isDark ? "text-muted-foreground" : "text-slate-500"}`}>Fine-tune the neural networks monitoring spatial anomalies and security zones.</p>

                      <div className="mt-4 space-y-4">
                        {/* Confidence Threshold Slider */}
                        <div
                          className={`border rounded-xl p-3 shadow-sm space-y-1.5 ${isDark ? "bg-card border-border" : "bg-white border-slate-200"
                            }`}
                        >
                          <div className="flex items-center justify-between">
                            <label className={`text-xs font-bold ${isDark ? "text-foreground/90" : "text-slate-700"}`}>Anomaly Detection Confidence Filter</label>
                            <span className={`text-xs font-mono font-bold px-2 py-0.5 rounded tabular ${isDark ? "text-purple-300 bg-purple-950/40" : "text-[#7C3AED] bg-purple-50"
                              }`}>
                              {confidenceThreshold}%
                            </span>
                          </div>
                          <input
                            type="range"
                            min={50}
                            max={98}
                            step={1}
                            value={confidenceThreshold}
                            onChange={(e) => setConfidenceThreshold(parseInt(e.target.value))}
                            className="w-full accent-[#7C3AED] cursor-pointer"
                          />
                          <p className={`text-[9px] leading-tight ${isDark ? "text-muted-foreground" : "text-slate-400"}`}>
                            Filter out predictions with matching confidence score lower than this value to reduce false positives.
                          </p>
                        </div>

                        {/* Additional model toggles */}
                        <div className={`border rounded-xl overflow-hidden shadow-sm ${isDark ? "border-border bg-card" : "border-slate-200 bg-white"}`}>
                          <div className="p-3 flex items-center justify-between gap-4">
                            <div>
                              <h4 className={`text-xs font-bold ${isDark ? "text-foreground" : "text-slate-800"}`}>Armed Movement Classification</h4>
                              <p className={`text-[10px] leading-tight mt-0.5 ${isDark ? "text-muted-foreground" : "text-slate-400"}`}>Enable neural nets to distinguish armed conflict indicators from civilian logistics.</p>
                            </div>
                            <ToggleSwitch checked={armGroupClassification} onChange={setArmGroupClassification} isDark={isDark} />
                          </div>
                          <div className={`border-t ${isDark ? "border-border" : "border-slate-100"}`} />
                          <div className="p-3 flex items-center justify-between gap-4">
                            <div>
                              <h4 className={`text-xs font-bold ${isDark ? "text-foreground" : "text-slate-800"}`}>Extraction Site Expansion Warnings</h4>
                              <p className={`text-[10px] leading-tight mt-0.5 ${isDark ? "text-muted-foreground" : "text-slate-400"}`}>Detect changes in forest cover or soil excavation indicating expansion of concessions.</p>
                            </div>
                            <ToggleSwitch checked={extractionExpansion} onChange={setExtractionExpansion} isDark={isDark} />
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className={`text-[10px] mt-4 flex items-center gap-1 ${isDark ? "text-muted-foreground/60" : "text-slate-400"}`}>
                      <Info className="h-3 w-3 flex-shrink-0" />
                      Models are updated weekly on Sunday at 00:00 UTC.
                    </div>
                  </div>
                )}

                {/* 5. API Access Tab */}
                {activeTab === "api" && (
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className={`text-base font-bold font-display ${isDark ? "text-foreground" : "text-slate-800"}`}>API Credentials</h3>
                      <p className={`text-[11px] mt-0.5 ${isDark ? "text-muted-foreground" : "text-slate-500"}`}>Integrate AfriMin intelligence notifications directly into your ERP systems.</p>

                      <div className="mt-4 space-y-3">
                        <div
                          className={`border rounded-xl p-3 shadow-sm space-y-2 ${isDark ? "bg-card border-border" : "bg-white border-slate-200"
                            }`}
                        >
                          <label className={`text-xs font-bold flex items-center gap-1.5 ${isDark ? "text-foreground" : "text-slate-700"}`}>
                            <KeyRound className="h-3.5 w-3.5 text-[#7C3AED]" />
                            Operational REST Key
                          </label>
                          <div className="flex items-center gap-2">
                            <div
                              className={`flex-1 border rounded-lg p-2 font-mono text-xs flex items-center justify-between overflow-hidden ${isDark ? "bg-background border-border text-foreground" : "bg-slate-50 border-slate-200 text-slate-700"
                                }`}
                            >
                              <span className="truncate tabular">
                                {apiKeyVisible ? "am_live_voss_928bc3a9dd2140a8be7" : "••••••••••••••••••••••••••••••••"}
                              </span>
                              <button
                                onClick={() => setApiKeyVisible(!apiKeyVisible)}
                                className="text-slate-400 hover:text-slate-600 focus:outline-none ml-2 cursor-pointer"
                              >
                                {apiKeyVisible ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                              </button>
                            </div>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText("am_live_voss_928bc3a9dd2140a8be7");
                                toast.success("API key copied to clipboard");
                              }}
                              className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold px-3 py-2 rounded-lg transition-colors focus:outline-none cursor-pointer font-sans"
                            >
                              COPY
                            </button>
                          </div>
                        </div>

                        <div
                          className={`border rounded-xl p-3 shadow-sm flex items-center justify-between ${isDark ? "bg-card border-border" : "bg-white border-slate-200"
                            }`}
                        >
                          <div>
                            <span className={`text-[10px] font-semibold uppercase ${isDark ? "text-muted-foreground" : "text-slate-400"}`}>API System Endpoint</span>
                            <p className={`text-xs font-mono mt-0.5 ${isDark ? "text-foreground/90" : "text-slate-700"}`}>https://api.afrimin.net/v1/intel</p>
                          </div>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${isDark ? "text-emerald-400 bg-emerald-950/30" : "text-emerald-600 bg-emerald-50"
                            }`}>
                            ACTIVE (99.9%)
                          </span>
                        </div>
                      </div>
                    </div>
                    <button
                      className={`w-full mt-4 font-bold text-xs py-2 rounded-lg text-center transition-colors focus:outline-none ${isDark ? "bg-secondary hover:bg-secondary/80 text-rose-400" : "bg-slate-100 hover:bg-slate-200 text-rose-500"
                        }`}
                    >
                      REGENERATE ACCESS TOKEN
                    </button>
                  </div>
                )}

                {/* 6. Privacy Tab */}
                {activeTab === "privacy" && (
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className={`text-base font-bold font-display ${isDark ? "text-foreground" : "text-slate-800"}`}>Data Privacy & Caching</h3>
                      <p className={`text-[11px] mt-0.5 ${isDark ? "text-muted-foreground" : "text-slate-500"}`}>Configure how telemetry and cached spatial records are handled on this machine.</p>

                      <div className={`mt-4 border rounded-xl overflow-hidden shadow-sm ${isDark ? "border-border bg-card" : "border-slate-200 bg-white"}`}>
                        <div className="p-3.5 flex items-center justify-between gap-4">
                          <div className="space-y-0.5">
                            <h4 className={`text-xs font-bold ${isDark ? "text-foreground" : "text-slate-800"}`}>Anonymize Location Data</h4>
                            <p className={`text-[10px] leading-tight ${isDark ? "text-muted-foreground" : "text-slate-400"}`}>Remove user telemetry tags and exact client GPS coordinates from queries sent to Sentinel hubs.</p>
                          </div>
                          <ToggleSwitch checked={anonymizeData} onChange={setAnonymizeData} isDark={isDark} />
                        </div>
                        <div className={`border-t ${isDark ? "border-border" : "border-slate-100"}`} />
                        <div className="p-3.5 flex items-center justify-between gap-4">
                          <div className="space-y-0.5">
                            <h4 className={`text-xs font-bold ${isDark ? "text-foreground" : "text-slate-800"}`}>Local Offline Caching</h4>
                            <p className={`text-[10px] leading-tight ${isDark ? "text-muted-foreground" : "text-slate-400"}`}>Cache spatial tiles locally (up to 200MB) for offline viewing during field deployments.</p>
                          </div>
                          <ToggleSwitch checked={offlineCache} onChange={setOfflineCache} isDark={isDark} />
                        </div>
                      </div>
                    </div>
                    <div className={`text-[10px] mt-4 flex items-center gap-1 ${isDark ? "text-muted-foreground/60" : "text-slate-400"}`}>
                      <Info className="h-3 w-3 flex-shrink-0" />
                      All cached data can be wiped instantly by purging local browser storage.
                    </div>
                  </div>
                )}

              </div>

            </div>

          </div>

          {/* Footer Action Buttons */}
          <div className={`flex items-center justify-end gap-3 pt-3 border-t mt-4 shrink-0 ${isDark ? "border-border" : "border-slate-100"}`}>
            <button
              onClick={handleDiscard}
              className={`text-xs font-bold transition-colors px-4 py-2 cursor-pointer focus:outline-none rounded-lg ${isDark
                  ? "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                  : "text-slate-400 hover:bg-slate-50 hover:text-slate-600"
                }`}
            >
              Discard
            </button>
            <button
              onClick={handleSave}
              className="bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-xs font-bold px-5 py-2.5 rounded-lg transition-colors shadow-sm cursor-pointer focus:outline-none"
            >
              Save Policy
            </button>
          </div>

        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
