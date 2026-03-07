import React, { useState } from "react";
import { motion } from "motion/react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line
} from "recharts";
import {
  HardHat, DollarSign, Zap, Leaf, TrendingUp, CheckCircle, Clock, AlertTriangle,
  ArrowRight, Plus, Filter, Calendar, Target
} from "lucide-react";
import { projects as mockProjects } from "../data/mockData";
import { projectsApi } from "../services/api";
import { useApi } from "../hooks/useApi";

const categoryColors: Record<string, { bg: string; text: string; dot: string }> = {
  "Renewable Energy":   { bg: "bg-amber-50",   text: "text-amber-700",   dot: "bg-amber-500" },
  "Energy Efficiency":  { bg: "bg-blue-50",    text: "text-blue-700",    dot: "bg-blue-500" },
  "EV Infrastructure":  { bg: "bg-purple-50",  text: "text-purple-700",  dot: "bg-purple-500" },
  "IoT/Smart Building": { bg: "bg-cyan-50",    text: "text-cyan-700",    dot: "bg-cyan-500" },
  "Biodiversity":       { bg: "bg-green-50",   text: "text-green-700",   dot: "bg-green-500" },
  "Water Conservation": { bg: "bg-teal-50",    text: "text-teal-700",    dot: "bg-teal-500" },
  "Energy Storage":     { bg: "bg-orange-50",  text: "text-orange-700",  dot: "bg-orange-500" },
};

const statusConfig: Record<string, { bg: string; text: string; icon: any }> = {
  "Completed":   { bg: "bg-emerald-50", text: "text-emerald-700", icon: CheckCircle },
  "In Progress": { bg: "bg-blue-50",    text: "text-blue-700",    icon: Clock },
  "Planned":     { bg: "bg-amber-50",   text: "text-amber-700",   icon: Target },
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0B1F0E] border border-[#1a3520] rounded-xl p-3 text-xs text-white min-w-[150px]">
      <p className="font-semibold mb-2 text-[#34D399]">{label}</p>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex justify-between gap-6 mb-1">
          <span className="text-gray-300">{p.name}</span>
          <span className="font-medium">${(p.value / 1000).toFixed(0)}k</span>
        </div>
      ))}
    </div>
  );
};

const roiData = projects.filter(p => p.annualSavings > 0).map(p => ({
  name: p.name.split(" — ")[0].substring(0, 16),
  roi: p.roi,
  savings: p.annualSavings,
}));

const totalBudget = projects.reduce((s, p) => s + p.budget, 0);
const totalSpent = projects.reduce((s, p) => s + p.spent, 0);
const totalSavings = projects.reduce((s, p) => s + p.annualSavings, 0);
const totalCarbon = projects.reduce((s, p) => s + p.carbonReduction, 0);

