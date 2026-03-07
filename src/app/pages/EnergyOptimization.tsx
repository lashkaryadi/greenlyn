import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Legend
} from "recharts";
import { Zap, TrendingDown, Sun, Wind, Battery, Activity, DollarSign, ArrowUp, ArrowDown, Minus } from "lucide-react";
import { energyTrend as mockEnergyTrend, iotSensors as mockIotSensors } from "../data/mockData";
import { energyApi } from "../services/api";
import { useApi } from "../hooks/useApi";

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0B1F0E] border border-[#1a3520] rounded-xl p-3 text-xs text-white">
      <p className="font-semibold mb-2 text-[#34D399]">{label}</p>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex justify-between gap-6 mb-1">
          <span className="text-gray-300">{p.name}</span>
          <span className="font-medium">{p.value?.toLocaleString()} MWh</span>
        </div>
      ))}
    </div>
  );
};

// Simulated real-time data
function generateRealTimeData() {
  return Array.from({ length: 24 }, (_, i) => ({
    time: `${String(i).padStart(2, "0")}:00`,
    demand: 180 + Math.sin((i - 8) * 0.4) * 60 + Math.random() * 20,
    baseline: 200 + Math.sin((i - 8) * 0.3) * 40,
  }));
}

const efficiencyProjects = [
  { name: "HVAC Smart Controls", property: "One Market Plaza", status: "Active", annualSavings: 186000, energySavings: 1240, roi: 22.4, completion: 100 },
  { name: "LED Lighting Retrofit", property: "Pacific Industrial", status: "Completed", annualSavings: 94000, energySavings: 680, roi: 24.7, completion: 100 },
  { name: "Building Envelope Sealing", property: "Midtown Commerce", status: "Active", annualSavings: 142000, energySavings: 920, roi: 18.1, completion: 78 },
  { name: "Smart Thermostat Network", property: "Greenway Corporate", status: "Active", annualSavings: 78000, energySavings: 520, roi: 31.2, completion: 92 },
  { name: "Peak Demand Response", property: "Portfolio-Wide", status: "Planned", annualSavings: 210000, energySavings: 1480, roi: 28.6, completion: 12 },
  { name: "Chiller Plant Optimization", property: "Harbor View Tower", status: "Active", annualSavings: 112000, energySavings: 780, roi: 19.7, completion: 65 },
];

const renewableBreakdown = [
  { name: "Solar PV On-Site", mwh: 12800, pct: 42, color: "#F59E0B", icon: "☀️" },
  { name: "Wind PPAs", mwh: 8600, pct: 28, color: "#0EA5E9", icon: "💨" },
  { name: "Solar PPAs", mwh: 5400, pct: 18, color: "#FCD34D", icon: "🌤️" },
  { name: "Hydro RECs", mwh: 3600, pct: 12, color: "#06B6D4", icon: "💧" },
];

