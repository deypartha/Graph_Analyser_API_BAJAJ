import { useState, useEffect } from "react";
import {
  Network,
  GitBranch,
  AlertTriangle,
  CheckCircle,
  Copy,
  Sparkles,
  User,
  Mail,
  Hash,
  Send,
  Code,
  BarChart3
} from "lucide-react";
import TreeNode from "./components/TreeNode.tsx";

// Assessment Identity Defaults
const DEFAULT_USER_ID = "partha_dey_22102004";
const DEFAULT_EMAIL_ID = "deypartha222004@gmail.com";
const DEFAULT_ROLL_NUMBER = "2310991251";

const PRESETS = [
  {
    name: "PDF Example Case",
    description: "The complete mixed example from the specification page",
    data: '["A->B", "A->C", "B->D", "C->E", "E->F", "X->Y", "Y->Z", "Z->X", "P->Q", "Q->R", "G->H", "G->H", "G->I", "hello", "1->2", "A->"]'
  },
  {
    name: "Pure Directed Cycle",
    description: "A closed-loop system of three nodes with no natural root",
    data: '["X->Y", "Y->Z", "Z->X"]'
  },
  {
    name: "Disjoint Forest (3 Trees)",
    description: "Three independent hierarchical trees processed in parallel",
    data: '["A->B", "C->D", "E->F", "F->G", "H->I"]'
  }
];