export default function ProjectTracking() {
  const [filter, setFilter] = useState("All");
  const [view, setView] = useState<"cards" | "table">("cards");

  const { data: apiProjects } = useApi(
    () => projectsApi.getAll().then((items: any[]) =>
      items.map((p: any) => ({
        ...p,
        annualSavings: p.annual_savings ?? p.annualSavings,
        carbonReduction: p.carbon_reduction ?? p.carbonReduction,
        startDate: p.start_date ?? p.startDate,
        endDate: p.end_date ?? p.endDate,
      }))
    ),
    mockProjects
  );
  const projects = apiProjects ?? mockProjects;

  const statuses = ["All", "In Progress", "Planned", "Completed"];
  const filtered = filter === "All" ? projects : projects.filter(p => p.status === filter);

  return (
    <div className="p-6 bg-[#F0F4F1] min-h-full space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Project Tracking</h1>
          <p className="text-gray-500 text-sm mt-0.5">Capital improvement · Energy retrofits · Sustainability initiatives</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-[#E2E8F0] text-gray-700 text-sm rounded-lg hover:bg-[#F8FAFC] font-medium">
            <Calendar className="w-4 h-4" />
            Timeline View
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-[#059669] text-white text-sm rounded-lg hover:bg-[#047857] font-medium shadow-sm">
            <Plus className="w-4 h-4" />
            New Project
          </button>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { icon: DollarSign, label: "Total Project Budget", value: `$${(totalBudget / 1_000_000).toFixed(1)}M`, delta: `$${(totalSpent / 1_000_000).toFixed(1)}M spent`, color: "text-blue-600", bg: "bg-blue-50" },
          { icon: TrendingUp, label: "Annual Savings (Delivered)", value: `$${(totalSavings / 1_000_000).toFixed(2)}M`, delta: "Across completed projects", color: "text-emerald-600", bg: "bg-emerald-50" },
          { icon: Leaf, label: "Carbon Reduction", value: `${totalCarbon.toLocaleString()} t`, delta: "tCO₂e lifetime reduction", color: "text-green-600", bg: "bg-green-50" },
          { icon: Zap, label: "Active Projects", value: projects.filter(p => p.status === "In Progress").length.toString(), delta: `${projects.filter(p => p.status === "Planned").length} planned`, color: "text-purple-600", bg: "bg-purple-50" },
        ].map((kpi, i) => (
          <motion.div key={kpi.label}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className="bg-white rounded-2xl p-5 border border-[#E2E8F0] shadow-sm"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${kpi.bg} mb-3`}>
              <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
            </div>
            <div className="text-2xl font-bold text-gray-900">{kpi.value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{kpi.label}</div>
            <div className={`text-xs font-semibold mt-2 ${kpi.color}`}>{kpi.delta}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Budget vs Spend */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-gray-900 font-semibold">Budget vs. Spend</h2>
              <p className="text-gray-400 text-xs mt-0.5">Per project · USD</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={projects.map(p => ({ name: p.name.split(" — ")[0].substring(0, 14), budget: p.budget, spent: p.spent }))}
              margin={{ top: 5, right: 5, left: -10, bottom: 0 }} barGap={2} barSize={12}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 9, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="budget" name="Budget" fill="#E2E8F0" radius={[3, 3, 0, 0]} />
              <Bar dataKey="spent" name="Spent" fill="#059669" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-4 mt-2">
            {[["Budget", "#E2E8F0"], ["Spent", "#059669"]].map(([l, c]) => (
              <div key={l} className="flex items-center gap-1.5 text-xs text-gray-500">
                <div className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: c }} />{l}
              </div>
            ))}
          </div>
        </motion.div>

        {/* ROI by project */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-gray-900 font-semibold">Project ROI</h2>
              <p className="text-gray-400 text-xs mt-0.5">Return on investment % per initiative</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={roiData} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }} barSize={14}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: "#64748B" }} axisLine={false} tickLine={false} width={80} />
              <Tooltip
                formatter={(v: any) => [`${v}%`, "ROI"]}
                contentStyle={{ background: "#0B1F0E", border: "1px solid #1a3520", borderRadius: 12, fontSize: 12, color: "#fff" }}
              />
              <Bar dataKey="roi" name="ROI" fill="#0EA5E9" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Filter tabs */}
      <div className="flex items-center justify-between">
        <div className="flex gap-1 bg-white rounded-xl p-1 border border-[#E2E8F0] shadow-sm">
          {statuses.map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${filter === s ? "bg-[#059669] text-white shadow-sm" : "text-gray-500 hover:text-gray-700 hover:bg-[#F8FAFC]"}`}
            >
              {s}
              <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full ${filter === s ? "bg-white/20 text-white" : "bg-[#F1F5F9] text-gray-500"}`}>
                {s === "All" ? projects.length : projects.filter(p => p.status === s).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Project cards */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
        {filtered.map((project, i) => {
          const StatusIcon = statusConfig[project.status]?.icon ?? Clock;
          const cat = categoryColors[project.category] ?? { bg: "bg-gray-50", text: "text-gray-600", dot: "bg-gray-400" };
          return (
            <motion.div key={project.id}
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm hover:shadow-md transition-all cursor-pointer group"
            >
              {/* Top */}
              <div className="flex items-start justify-between gap-3 mb-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${cat.bg} ${cat.text}`}>{project.category}</span>
                    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${statusConfig[project.status]?.bg} ${statusConfig[project.status]?.text}`}>
                      <StatusIcon className="w-2.5 h-2.5" />
                      {project.status}
                    </span>
                  </div>
                  <h3 className="text-gray-900 font-semibold text-sm leading-snug">{project.name}</h3>
                  <p className="text-gray-400 text-xs mt-1">{project.property}</p>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs text-gray-400">ROI</div>
                  <div className="text-xl font-bold text-[#059669]">{project.roi}%</div>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mb-4">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-gray-500">Progress</span>
                  <span className="font-semibold text-gray-900">{project.progress}%</span>
                </div>
                <div className="h-2.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${project.progress}%` }}
                    transition={{ delay: 0.4 + i * 0.04, duration: 0.9 }}
                    className="h-full rounded-full"
                    style={{ background: project.progress === 100 ? "#059669" : project.progress > 0 ? "#0EA5E9" : "#E2E8F0" }}
                  />
                </div>
              </div>

              {/* Metrics grid */}
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="bg-[#F8FAFC] rounded-xl p-3 text-center">
                  <div className="text-xs text-gray-400 mb-0.5">Budget</div>
                  <div className="text-sm font-bold text-gray-900">${(project.budget / 1_000_000).toFixed(1)}M</div>
                </div>
                <div className="bg-[#F8FAFC] rounded-xl p-3 text-center">
                  <div className="text-xs text-gray-400 mb-0.5">Savings/yr</div>
                  <div className="text-sm font-bold text-emerald-700">
                    {project.annualSavings > 0 ? `$${(project.annualSavings / 1000).toFixed(0)}k` : "—"}
                  </div>
                </div>
                <div className="bg-[#F8FAFC] rounded-xl p-3 text-center">
                  <div className="text-xs text-gray-400 mb-0.5">CO₂ Red.</div>
                  <div className="text-sm font-bold text-gray-900">{project.carbonReduction}t</div>
                </div>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-3 border-t border-[#F1F5F9]">
                <div className="flex items-center gap-3 text-xs text-gray-400">
                  <span>{project.startDate}</span>
                  <ArrowRight className="w-3 h-3" />
                  <span>{project.endDate}</span>
                </div>
                <button className="text-xs text-[#059669] font-semibold hover:text-[#047857] opacity-0 group-hover:opacity-100 transition-opacity">
                  View Details →
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Summary footer */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
        className="bg-gradient-to-r from-[#0B1F0E] to-[#0D2418] rounded-2xl p-6 border border-[#1a3520]"
      >
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-white font-semibold text-lg">Portfolio Impact Summary</h3>
            <p className="text-[#6EE7B7]/70 text-sm mt-0.5">Cumulative effect of all active & completed sustainability projects</p>
          </div>
          <div className="flex items-center gap-8">
            {[
              { label: "Total Invested", value: `$${(totalSpent / 1_000_000).toFixed(1)}M`, color: "text-[#34D399]" },
              { label: "Annual Returns", value: `$${(totalSavings / 1_000_000).toFixed(2)}M`, color: "text-[#FCD34D]" },
              { label: "Carbon Avoided", value: `${totalCarbon.toLocaleString()} tCO₂e`, color: "text-[#93C5FD]" },
            ].map(m => (
              <div key={m.label} className="text-center">
                <div className={`text-xl font-bold ${m.color}`}>{m.value}</div>
                <div className="text-[#6EE7B7]/50 text-xs mt-0.5">{m.label}</div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
