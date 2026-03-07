import React, { useState } from "react";
import { motion } from "motion/react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, LineChart, Line, ReferenceLine
} from "recharts";
import { Leaf, TrendingDown, Target, ArrowRight, Info, CheckCircle, AlertTriangle } from "lucide-react";
import { carbonTrend as mockCarbonTrend, scopeBreakdown as mockScopeBreakdown, netZeroPathway as mockNetZeroPathway, properties } from "../data/mockData";
import { carbonApi } from "../services/api";
import { useApi } from "../hooks/useApi";

const SCOPE_COLORS = { "Scope 1": "#EF4444", "Scope 2": "#F59E0B", "Scope 3": "#0EA5E9" };

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0B1F0E] border border-[#1a3520] rounded-xl p-3 text-xs text-white min-w-[150px]">
      <p className="font-semibold mb-2 text-[#34D399]">{label}</p>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center justify-between gap-4 mb-1">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
            <span className="text-gray-300">{p.name}</span>
          </div>
          <span className="font-medium">{p.value?.toLocaleString()} tCO₂e</span>
        </div>
      ))}
    </div>
  );
};

const carbonByProperty = properties.map(p => ({
  name: p.name.split(" ").slice(0, 2).join(" "),
  total: Math.round(p.carbonIntensity * p.area / 1000),
  intensity: p.carbonIntensity,
})).sort((a, b) => b.total - a.total);

const offsetData = [
  { name: "Renewable Energy Credits", volume: 4200, cost: 126000, status: "Active", expires: "2025-12" },
  { name: "Reforestation Projects", volume: 2800, cost: 98000, status: "Active", expires: "2026-06" },
  { name: "Direct Air Capture", volume: 800, cost: 240000, status: "Reserved", expires: "2025-09" },
  { name: "Methane Capture", volume: 1100, cost: 44000, status: "Active", expires: "2026-03" },
];

const emissionsByCategory = [
  { category: "Electricity", scope: 2, value: 24800, pct: 55 },
  { category: "Natural Gas", scope: 1, value: 7200, pct: 16 },
  { category: "Supply Chain", scope: 3, value: 5600, pct: 12 },
  { category: "Refrigerants", scope: 1, value: 2000, pct: 4 },
  { category: "Tenant Activities", scope: 3, value: 3630, pct: 8 },
  { category: "Business Travel", scope: 3, value: 2000, pct: 5 },
];