export default function EnergyOptimization() {
  const [rtData, setRtData] = useState(generateRealTimeData());
  const [tick, setTick] = useState(0);

  const mockFallback = { energyTrend: mockEnergyTrend, iotSensors: mockIotSensors };
  const { data } = useApi(() => energyApi.getOverview(), mockFallback);

  const energyTrend = data?.energyTrend ?? mockEnergyTrend;
  const iotSensors = data?.iotSensors ?? mockIotSensors;

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setRtData(prev => prev.map((d, i) => ({
        ...d,
        demand: Math.max(80, d.demand + (Math.random() - 0.5) * 8),
      })));
      setTick(t => t + 1);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const currentDemand = Math.round(rtData[new Date().getHours()]?.demand ?? 220);
  const renewablePct = 38;

  return (
    <div className="p-6 bg-[#F0F4F1] min-h-full space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Energy Optimization</h1>
          <p className="text-gray-500 text-sm mt-0.5">Real-time monitoring · Renewable tracking · Efficiency ROI</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg">
            <Activity className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
            <span className="text-emerald-700 text-xs font-semibold">Live Data</span>
          </div>
          <button className="px-4 py-2 bg-[#059669] text-white text-sm rounded-lg hover:bg-[#047857] transition-colors font-medium">
            Run AI Optimizer
          </button>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">
        {[
          { icon: Zap, label: "Total Consumption", value: "124.5 GWh", delta: "−10%", color: "text-blue-600", bg: "bg-blue-50", positive: true },
          { icon: Sun, label: "Renewable Energy", value: `${renewablePct}%`, delta: "+8pts", color: "text-amber-600", bg: "bg-amber-50", positive: true },
          { icon: Activity, label: "Peak Demand", value: `${currentDemand} kW`, delta: "Live", color: "text-purple-600", bg: "bg-purple-50", positive: false },
          { icon: DollarSign, label: "Energy Cost Savings", value: "$2.1M", delta: "+7%", color: "text-emerald-600", bg: "bg-emerald-50", positive: true },
          { icon: Battery, label: "Storage Capacity", value: "2.4 MWh", delta: "+0.4 MWh", color: "text-cyan-600", bg: "bg-cyan-50", positive: true },
        ].map((kpi, i) => (
          <motion.div key={kpi.label}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className="bg-white rounded-2xl p-4 border border-[#E2E8F0] shadow-sm"
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${kpi.bg} mb-3`}>
              <kpi.icon className={`w-4.5 h-4.5 ${kpi.color}`} />
            </div>
            <div className="text-xl font-bold text-gray-900">{kpi.value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{kpi.label}</div>
            <div className={`text-xs font-semibold mt-2 flex items-center gap-1 ${kpi.positive ? "text-emerald-600" : "text-purple-600"}`}>
              {kpi.positive ? <TrendingDown className="w-3 h-3" /> : <Activity className="w-3 h-3" />}
              {kpi.delta}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Real-time demand + Energy trend */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Real-time demand */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-gray-900 font-semibold">Real-Time Demand Profile</h2>
              <p className="text-gray-400 text-xs mt-0.5">Portfolio total · kW · 24-hour view</p>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-gray-400">Current:</span>
              <span className="font-bold text-gray-900">{currentDemand} kW</span>
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={rtData} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="grad-demand" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} interval={3} />
              <YAxis tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <Tooltip
                content={({ active, payload, label }) => active && payload?.length ? (
                  <div className="bg-[#0B1F0E] border border-[#1a3520] rounded-xl p-3 text-xs text-white">
                    <p className="font-semibold text-[#34D399] mb-1">{label}</p>
                    <p>Demand: {Math.round(payload[0]?.value as number)} kW</p>
                    <p className="text-gray-400">Baseline: {Math.round(payload[1]?.value as number)} kW</p>
                  </div>
                ) : null}
              />
              <ReferenceLine y={260} stroke="#F59E0B" strokeDasharray="4 3" label={{ value: "Peak limit", fontSize: 10, fill: "#F59E0B" }} />
              <Area type="monotone" dataKey="demand" name="Demand" stroke="#0EA5E9" fill="url(#grad-demand)" strokeWidth={2} />
              <Line type="monotone" dataKey="baseline" name="Baseline" stroke="#CBD5E1" strokeWidth={1.5} strokeDasharray="4 3" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Annual energy trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-gray-900 font-semibold">Energy Mix Trend</h2>
              <p className="text-gray-400 text-xs mt-0.5">Monthly consumption · Grid vs Renewables · MWh</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={energyTrend} margin={{ top: 5, right: 5, left: -15, bottom: 0 }} barSize={18}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} tickFormatter={v => `${v}`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="grid" name="Grid" stackId="a" fill="#CBD5E1" />
              <Bar dataKey="solar" name="Solar" stackId="a" fill="#F59E0B" />
              <Bar dataKey="wind" name="Wind" stackId="a" fill="#0EA5E9" radius={[3, 3, 0, 0]} />
              <Line type="monotone" dataKey="baseline" name="2023 Baseline" stroke="#EF4444" strokeWidth={1.5} strokeDasharray="5 4" dot={false} />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-4 mt-3">
            {[["Grid", "#CBD5E1"], ["Solar", "#F59E0B"], ["Wind", "#0EA5E9"], ["Baseline", "#EF4444"]].map(([l, c]) => (
              <div key={l} className="flex items-center gap-1.5 text-xs text-gray-500">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: c }} />
                {l}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Renewable breakdown + IoT Sensors */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Renewable */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
        >
          <h2 className="text-gray-900 font-semibold mb-1">Renewable Energy Sources</h2>
          <p className="text-gray-400 text-xs mb-5">30,400 MWh renewable · 38% portfolio share</p>
          <div className="space-y-4">
            {renewableBreakdown.map((r, i) => (
              <motion.div key={r.name}
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.07 }}
                className="flex items-center gap-4"
              >
                <span className="text-xl shrink-0">{r.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-medium text-gray-700">{r.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">{r.mwh.toLocaleString()} MWh</span>
                      <span className="text-xs font-bold text-gray-900">{r.pct}%</span>
                    </div>
                  </div>
                  <div className="h-2 bg-[#F1F5F9] rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }} animate={{ width: `${r.pct}%` }} transition={{ delay: 0.6 + i * 0.07, duration: 0.8 }}
                      className="h-full rounded-full" style={{ backgroundColor: r.color }}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          <div className="mt-5 p-4 rounded-xl bg-amber-50 border border-amber-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-amber-800">Renewable Target FY2025</div>
                <div className="text-xs text-amber-600 mt-0.5">Goal: 50% renewable energy share</div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-amber-700">38%</div>
                <div className="text-xs text-amber-600">of 50% target</div>
              </div>
            </div>
            <div className="h-2 bg-amber-200 rounded-full overflow-hidden mt-3">
              <div className="h-full rounded-full bg-amber-500" style={{ width: "76%" }} />
            </div>
            <div className="text-xs text-amber-600 mt-1.5">76% of annual target achieved</div>
          </div>
        </motion.div>

        {/* IoT Sensors */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-gray-900 font-semibold">IoT Sensor Network</h2>
              <p className="text-gray-400 text-xs mt-0.5">847 sensors · 98.2% uptime</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-gray-500">Live</span>
            </div>
          </div>
          <div className="space-y-2.5">
            {iotSensors.map((sensor, i) => (
              <motion.div key={sensor.id}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 + i * 0.06 }}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-colors ${
                  sensor.status === "Alert" ? "bg-red-50 border-red-200" :
                  sensor.status === "Offline" ? "bg-gray-50 border-gray-200" :
                  "bg-[#F8FAFC] border-[#F1F5F9] hover:border-emerald-200"
                }`}
              >
                <div className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                  sensor.status === "Online" ? "bg-emerald-400 animate-pulse" :
                  sensor.status === "Alert" ? "bg-red-500 animate-pulse" :
                  "bg-gray-300"
                }`} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-gray-900">{sensor.type}</span>
                    <span className="text-[10px] text-gray-400">·</span>
                    <span className="text-[10px] text-gray-400 truncate">{sensor.property}</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">{sensor.reading}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {sensor.trend === "up" ? <ArrowUp className="w-3 h-3 text-red-500" /> :
                   sensor.trend === "down" ? <ArrowDown className="w-3 h-3 text-emerald-500" /> :
                   <Minus className="w-3 h-3 text-gray-400" />}
                  <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                    sensor.status === "Online" ? "bg-emerald-50 text-emerald-700" :
                    sensor.status === "Alert" ? "bg-red-50 text-red-700" :
                    "bg-gray-50 text-gray-500"
                  }`}>{sensor.status}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Efficiency projects */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
        className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden"
      >
        <div className="flex items-center justify-between p-6 border-b border-[#F1F5F9]">
          <div>
            <h2 className="text-gray-900 font-semibold">Energy Efficiency Projects</h2>
            <p className="text-gray-400 text-xs mt-0.5">ROI tracking across all improvement initiatives</p>
          </div>
          <button className="text-xs text-[#059669] font-medium hover:text-[#047857]">+ Add Project</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#F8FAFC]">
              <tr>
                {["Project", "Property", "Status", "Progress", "Energy Savings", "Annual Savings", "ROI"].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {efficiencyProjects.map((p, i) => (
                <tr key={p.name} className="hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-5 py-3.5 font-medium text-gray-900 text-sm">{p.name}</td>
                  <td className="px-5 py-3.5 text-gray-500 text-xs">{p.property}</td>
                  <td className="px-5 py-3.5">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                      p.status === "Completed" ? "bg-emerald-50 text-emerald-700" :
                      p.status === "Active" ? "bg-blue-50 text-blue-700" :
                      "bg-amber-50 text-amber-700"
                    }`}>{p.status}</span>
                  </td>
                  <td className="px-5 py-3.5 min-w-[120px]">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-[#059669]" style={{ width: `${p.completion}%` }} />
                      </div>
                      <span className="text-xs text-gray-700 w-8">{p.completion}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-gray-700 text-sm">{p.energySavings.toLocaleString()} MWh/yr</td>
                  <td className="px-5 py-3.5 text-emerald-700 font-semibold text-sm">${(p.annualSavings / 1000).toFixed(0)}k/yr</td>
                  <td className="px-5 py-3.5">
                    <span className="text-sm font-bold text-gray-900">{p.roi}%</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
