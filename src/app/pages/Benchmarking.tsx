import React, { useState } from "react";
import { motion } from "motion/react";
import {
  BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, Radar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
  ScatterChart, Scatter, ZAxis, Cell
} from "recharts";
import { BarChart3, TrendingUp, TrendingDown, Award, Target, ArrowRight } from "lucide-react";
import { benchmarkData as mockBenchmarkData, properties, esgScoreBreakdown } from "../data/mockData";
import { benchmarkingApi } from "../services/api";
import { useApi } from "../hooks/useApi";

const marketData = {
  nationalAvg: 68,
  topQuartile: 82,
  topDecile: 91,
  portfolioAvg: 74,
};

const categoryBenchmark = [
  { category: "Energy",      portfolio: 78, nationalAvg: 64, topQuartile: 84, topDecile: 93 },
  { category: "Carbon",      portfolio: 72, nationalAvg: 61, topQuartile: 79, topDecile: 90 },
  { category: "Water",       portfolio: 81, nationalAvg: 67, topQuartile: 85, topDecile: 94 },
  { category: "Waste",       portfolio: 67, nationalAvg: 59, topQuartile: 76, topDecile: 88 },
  { category: "IAQ",         portfolio: 84, nationalAvg: 70, topQuartile: 88, topDecile: 96 },
  { category: "Social",      portfolio: 61, nationalAvg: 55, topQuartile: 72, topDecile: 84 },
];

const peerComparison = [
  { peer: "Your Portfolio", esg: 74, energy: 78, carbon: 72, water: 81, waste: 67, type: "own" },
  { peer: "Peer Group A",   esg: 71, energy: 73, carbon: 68, water: 76, waste: 63, type: "peer" },
  { peer: "GRESB Average",  esg: 68, energy: 67, carbon: 64, water: 72, waste: 59, type: "index" },
  { peer: "Top Quartile",   esg: 82, energy: 84, carbon: 79, water: 85, waste: 76, type: "top" },
  { peer: "Top Decile",     esg: 91, energy: 93, carbon: 90, water: 94, waste: 88, type: "top" },
];