export default function App() {
  // Identity variables
  const [userId, setUserId] = useState(DEFAULT_USER_ID);
  const [emailId, setEmailId] = useState(DEFAULT_EMAIL_ID);
  const [rollNumber, setRollNumber] = useState(DEFAULT_ROLL_NUMBER);

  // Input states
  const [rawInput, setRawInput] = useState(PRESETS[0].data);
  const [inputFormat, setInputFormat] = useState<"json" | "comma">("json");

  // API states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<any | null>(null);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<"hierarchy" | "stats" | "validations" | "raw_json">("hierarchy");

  // Auto trigger graph process on initial load
  useEffect(() => {
    handleProcess();
  }, []);

  const handleLoadPreset = (index: number) => {
    setRawInput(PRESETS[index].data);
    setInputFormat("json");
  };

  const parseInputToArray = (): string[] => {
    const trimmedInput = rawInput.trim();
    if (!trimmedInput) return [];

    if (inputFormat === "json") {
      try {
        const parsed = JSON.parse(trimmedInput);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => String(item));
        }
        throw new Error("JSON input is not a string array.");
      } catch (err: any) {
        throw new Error(`JSON Syntax Error: Please use correct JSON array format, e.g. ["A->B", "C->D"]`);
      }
    } else {
      return trimmedInput
        .split(",")
        .map((item) => item.trim())
        .filter((item) => item !== "");
    }
  };

  const handleProcess = async () => {
    setLoading(true);
    setError(null);
    try {
      const dataNodes = parseInputToArray();
      
      const payload = {
        data: dataNodes,
        user_id: userId,
        email_id: emailId,
        college_roll_number: rollNumber
      };

      const backendUrl = import.meta.env.VITE_API_URL || 
        (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
          ? "/bfhl"
          : "https://graph-analyser-api-bajaj.onrender.com/bfhl");

      const res = await fetch(backendUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP error! Status: ${res.status}`);
      }

      const responseData = await res.json();
      setResponse(responseData);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to process input or contact the server.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyJson = () => {
    if (!response) return;
    navigator.clipboard.writeText(JSON.stringify(response, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased pb-12 selection:bg-indigo-500 selection:text-white">
      {/* Header Banner */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-500 flex items-center justify-center text-white shadow-md">
              <Network className="w-5.5 h-5.5" />
            </div>
            <div>
              <h1 className="font-extrabold text-slate-900 tracking-tight text-base sm:text-lg flex items-center gap-2">
                Node Hierarchy Analyzer
              </h1>
              <p className="text-[10px] text-slate-500 font-medium">BFHL Graph Processing Engine • Partha Dey</p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-4 text-xs">
            <div className="bg-slate-100 px-3 py-1.5 rounded-lg flex items-center gap-2 border border-slate-200 text-slate-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span className="font-semibold font-mono">Roll: {rollNumber}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Two-Part Grid Layout */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* ==================== PART 1: INPUT & SETTINGS (LEFT) ==================== */}
          <section className="lg:col-span-5 space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-indigo-500 via-blue-500 to-indigo-600" />
              
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-extrabold text-slate-950 text-sm tracking-tight flex items-center gap-2">
                  <Sparkles className="w-4.5 h-4.5 text-indigo-600" />
                  Configure Graph Input
                </h2>
                <div className="flex bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                  <button
                    onClick={() => setInputFormat("json")}
                    className={`px-2.5 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                      inputFormat === "json"
                        ? "bg-white text-indigo-700 shadow-xs"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    JSON Array
                  </button>
                  <button
                    onClick={() => setInputFormat("comma")}
                    className={`px-2.5 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                      inputFormat === "comma"
                        ? "bg-white text-indigo-700 shadow-xs"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    Comma Text
                  </button>
                </div>
              </div>

              {/* Edge dataset Textarea */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Edge List Entries
                </label>
                <textarea
                  value={rawInput}
                  onChange={(e) => setRawInput(e.target.value)}
                  placeholder={
                    inputFormat === "json"
                      ? 'e.g. ["A->B", "A->C", "B->D"]'
                      : "e.g. A->B, A->C, B->D"
                  }
                  className="w-full h-40 font-mono text-xs bg-slate-900 text-emerald-400 p-4 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-inner"
                />
              </div>

              {/* Instant Preset Badges */}
              <div className="mt-4">
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Quick Load Presets
                </span>
                <div className="flex flex-col gap-2">
                  {PRESETS.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleLoadPreset(idx)}
                      className="w-full text-left p-2.5 rounded-lg border border-slate-100 hover:border-indigo-100 hover:bg-indigo-50/20 text-xs transition-all flex flex-col cursor-pointer"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-800">{p.name}</span>
                        <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.2 rounded font-mono font-medium">Load</span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5">{p.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Student Identity Information Section */}
              <div className="mt-6 pt-5 border-t border-slate-100 space-y-4">
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Developer Identity Credentials
                </span>
                <div className="grid grid-cols-1 gap-3.5">
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                      <User className="w-3.5 h-3.5" />
                    </span>
                    <input
                      type="text"
                      value={userId}
                      onChange={(e) => setUserId(e.target.value)}
                      placeholder="User ID (e.g. partha_dey_22102004)"
                      className="w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 bg-slate-50/50 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                      <Mail className="w-3.5 h-3.5" />
                    </span>
                    <input
                      type="email"
                      value={emailId}
                      onChange={(e) => setEmailId(e.target.value)}
                      placeholder="Email ID (e.g. deypartha222004@gmail.com)"
                      className="w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 bg-slate-50/50 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                      <Hash className="w-3.5 h-3.5" />
                    </span>
                    <input
                      type="text"
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                      placeholder="Roll Number (e.g. 2110990000)"
                      className="w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 bg-slate-50/50 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Action Button */}
              <div className="mt-6">
                <button
                  onClick={handleProcess}
                  disabled={loading}
                  className={`w-full py-3 px-4 rounded-xl font-bold text-sm text-white shadow-md flex items-center justify-center gap-2 cursor-pointer select-none transition-all ${
                    loading
                      ? "bg-indigo-400 cursor-not-allowed"
                      : "bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg active:scale-98"
                  }`}
                >
                  {loading ? (
                    <>
                      <div className="w-4.5 h-4.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Analyzing Hierarchy...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Run Graph Analysis
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>

          {/* ==================== PART 2: RESULTS & VISUALIZATION (RIGHT) ==================== */}
          <section className="lg:col-span-7 space-y-6">
            
            {/* Global Error Banner */}
            {error && (
              <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4.5 flex gap-3.5 shadow-2xs">
                <AlertTriangle className="w-5.5 h-5.5 text-rose-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-extrabold text-rose-950 text-xs tracking-tight">API Process Failure</h4>
                  <p className="text-xs text-rose-700 mt-1 leading-relaxed">{error}</p>
                </div>
              </div>
            )}

            {response ? (
              <div className="space-y-6">
                {/* Success Alert */}
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3 shadow-xs">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0 text-emerald-600">
                    <CheckCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-emerald-950 text-xs tracking-tight">Analysis Success</h4>
                    <p className="text-[11px] text-emerald-700 leading-tight">Your graph list has been processed. Select a tab below to reveal the answer.</p>
                  </div>
                </div>

                {/* Modern Clickable Tab Buttons */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-100 p-1 rounded-xl border border-slate-200">
                  <button
                    onClick={() => setActiveTab("hierarchy")}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs font-bold rounded-lg transition-all cursor-pointer select-none ${
                      activeTab === "hierarchy"
                        ? "bg-white text-indigo-700 shadow-sm"
                        : "text-slate-600 hover:bg-slate-50/50 hover:text-slate-900"
                    }`}
                  >
                    <GitBranch className="w-3.5 h-3.5" />
                    <span>Hierarchy</span>
                  </button>

                  <button
                    onClick={() => setActiveTab("stats")}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs font-bold rounded-lg transition-all cursor-pointer select-none ${
                      activeTab === "stats"
                        ? "bg-white text-indigo-700 shadow-sm"
                        : "text-slate-600 hover:bg-slate-50/50 hover:text-slate-900"
                    }`}
                  >
                    <BarChart3 className="w-3.5 h-3.5" />
                    <span>Stats</span>
                  </button>

                  <button
                    onClick={() => setActiveTab("validations")}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs font-bold rounded-lg transition-all cursor-pointer select-none relative ${
                      activeTab === "validations"
                        ? "bg-white text-indigo-700 shadow-sm"
                        : "text-slate-600 hover:bg-slate-50/50 hover:text-slate-900"
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Validations</span>
                    {((response.invalid_entries?.length ?? 0) > 0 || (response.duplicate_edges?.length ?? 0) > 0) && (
                      <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-500" />
                    )}
                  </button>

                  <button
                    onClick={() => setActiveTab("raw_json")}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2 text-xs font-bold rounded-lg transition-all cursor-pointer select-none ${
                      activeTab === "raw_json"
                        ? "bg-white text-indigo-700 shadow-sm"
                        : "text-slate-600 hover:bg-slate-50/50 hover:text-slate-900"
                    }`}
                  >
                    <Code className="w-3.5 h-3.5" />
                    <span>Raw JSON</span>
                  </button>
                </div>

                {/* Tab content renderer */}
                <div className="transition-all duration-200">
                  {/* ====== HIERARCHY TAB ====== */}
                  {activeTab === "hierarchy" && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-5.5 shadow-2xs space-y-4 animate-fadeIn">
                      <h3 className="font-extrabold text-slate-900 text-sm tracking-tight flex items-center gap-2">
                        <GitBranch className="w-4.5 h-4.5 text-indigo-600" />
                        Visual Node Hierarchies
                      </h3>

                      {response.hierarchies && response.hierarchies.length > 0 ? (
                        <div className="space-y-4">
                          {response.hierarchies.map((hierarchy: any, index: number) => {
                            const isCycle = hierarchy.has_cycle === true;
                            return (
                              <div
                                key={index}
                                className={`border rounded-xl p-4 transition-all ${
                                  isCycle
                                    ? "border-amber-200 bg-amber-50/10"
                                    : "border-slate-100 bg-slate-50/50"
                                }`}
                              >
                                {/* Hierarchy Row Header */}
                                <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-3">
                                  <div className="flex items-center gap-2">
                                    <div className={`w-6.5 h-6.5 rounded-lg flex items-center justify-center font-black text-xs font-mono ${
                                      isCycle ? "bg-amber-100 text-amber-900" : "bg-indigo-100 text-indigo-900"
                                    }`}>
                                      {hierarchy.root}
                                    </div>
                                    <span className="font-bold text-slate-800 text-xs">Root: {hierarchy.root}</span>
                                  </div>

                                  {isCycle ? (
                                    <span className="flex items-center gap-1 text-amber-700 bg-amber-50 border border-amber-200 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                                      <AlertTriangle className="w-3 h-3 text-amber-500" />
                                      Cycle Loop
                                    </span>
                                  ) : (
                                    <span className="flex items-center gap-1 text-emerald-700 bg-emerald-50 border border-emerald-200 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                                      <CheckCircle className="w-3 h-3 text-emerald-600" />
                                      Tree (Depth {hierarchy.depth})
                                    </span>
                                  )}
                                </div>

                                {/* Node graph details */}
                                <div className="bg-white rounded-lg p-3 border border-slate-100">
                                  {isCycle ? (
                                    <div className="p-2 text-center text-slate-500">
                                      <p className="text-xs font-semibold text-slate-700">Closed cycle detected</p>
                                      <p className="text-[10px] text-slate-400 mt-0.5">
                                        Parent/child nodes are linked in a circular pattern: {hierarchy.root}
                                      </p>
                                    </div>
                                  ) : (
                                    <div className="overflow-x-auto">
                                      <TreeNode
                                        label={hierarchy.root}
                                        children={hierarchy.tree[hierarchy.root] || {}}
                                      />
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="p-8 text-center border border-dashed border-slate-200 rounded-xl">
                          <Network className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                          <p className="text-xs text-slate-500">No valid tree hierarchies to draw in output.</p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* ====== STATS TAB ====== */}
                  {activeTab === "stats" && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-5.5 shadow-2xs space-y-6 animate-fadeIn">
                      <h3 className="font-extrabold text-slate-900 text-sm tracking-tight flex items-center gap-2">
                        <BarChart3 className="w-4.5 h-4.5 text-indigo-600" />
                        Hierarchy Metrics & Statistics
                      </h3>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-center">
                          <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">Independent Trees</span>
                          <strong className="text-slate-900 text-2xl font-black block mt-1">
                            {response.summary?.total_trees ?? 0}
                          </strong>
                        </div>
                        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-center">
                          <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">Cycles Detected</span>
                          <strong className={`text-2xl font-black block mt-1 ${
                            (response.summary?.total_cycles ?? 0) > 0 ? "text-amber-600" : "text-slate-900"
                          }`}>
                            {response.summary?.total_cycles ?? 0}
                          </strong>
                        </div>
                        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-center">
                          <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">Largest Tree Root</span>
                          <strong className="text-indigo-600 text-2xl font-black block mt-1 font-mono">
                            {response.summary?.largest_tree_root || "N/A"}
                          </strong>
                        </div>
                      </div>

                      <div className="border border-slate-100 rounded-xl overflow-hidden bg-slate-50/50">
                        <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200">
                          <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">Metrics Table</span>
                        </div>
                        <div className="p-4 space-y-3.5 text-xs">
                          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                            <span className="text-slate-500 font-medium">Total Nodes Identified</span>
                            <span className="font-bold text-slate-800">{response.summary?.total_nodes ?? 0}</span>
                          </div>
                          <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                            <span className="text-slate-500 font-medium">Total Valid Edges</span>
                            <span className="font-bold text-slate-800">{response.summary?.total_edges ?? 0}</span>
                          </div>
                          {response.summary?.tree_depths && Object.keys(response.summary.tree_depths).length > 0 && (
                            <div className="pt-2">
                              <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px] block mb-2">Depth distribution per root</span>
                              <div className="grid grid-cols-2 gap-2">
                                {Object.entries(response.summary.tree_depths).map(([rootNode, depth]: any) => (
                                  <div key={rootNode} className="bg-white border border-slate-200 px-3 py-1.5 rounded-lg flex items-center justify-between animate-fadeIn">
                                    <span className="font-mono font-bold text-indigo-600">{rootNode}</span>
                                    <span className="text-slate-500 text-[11px]">Depth: <strong className="text-slate-800">{depth}</strong></span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ====== VALIDATIONS TAB ====== */}
                  {activeTab === "validations" && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-5.5 shadow-2xs space-y-4 animate-fadeIn">
                      <h3 className="font-extrabold text-slate-900 text-sm tracking-tight flex items-center gap-2">
                        <AlertTriangle className="w-4.5 h-4.5 text-amber-500" />
                        Parser Validation Diagnostics
                      </h3>

                      {((response.invalid_entries?.length ?? 0) === 0 && (response.duplicate_edges?.length ?? 0) === 0) ? (
                        <div className="p-8 text-center border border-dashed border-slate-200 rounded-xl bg-emerald-50/10">
                          <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2 animate-bounce" />
                          <p className="text-xs font-bold text-emerald-800">No Parser Anomalies!</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">All edge entries were perfectly valid, correct, and deduplicated.</p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-4">
                          {/* Invalid inputs */}
                          {response.invalid_entries && response.invalid_entries.length > 0 ? (
                            <div className="bg-rose-50/40 border border-rose-100 rounded-xl p-4">
                              <span className="text-[10px] font-extrabold text-rose-800 block uppercase tracking-wider mb-2">
                                Invalid Entries Rejected ({response.invalid_entries.length})
                              </span>
                              <div className="flex flex-wrap gap-1.5 max-h-[140px] overflow-y-auto">
                                {response.invalid_entries.map((item: string, i: number) => (
                                  <code key={i} className="font-mono text-[10px] font-semibold text-rose-700 bg-white border border-rose-200 px-1.5 py-0.5 rounded">
                                    {item}
                                  </code>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex items-center gap-2.5 text-xs text-slate-600">
                              <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                              <span>No malformed edges rejected.</span>
                            </div>
                          )}

                          {/* Duplicate edges */}
                          {response.duplicate_edges && response.duplicate_edges.length > 0 ? (
                            <div className="bg-amber-50/40 border border-amber-100 rounded-xl p-4">
                              <span className="text-[10px] font-extrabold text-amber-800 block uppercase tracking-wider mb-2">
                                Duplicate Edges Skipped ({response.duplicate_edges.length})
                              </span>
                              <div className="flex flex-wrap gap-1.5 max-h-[140px] overflow-y-auto">
                                {response.duplicate_edges.map((item: string, i: number) => (
                                  <code key={i} className="font-mono text-[10px] font-semibold text-amber-700 bg-white border border-amber-200 px-1.5 py-0.5 rounded">
                                    {item}
                                  </code>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex items-center gap-2.5 text-xs text-slate-600">
                              <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                              <span>No redundant/duplicate edges found.</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}

                  {/* ====== RAW JSON TAB ====== */}
                  {activeTab === "raw_json" && (
                    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs animate-fadeIn">
                      <div className="bg-slate-900 px-4 py-2.5 flex items-center justify-between border-b border-slate-800">
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Code className="w-3.5 h-3.5 text-indigo-400" />
                          Complete API Response Payload
                        </span>
                        <button
                          onClick={handleCopyJson}
                          className="hover:text-white text-slate-400 text-[11px] font-bold flex items-center gap-1 cursor-pointer bg-slate-800 hover:bg-slate-750 px-2.5 py-1 rounded-md transition-all"
                        >
                          {copied ? (
                            <>
                              <CheckCircle className="w-3 h-3 text-emerald-400" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              Copy JSON
                        </>
                          )}
                        </button>
                      </div>
                      <pre className="bg-slate-950 text-emerald-400 p-4 overflow-auto text-[11px] font-mono leading-relaxed max-h-[350px]">
                        <code>{JSON.stringify(response, null, 2)}</code>
                      </pre>
                    </div>
                  )}
                </div>

              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs flex flex-col items-center justify-center min-h-[420px]">
                <Network className="w-12 h-12 text-slate-300 mb-3" />
                <h3 className="font-extrabold text-slate-800 text-sm">Awaiting Graph Submission</h3>
                <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">
                  Set your nodes list on the left, load instant presets or type in direct custom edges, then trigger the analyzer to render interactive tree hierarchies here.
                </p>
              </div>
            )}
          </section>

        </div>
      </main>

      {/* Simplified Student Footer */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
        <div>
          Candidate ID: <strong className="text-slate-600 font-semibold">{userId}</strong>
        </div>
        <div>
          Email: <strong className="text-slate-600 font-semibold">{emailId}</strong>
        </div>
        <div className="text-slate-400">
          Chitkara MERN Graph Spec • 2026
        </div>
      </footer>
    </div>
  );
}
