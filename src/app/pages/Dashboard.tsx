import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import {
  AreaChart, Area, BarChart, Bar, RadialBarChart, RadialBar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  PieChart, Pie, Cell, LineChart, Line
} from "recharts";
import {
  TrendingDown, TrendingUp, Leaf, Zap, Droplets, Recycle,
  DollarSign, Building2, AlertTriangle, CheckCircle, Info, XCircle,
  Award, ArrowRight, Target, Wind
} from "lucide-react";
import {
  portfolioSummary as mockPortfolioSummary,
  carbonTrend as mockCarbonTrend,
  energyTrend as mockEnergyTrend,
  scopeBreakdown as mockScopeBreakdown,
  certificationData,
  recentAlerts as mockRecentAlerts,
  esgScoreBreakdown as mockEsgScoreBreakdown,
  netZeroPathway as mockNetZeroPathway,
  properties as mockProperties
} from "../data/mockData";
import { dashboardApi } from "../services/api";
import { useApi } from "../hooks/useApi";

// ── Animated counter ─────────────────────────────────────────────
function AnimatedNumber({ value, decimals = 0, prefix = "", suffix = "" }: { value: number; decimals?: number; prefix?: string; suffix?: string }) {
  const [displayed, setDisplayed] = useState(0);
  useEffect(() => {
    const duration = 1200;
    const startTime = Date.now();
    const tick = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayed(eased * value);
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [value]);
  return <span>{prefix}{displayed.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}{suffix}</span>;
}

// ── KPI Card ────────────────────────────────────────────────────
function KPICard({ icon: Icon, label, value, unit, trend, trendLabel, color, bgColor, delay = 0 }: any) {
  const positive = trend > 0;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: "easeOut" }}
      className="bg-white rounded-2xl p-5 border border-[#E2E8F0] shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${bgColor}`}>
          <Icon className={`w-5 h-5 ${color}`} />
        </div>
        <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
          (trendLabel.includes("reduction") || trendLabel.includes("saved") || trendLabel.includes("improved"))
            ? "bg-[#D1FAE5] text-[#059669]"
            : "bg-[#FEF3C7] text-[#D97706]"
        }`}>
          <TrendingDown className="w-3 h-3" />
          {trendLabel}
        </div>
      </div>
      <div className="space-y-0.5">
        <div className="text-2xl font-bold text-gray-900 leading-tight">
          <AnimatedNumber value={value} decimals={unit === "GWh" || unit === "M gal" ? 1 : 0} prefix={unit === "$" ? "$" : ""} />
          {unit !== "$" && <span className="text-sm font-medium text-gray-400 ml-1">{unit}</span>}
          {unit === "$" && <span className="text-sm font-medium text-gray-400 ml-1">M</span>}
        </div>
        <p className="text-gray-500 text-xs">{label}</p>
      </div>
    </motion.div>
  );
}

// ── ESG Score Gauge ─────────────────────────────────────────────
function ESGScoreGauge({ score }: { score: number }) {
  const data = [{ value: score }, { value: 100 - score }];
  return (
    <div className="relative flex items-center justify-center">
      <ResponsiveContainer width={180} height={180}>
        <PieChart>
          <Pie data={data} cx="50%" cy="50%" startAngle={220} endAngle={-40}
            innerRadius={58} outerRadius={75} dataKey="value" strokeWidth={0}>
            <Cell fill="#059669" />
            <Cell fill="#E2E8F0" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold text-gray-900">{score}</span>
        <span className="text-xs text-gray-400 font-medium">ESG Score</span>
        <span className="text-[10px] text-[#059669] font-semibold mt-0.5">+6 pts YoY</span>
      </div>
    </div>
  );
}

// ── Alert icon ────────────────────────────────────────────────
function AlertIcon({ type }: { type: string }) {
  if (type === "warning") return <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />;
  if (type === "success") return <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />;
  if (type === "error") return <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />;
  return <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />;
}

const COLORS = ["#059669", "#0EA5E9", "#F59E0B", "#8B5CF6", "#EC4899"];

// ── Custom tooltip ───────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0B1F0E] border border-[#1a3520] rounded-xl p-3 shadow-xl text-xs text-white min-w-[140px]">
      <p className="font-semibold mb-2 text-[#34D399]">{label}</p>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center justify-between gap-4 mb-1">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
            <span className="text-gray-300">{p.name}</span>
          </div>
          <span className="font-medium">{p.value?.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
};

export default function Dashboard() {
  const mockFallback = {
    portfolioSummary: mockPortfolioSummary,
    carbonTrend: mockCarbonTrend,
    energyTrend: mockEnergyTrend,
    scopeBreakdown: mockScopeBreakdown,
    netZeroPathway: mockNetZeroPathway,
    recentAlerts: mockRecentAlerts,
    esgScoreBreakdown: mockEsgScoreBreakdown,
    properties: mockProperties,
  };
  const { data } = useApi(() => dashboardApi.getOverview(), mockFallback);

  const portfolioSummary = data?.portfolioSummary ?? mockPortfolioSummary;
  const carbonTrend = data?.carbonTrend ?? mockCarbonTrend;
  const energyTrend = data?.energyTrend ?? mockEnergyTrend;
  const netZeroPathway = data?.netZeroPathway ?? mockNetZeroPathway;
  const recentAlerts = data?.recentAlerts ?? mockRecentAlerts;
  const esgScoreBreakdown = data?.esgScoreBreakdown ?? mockEsgScoreBreakdown;
  const properties = data?.properties ?? mockProperties;

  return (
    <div className="p-6 space-y-6 bg-[#F0F4F1] min-h-full">
      {/* Page header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Portfolio Overview</h1>
          <p className="text-gray-500 text-sm mt-0.5">12 properties · Updated just now · Fiscal Year 2024–25</p>
        </div>
        <div className="flex items-center gap-3">
          <select className="text-sm border border-[#E2E8F0] rounded-lg px-3 py-2 bg-white text-gray-700 focus:outline-none">
            <option>FY 2024–25</option>
            <option>FY 2023–24</option>
          </select>
          <button className="flex items-center gap-2 px-4 py-2 bg-[#059669] text-white text-sm rounded-lg hover:bg-[#047857] transition-colors font-medium shadow-sm">
            <Target className="w-4 h-4" />
            Set Targets
          </button>
        </div>
      </motion.div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <KPICard icon={Leaf} label="Total Carbon (tCO₂e/yr)" value={45230} unit="t" trend={-13} trendLabel="13% reduction" color="text-emerald-600" bgColor="bg-emerald-50" delay={0} />
        <KPICard icon={Zap} label="Energy Usage (GWh/yr)" value={124.5} unit="GWh" trend={-10} trendLabel="10% reduction" color="text-blue-500" bgColor="bg-blue-50" delay={0.05} />
        <KPICard icon={Droplets} label="Water Usage (M gal)" value={2.34} unit="M gal" trend={-14} trendLabel="14% reduction" color="text-cyan-500" bgColor="bg-cyan-50" delay={0.1} />
        <KPICard icon={Recycle} label="Waste Diverted" value={67} unit="%" trend={8} trendLabel="improved 8pts" color="text-amber-500" bgColor="bg-amber-50" delay={0.15} />
        <KPICard icon={DollarSign} label="Cost Savings (YTD)" value={2.84} unit="$" trend={44} trendLabel="saved vs last yr" color="text-purple-500" bgColor="bg-purple-50" delay={0.2} />
        <KPICard icon={Building2} label="Certified Properties" value={7} unit="/12" trend={2} trendLabel="improved" color="text-rose-500" bgColor="bg-rose-50" delay={0.25} />
      </div>

      {/* Row 2: Carbon Trend + ESG Score */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Carbon Trend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="xl:col-span-2 bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-gray-900 font-semibold">Carbon Emissions Trend</h2>
              <p className="text-gray-400 text-xs mt-0.5">Scope 1, 2 & 3 · tCO₂e per month</p>
            </div>
            <div className="flex items-center gap-2">
              {["Scope 1", "Scope 2", "Scope 3", "Target"].map((l, i) => (
                <div key={l} className="flex items-center gap-1.5 text-xs text-gray-500">
                  <div className="w-3 h-2 rounded" style={{ backgroundColor: ["#EF4444", "#F59E0B", "#0EA5E9", "#059669"][i] }} />
                  {l}
                </div>
              ))}
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={carbonTrend} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
              <defs>
                {[["s1", "#EF4444"], ["s2", "#F59E0B"], ["s3", "#0EA5E9"]].map(([id, color]) => (
                  <linearGradient key={id} id={`grad-${id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={color} stopOpacity={0.25} />
                    <stop offset="95%" stopColor={color} stopOpacity={0.02} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="scope1" name="Scope 1" stackId="1" stroke="#EF4444" fill="url(#grad-s1)" strokeWidth={1.5} />
              <Area type="monotone" dataKey="scope2" name="Scope 2" stackId="1" stroke="#F59E0B" fill="url(#grad-s2)" strokeWidth={1.5} />
              <Area type="monotone" dataKey="scope3" name="Scope 3" stackId="1" stroke="#0EA5E9" fill="url(#grad-s3)" strokeWidth={1.5} />
              <Line type="monotone" dataKey="target" name="Target" stroke="#059669" strokeWidth={2} strokeDasharray="5 4" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* ESG Score + breakdown */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
        >
          <h2 className="text-gray-900 font-semibold mb-1">ESG Score</h2>
          <p className="text-gray-400 text-xs mb-4">Portfolio weighted average</p>
          <div className="flex justify-center mb-4">
            <ESGScoreGauge score={portfolioSummary.esgScore} />
          </div>
          <div className="space-y-2.5">
            {esgScoreBreakdown.slice(0, 5).map(item => (
              <div key={item.category}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-gray-600 font-medium">{item.category}</span>
                  <span className="text-gray-900 font-semibold">{item.score}</span>
                </div>
                <div className="h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${item.score}%` }}
                    transition={{ delay: 0.6, duration: 0.8 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: item.score >= 80 ? "#059669" : item.score >= 70 ? "#0EA5E9" : "#F59E0B" }}
                  />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Row 3: Energy + Certifications + Alerts */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Energy chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="xl:col-span-1 bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-gray-900 font-semibold">Energy Mix</h2>
              <p className="text-gray-400 text-xs mt-0.5">Grid vs Renewables · MWh</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={energyTrend.slice(6)} margin={{ top: 5, right: 5, left: -20, bottom: 0 }} barSize={16}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94A3B8" }} axisLine={false} tickLine={false} tickFormatter={v => `${v}`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="grid" name="Grid" stackId="a" fill="#CBD5E1" radius={[0, 0, 0, 0]} />
              <Bar dataKey="solar" name="Solar" stackId="a" fill="#F59E0B" radius={[0, 0, 0, 0]} />
              <Bar dataKey="wind" name="Wind" stackId="a" fill="#0EA5E9" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-3 mt-3">
            {[["Grid", "#CBD5E1"], ["Solar", "#F59E0B"], ["Wind", "#0EA5E9"]].map(([l, c]) => (
              <div key={l} className="flex items-center gap-1.5 text-xs text-gray-500">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: c }} />
                {l}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Net-Zero Pathway */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="xl:col-span-1 bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-gray-900 font-semibold">Net-Zero Pathway</h2>
              <p className="text-gray-400 text-xs mt-0.5">Target: Net-Zero by 2035</p>
            </div>
            <div className="px-2.5 py-1 rounded-full bg-[#D1FAE5] text-[#059669] text-xs font-semibold">
              38% complete
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={netZeroPathway} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="grad-actual" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="grad-target" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="year" tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} interval={2} />
              <YAxis tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="actual" name="Actual" stroke="#059669" fill="url(#grad-actual)" strokeWidth={2.5} connectNulls={false} />
              <Area type="monotone" dataKey="target" name="Target" stroke="#0EA5E9" fill="url(#grad-target)" strokeWidth={1.5} strokeDasharray="4 3" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Recent alerts */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="xl:col-span-1 bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-gray-900 font-semibold">Activity Feed</h2>
            <button className="text-xs text-[#059669] hover:text-[#047857] font-medium flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-3">
            {recentAlerts.map((alert, i) => (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + i * 0.06 }}
                className="flex items-start gap-3 p-3 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] transition-colors"
              >
                <AlertIcon type={alert.type} />
                <div className="min-w-0 flex-1">
                  <p className="text-gray-900 text-xs font-semibold leading-tight">{alert.title}</p>
                  <p className="text-gray-400 text-[11px] leading-snug mt-0.5 line-clamp-2">{alert.message}</p>
                  <p className="text-gray-300 text-[10px] mt-1">{alert.time}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Row 4: Properties snapshot */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
        className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden"
      >
        <div className="flex items-center justify-between p-6 border-b border-[#F1F5F9]">
          <div>
            <h2 className="text-gray-900 font-semibold">Portfolio Snapshot</h2>
            <p className="text-gray-400 text-xs mt-0.5">ESG performance across all properties</p>
          </div>
          <a href="/properties" className="text-xs text-[#059669] font-medium flex items-center gap-1 hover:text-[#047857]">
            Manage properties <ArrowRight className="w-3 h-3" />
          </a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-[#F8FAFC]">
              <tr>
                {["Property", "Type", "Area (sqft)", "ESG Score", "Carbon Intensity", "Certifications", "Status"].map(h => (
                  <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9]">
              {properties.slice(0, 6).map((p, i) => (
                <motion.tr
                  key={p.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.65 + i * 0.05 }}
                  className="hover:bg-[#F8FAFC] transition-colors group cursor-pointer"
                >
                  <td className="px-5 py-3.5">
                    <div className="font-medium text-gray-900 text-sm">{p.name}</div>
                    <div className="text-gray-400 text-xs">{p.city}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="text-xs px-2 py-1 rounded-full bg-[#F1F5F9] text-gray-600 font-medium">{p.type}</span>
                  </td>
                  <td className="px-5 py-3.5 text-gray-600 text-sm">{p.area.toLocaleString()}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="w-12 h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${p.esgScore}%`,
                            backgroundColor: p.esgScore >= 80 ? "#059669" : p.esgScore >= 70 ? "#0EA5E9" : "#F59E0B"
                          }}
                        />
                      </div>
                      <span className="text-gray-900 font-semibold text-sm">{p.esgScore}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-gray-600 text-sm">{p.carbonIntensity} kgCO₂/sqft</td>
                  <td className="px-5 py-3.5">
                    <div className="flex flex-wrap gap-1">
                      {p.certifications.length > 0 ? p.certifications.map(c => (
                        <span key={c} className="text-[10px] px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#059669] font-medium">{c}</span>
                      )) : (
                        <span className="text-[10px] text-gray-300">—</span>
                      )}
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                      p.status === "Excellent" ? "bg-[#D1FAE5] text-[#059669]" :
                      p.status === "Good" ? "bg-[#DBEAFE] text-[#2563EB]" :
                      p.status === "Average" ? "bg-[#FEF3C7] text-[#D97706]" :
                      "bg-[#FEE2E2] text-[#DC2626]"
                    }`}>{p.status}</span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