const improvementOpportunities = [
  { area: "Social / Community Impact", gap: 11, potential: 3.2, effort: "Medium", priority: "High" },
  { area: "Waste Diversion Rate", gap: 9, potential: 2.1, effort: "Low", priority: "High" },
  { area: "Carbon Intensity", gap: 7, potential: 4.8, effort: "High", priority: "Medium" },
  { area: "Renewable Energy %", gap: 12, potential: 3.7, effort: "Medium", priority: "High" },
  { area: "Green Certifications", gap: 8, potential: 2.5, effort: "Medium", priority: "Medium" },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0B1F0E] border border-[#1a3520] rounded-xl p-3 text-xs text-white min-w-[150px]">
      <p className="font-semibold mb-2 text-[#34D399]">{label}</p>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex justify-between gap-4 mb-1">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
            <span className="text-gray-300">{p.name}</span>
          </div>
          <span className="font-medium">{p.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function Benchmarking() {
  const [selectedMetric, setSelectedMetric] = useState("esg");
  const metrics = ["esg", "energy", "carbon", "water", "waste"];

  const { data: benchmarkData } = useApi(
    () => benchmarkingApi.getAll().then((items: any[]) =>
      items.map((b: any) => ({
        ...b,
        peerAvg: b.peer_avg ?? b.peerAvg,
        topDecile: b.top_decile ?? b.topDecile,
      }))
    ),
    mockBenchmarkData
  );

  const radarData = categoryBenchmark.map(c => ({
    category: c.category,
    Portfolio: c.portfolio,
    "Peer Avg": c.nationalAvg,
    "Top Quartile": c.topQuartile,
  }));

  return (
    <div className="p-6 bg-[#F0F4F1] min-h-full space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Benchmarking & Analytics</h1>
          <p className="text-gray-500 text-sm mt-0.5">Peer comparison · Market positioning · Improvement opportunities</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 bg-[#D1FAE5] border border-emerald-200 rounded-lg text-xs font-semibold text-[#059669]">
            Above National Average
          </div>
          <button className="px-4 py-2 bg-[#059669] text-white text-sm rounded-lg hover:bg-[#047857] font-medium shadow-sm">
            Export Benchmark
          </button>
        </div>
      </div>

      {/* Market position KPIs */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: "Portfolio ESG Score", value: marketData.portfolioAvg, sub: "Weighted average", color: "text-[#059669]", bg: "bg-emerald-50", delta: `+${marketData.portfolioAvg - marketData.nationalAvg} vs national avg` },
          { label: "National Average", value: marketData.nationalAvg, sub: "All asset classes", color: "text-gray-700", bg: "bg-gray-50", delta: "GRESB benchmark" },
          { label: "Top Quartile", value: marketData.topQuartile, sub: "25th percentile", color: "text-blue-700", bg: "bg-blue-50", delta: `${marketData.topQuartile - marketData.portfolioAvg} pts above us` },
          { label: "Top Decile", value: marketData.topDecile, sub: "10th percentile", color: "text-purple-700", bg: "bg-purple-50", delta: "Our stretch target" },
        ].map((kpi, i) => (
          <motion.div key={kpi.label}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className="bg-white rounded-2xl p-5 border border-[#E2E8F0] shadow-sm"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${kpi.bg} mb-3`}>
              <BarChart3 className={`w-5 h-5 ${kpi.color}`} />
            </div>
            <div className={`text-3xl font-bold ${kpi.color}`}>{kpi.value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{kpi.label}</div>
            <div className="text-xs text-gray-400 mt-1">{kpi.delta}</div>
          </motion.div>
        ))}
      </div>

      {/* Portfolio bar + Radar */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Portfolio bar chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="xl:col-span-2 bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-gray-900 font-semibold">Property ESG vs Market Benchmarks</h2>
              <p className="text-gray-400 text-xs mt-0.5">All 12 properties vs Peer Average & Top Decile</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={benchmarkData} margin={{ top: 5, right: 10, left: -15, bottom: 60 }} barSize={10}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="property" tick={{ fontSize: 9, fill: "#94A3B8" }} axisLine={false} tickLine={false} angle={-45} textAnchor="end" interval={0} />
              <YAxis domain={[50, 100]} tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={68} stroke="#94A3B8" strokeDasharray="4 3" label={{ value: "Natl Avg 68", fill: "#94A3B8", fontSize: 10, position: "insideTopRight" }} />
              <ReferenceLine y={91} stroke="#8B5CF6" strokeDasharray="4 3" label={{ value: "Top 10% 91", fill: "#8B5CF6", fontSize: 10, position: "insideTopRight" }} />
              <Bar dataKey="esg" name="ESG Score" radius={[3, 3, 0, 0]}>
                {benchmarkData.map((entry, i) => (
                  <Cell key={i} fill={entry.esg >= 82 ? "#059669" : entry.esg >= 71 ? "#0EA5E9" : "#F59E0B"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-4 mt-1">
            {[["≥82 Excellent", "#059669"], ["71–81 Good", "#0EA5E9"], ["<71 Average", "#F59E0B"]].map(([l, c]) => (
              <div key={l} className="flex items-center gap-1.5 text-xs text-gray-500">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: c }} />{l}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Radar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
        >
          <h2 className="text-gray-900 font-semibold mb-1">Category Comparison</h2>
          <p className="text-gray-400 text-xs mb-4">Portfolio vs peers by ESG category</p>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="65%">
              <PolarGrid stroke="#E2E8F0" />
              <PolarAngleAxis dataKey="category" tick={{ fontSize: 10, fill: "#64748B" }} />
              <Radar name="Portfolio" dataKey="Portfolio" stroke="#059669" fill="#059669" fillOpacity={0.2} strokeWidth={2} />
              <Radar name="Peer Avg" dataKey="Peer Avg" stroke="#94A3B8" fill="transparent" strokeWidth={1.5} strokeDasharray="4 3" />
              <Radar name="Top Quartile" dataKey="Top Quartile" stroke="#0EA5E9" fill="transparent" strokeWidth={1.5} strokeDasharray="3 2" />
              <Tooltip content={<CustomTooltip />} />
            </RadarChart>
          </ResponsiveContainer>
          <div className="flex flex-col gap-1.5 mt-2">
            {[["Portfolio", "#059669"], ["Peer Avg", "#94A3B8"], ["Top Quartile", "#0EA5E9"]].map(([l, c]) => (
              <div key={l} className="flex items-center gap-1.5 text-xs text-gray-500">
                <div className="w-3 h-0.5 rounded" style={{ backgroundColor: c }} />{l}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Peer comparison table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden"
      >
        <div className="flex items-center justify-between p-6 border-b border-[#F1F5F9]">
          <div>
            <h2 className="text-gray-900 font-semibold">Multi-Metric Peer Comparison</h2>
            <p className="text-gray-400 text-xs mt-0.5">Portfolio vs peer groups across all ESG dimensions</p>
          </div>
          <div className="flex gap-1 flex-wrap">
            {metrics.map(m => (
              <button key={m} onClick={() => setSelectedMetric(m)}
                className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-colors ${selectedMetric === m ? "bg-[#059669] text-white" : "text-gray-500 hover:bg-[#F8FAFC]"}`}
              >
                {m === "esg" ? "ESG" : m}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#F8FAFC]">
              <tr>
                {["Entity", "ESG Score", "Energy", "Carbon", "Water", "Waste", "vs Portfolio"].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {peerComparison.map((peer, i) => (
                <motion.tr key={peer.peer}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                  className={`hover:bg-[#F8FAFC] transition-colors ${peer.type === "own" ? "bg-[#ECFDF5]/50" : ""}`}
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      {peer.type === "own" && <div className="w-2 h-2 rounded-full bg-[#059669]" />}
                      <span className={`text-sm font-semibold ${peer.type === "own" ? "text-[#059669]" : "text-gray-900"}`}>{peer.peer}</span>
                      {peer.type === "own" && <span className="text-[10px] bg-[#D1FAE5] text-[#059669] px-1.5 py-0.5 rounded-full font-medium">You</span>}
                    </div>
                  </td>
                  {["esg", "energy", "carbon", "water", "waste"].map(metric => (
                    <td key={metric} className="px-5 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="w-12 h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                          <div className="h-full rounded-full" style={{
                            width: `${peer[metric as keyof typeof peer]}%`,
                            backgroundColor: (peer[metric as keyof typeof peer] as number) >= 80 ? "#059669" : (peer[metric as keyof typeof peer] as number) >= 70 ? "#0EA5E9" : "#F59E0B"
                          }} />
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{peer[metric as keyof typeof peer]}</span>
                      </div>
                    </td>
                  ))}
                  <td className="px-5 py-3.5">
                    {peer.type !== "own" ? (
                      <div className={`flex items-center gap-1 text-xs font-semibold ${
                        (peer.esg - 74) >= 0 ? "text-red-600" : "text-emerald-600"
                      }`}>
                        {(peer.esg - 74) >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                        {peer.esg - 74 >= 0 ? "+" : ""}{peer.esg - 74}
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">—</span>
                    )}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Improvement opportunities */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
        className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-gray-900 font-semibold">Improvement Opportunities</h2>
            <p className="text-gray-400 text-xs mt-0.5">Gap analysis vs top quartile performance</p>
          </div>
          <button className="text-xs text-[#059669] font-medium flex items-center gap-1 hover:text-[#047857]">
            Create Action Plan <ArrowRight className="w-3 h-3" />
          </button>
        </div>
        <div className="space-y-4">
          {improvementOpportunities.map((opp, i) => (
            <motion.div key={opp.area}
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.07 }}
              className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] hover:border-[#059669]/30 transition-colors cursor-pointer"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    opp.priority === "High" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"
                  }`}>{opp.priority} Priority</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                    opp.effort === "Low" ? "bg-emerald-50 text-emerald-700" :
                    opp.effort === "Medium" ? "bg-blue-50 text-blue-700" : "bg-purple-50 text-purple-700"
                  }`}>{opp.effort} Effort</span>
                </div>
                <div className="text-sm font-semibold text-gray-900">{opp.area}</div>
              </div>
              <div className="flex items-center gap-6 shrink-0">
                <div className="text-center">
                  <div className="text-xs text-gray-400">Gap to Top Quartile</div>
                  <div className="text-base font-bold text-amber-600">−{opp.gap} pts</div>
                </div>
                <div className="text-center">
                  <div className="text-xs text-gray-400">ESG Score Impact</div>
                  <div className="text-base font-bold text-[#059669]">+{opp.potential} pts</div>
                </div>
                <button className="px-3 py-1.5 bg-[#059669] text-white text-xs font-medium rounded-lg hover:bg-[#047857] transition-colors whitespace-nowrap">
                  View Plan
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