export default function CarbonAccounting() {
  const [activeScope, setActiveScope] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState("2024");

  const mockFallback = {
    carbonTrend: mockCarbonTrend,
    scopeBreakdown: mockScopeBreakdown,
    netZeroPathway: mockNetZeroPathway,
  };
  const { data } = useApi(() => carbonApi.getOverview(), mockFallback);

  const carbonTrend = data?.carbonTrend ?? mockCarbonTrend;
  const scopeBreakdown = data?.scopeBreakdown ?? mockScopeBreakdown;
  const netZeroPathway = data?.netZeroPathway ?? mockNetZeroPathway;

  const totalEmissions = scopeBreakdown.reduce((s: number, i: any) => s + (i.value ?? 0), 0);
  const totalOffsets = offsetData.reduce((s, o) => s + o.volume, 0);
  const netEmissions = totalEmissions - totalOffsets;

  return (
    <div className="p-6 bg-[#F0F4F1] min-h-full space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Carbon Accounting</h1>
          <p className="text-gray-500 text-sm mt-0.5">Scope 1, 2 & 3 emissions · GHG Protocol aligned</p>
        </div>
        <div className="flex items-center gap-3">
          <select value={selectedYear} onChange={e => setSelectedYear(e.target.value)}
            className="text-sm border border-[#E2E8F0] rounded-lg px-3 py-2 bg-white text-gray-700 focus:outline-none">
            <option>2024</option><option>2023</option><option>2022</option>
          </select>
          <button className="flex items-center gap-2 px-4 py-2 bg-[#059669] text-white text-sm rounded-lg hover:bg-[#047857] transition-colors font-medium">
            Export Report
          </button>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: "Total Emissions", value: totalEmissions.toLocaleString(), unit: "tCO₂e", delta: "−13.1% YoY", color: "text-red-600", bg: "bg-red-50", icon: "🌍" },
          { label: "Carbon Offsets", value: totalOffsets.toLocaleString(), unit: "tCO₂e", delta: "+67% offset volume", color: "text-emerald-600", bg: "bg-emerald-50", icon: "🌳" },
          { label: "Net Emissions", value: netEmissions.toLocaleString(), unit: "tCO₂e", delta: "−19% from baseline", color: "text-amber-600", bg: "bg-amber-50", icon: "⚖️" },
          { label: "Carbon Intensity", value: "10.6", unit: "kgCO₂/sqft", delta: "−11% vs portfolio avg", color: "text-blue-600", bg: "bg-blue-50", icon: "📊" },
        ].map((kpi, i) => (
          <motion.div key={kpi.label}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className="bg-white rounded-2xl p-5 border border-[#E2E8F0] shadow-sm">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${kpi.bg} mb-3 text-lg`}>
              {kpi.icon}
            </div>
            <div className="text-2xl font-bold text-gray-900">{kpi.value} <span className="text-sm font-medium text-gray-400">{kpi.unit}</span></div>
            <div className="text-xs text-gray-500 mt-0.5">{kpi.label}</div>
            <div className={`text-xs font-semibold mt-2 ${kpi.color}`}>{kpi.delta}</div>
          </motion.div>
        ))}
      </div>

      {/* Scope breakdown + monthly trend */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Scope donut */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
        >
          <h2 className="text-gray-900 font-semibold mb-1">Emissions by Scope</h2>
          <p className="text-gray-400 text-xs mb-5">GHG Protocol categories</p>

          <div className="flex justify-center mb-5">
            <div className="relative">
              <ResponsiveContainer width={200} height={200}>
                <PieChart>
                  <Pie
                    data={scopeBreakdown}
                    cx="50%" cy="50%"
                    innerRadius={58} outerRadius={85}
                    dataKey="value" paddingAngle={3}
                  >
                    {scopeBreakdown.map((entry, i) => (
                      <Cell key={i} fill={entry.color}
                        opacity={activeScope === null || activeScope === entry.name ? 1 : 0.3}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v: any) => [`${v.toLocaleString()} tCO₂e`, ""]} />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-bold text-gray-900">{(totalEmissions / 1000).toFixed(1)}k</span>
                <span className="text-xs text-gray-400">tCO₂e</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {scopeBreakdown.map(scope => (
              <button
                key={scope.name}
                onMouseEnter={() => setActiveScope(scope.name)}
                onMouseLeave={() => setActiveScope(null)}
                className="w-full"
              >
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: scope.color }} />
                    <span className="text-xs font-medium text-gray-700">{scope.name}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400">{scope.pct}%</span>
                    <span className="text-xs font-bold text-gray-900">{scope.value.toLocaleString()}</span>
                  </div>
                </div>
                <div className="h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }} animate={{ width: `${scope.pct}%` }} transition={{ duration: 0.8, delay: 0.4 }}
                    className="h-full rounded-full" style={{ backgroundColor: scope.color }}
                  />
                </div>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Monthly trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="xl:col-span-2 bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-gray-900 font-semibold">Monthly Emissions vs Target</h2>
              <p className="text-gray-400 text-xs mt-0.5">Actual stacked by scope vs monthly reduction target</p>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#D1FAE5] rounded-lg">
              <TrendingDown className="w-3.5 h-3.5 text-[#059669]" />
              <span className="text-[#059669] text-xs font-semibold">Under target by 3.1%</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={carbonTrend} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
              <defs>
                {[["s1g", "#EF4444"], ["s2g", "#F59E0B"], ["s3g", "#0EA5E9"]].map(([id, color]) => (
                  <linearGradient key={id} id={id} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={color} stopOpacity={0.02} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="scope1" name="Scope 1" stackId="1" stroke="#EF4444" fill="url(#s1g)" strokeWidth={1.5} />
              <Area type="monotone" dataKey="scope2" name="Scope 2" stackId="1" stroke="#F59E0B" fill="url(#s2g)" strokeWidth={1.5} />
              <Area type="monotone" dataKey="scope3" name="Scope 3" stackId="1" stroke="#0EA5E9" fill="url(#s3g)" strokeWidth={1.5} />
              <Line type="monotone" dataKey="target" name="Reduction Target" stroke="#059669" strokeWidth={2.5} strokeDasharray="5 4" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Emissions by category + Property breakdown */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Category breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
        >
          <h2 className="text-gray-900 font-semibold mb-5">Emissions by Category</h2>
          <div className="space-y-4">
            {emissionsByCategory.map((item, i) => (
              <div key={item.category}>
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      item.scope === 1 ? "bg-red-50 text-red-600" :
                      item.scope === 2 ? "bg-amber-50 text-amber-600" :
                      "bg-blue-50 text-blue-600"
                    }`}>Scope {item.scope}</span>
                    <span className="text-sm font-medium text-gray-700">{item.category}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400">{item.pct}%</span>
                    <span className="text-sm font-bold text-gray-900 w-20 text-right">{item.value.toLocaleString()} t</span>
                  </div>
                </div>
                <div className="h-2 bg-[#F1F5F9] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }} animate={{ width: `${item.pct}%` }} transition={{ delay: 0.5 + i * 0.07, duration: 0.7 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: item.scope === 1 ? "#EF4444" : item.scope === 2 ? "#F59E0B" : "#0EA5E9" }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Offset portfolio */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-gray-900 font-semibold">Carbon Offset Portfolio</h2>
              <p className="text-gray-400 text-xs mt-0.5">{totalOffsets.toLocaleString()} tCO₂e total offsets</p>
            </div>
            <button className="text-xs text-[#059669] font-medium flex items-center gap-1 hover:text-[#047857]">
              Add Offset <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-3">
            {offsetData.map((offset, i) => (
              <motion.div key={offset.name}
                initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.55 + i * 0.07 }}
                className="flex items-center gap-4 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] hover:border-emerald-200 transition-colors"
              >
                <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${offset.status === "Active" ? "bg-emerald-500" : "bg-amber-400"}`} />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 truncate">{offset.name}</div>
                  <div className="text-xs text-gray-400 mt-0.5">Expires {offset.expires}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold text-gray-900">{offset.volume.toLocaleString()} t</div>
                  <div className="text-xs text-gray-400">${(offset.cost / 1000).toFixed(0)}k</div>
                </div>
                <span className={`text-[10px] font-medium px-2 py-1 rounded-full ${offset.status === "Active" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                  {offset.status}
                </span>
              </motion.div>
            ))}
          </div>
          {/* Net position */}
          <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-[#D1FAE5] to-[#ECFDF5] border border-emerald-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-emerald-700 font-semibold">Net Carbon Position</div>
                <div className="text-xs text-emerald-600 mt-0.5">After all offsets applied</div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-emerald-800">{netEmissions.toLocaleString()} t</div>
                <div className="text-xs text-emerald-600">19.7% below baseline</div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Net-zero pathway */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
        className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
      >
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-gray-900 font-semibold">Net-Zero Pathway to 2035</h2>
            <p className="text-gray-400 text-xs mt-0.5">Actual performance vs Science-Based Target trajectory</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-xs text-gray-500"><div className="w-3 h-0.5 bg-[#059669]" />Actual</div>
            <div className="flex items-center gap-1.5 text-xs text-gray-500"><div className="w-3 h-0.5 border-t-2 border-dashed border-[#0EA5E9]" />SBT Target</div>
            <div className="px-2.5 py-1 rounded-full bg-[#D1FAE5] text-[#059669] text-xs font-bold">On Track ✓</div>
          </div>
        </div>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={netZeroPathway} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="grad-a" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#059669" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
            <XAxis dataKey="year" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
            <Tooltip content={<CustomTooltip />} />
            <ReferenceLine x={2024} stroke="#059669" strokeDasharray="4 3" label={{ value: "Today", fill: "#059669", fontSize: 11 }} />
            <Area type="monotone" dataKey="actual" name="Actual Emissions" stroke="#059669" fill="url(#grad-a)" strokeWidth={2.5} connectNulls={false} />
            <Line type="monotone" dataKey="target" name="SBT Target" stroke="#0EA5E9" strokeWidth={2} strokeDasharray="6 4" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
