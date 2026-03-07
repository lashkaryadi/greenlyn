import React, { useState } from "react";
import { motion } from "motion/react";
import { Search, Filter, Building2, MapPin, TrendingDown, TrendingUp, Zap, Droplets, Leaf, Award, Users, Wind } from "lucide-react";
import { properties as mockProperties } from "../data/mockData";
import { propertiesApi } from "../services/api";
import { useApi } from "../hooks/useApi";
import { RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer, Tooltip } from "recharts";

const statusColors: Record<string, string> = {
  Excellent: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Good: "bg-blue-50 text-blue-700 border-blue-200",
  Average: "bg-amber-50 text-amber-700 border-amber-200",
  "Needs Attention": "bg-red-50 text-red-700 border-red-200",
};

const typeColors: Record<string, string> = {
  Office: "bg-violet-50 text-violet-600",
  "Mixed-Use": "bg-cyan-50 text-cyan-600",
  Industrial: "bg-orange-50 text-orange-600",
  "Life Sciences": "bg-teal-50 text-teal-600",
  Retail: "bg-pink-50 text-pink-600",
};

function ScoreBar({ value, max = 100 }: { value: number; max?: number }) {
  const pct = (value / max) * 100;
  const color = value >= 80 ? "#059669" : value >= 70 ? "#0EA5E9" : value >= 60 ? "#F59E0B" : "#EF4444";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
        />
      </div>
      <span className="text-xs font-bold text-gray-800 w-8 text-right">{value}</span>
    </div>
  );
}

function PropertyCard({ p, index }: { p: typeof properties[0]; index: number }) {
  const radarData = [
    { metric: "Energy", value: Math.round(100 - (p.energyIntensity - 20) * 1.5) },
    { metric: "Carbon", value: Math.round(100 - (p.carbonIntensity - 6) * 3.5) },
    { metric: "Water", value: Math.round(100 - (p.waterIntensity - 0.14) * 200) },
    { metric: "Waste", value: p.wasteRecycled },
    { metric: "IAQ", value: p.aqiScore },
    { metric: "Occupancy", value: p.occupancy },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.35 }}
      className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden group cursor-pointer"
    >
      {/* Header bar */}
      <div className="h-1.5 w-full" style={{
        background: p.esgScore >= 80 ? "linear-gradient(90deg, #059669, #34D399)" :
          p.esgScore >= 70 ? "linear-gradient(90deg, #0EA5E9, #38BDF8)" :
            p.esgScore >= 60 ? "linear-gradient(90deg, #F59E0B, #FCD34D)" :
              "linear-gradient(90deg, #EF4444, #FCA5A5)"
      }} />

      <div className="p-5">
        {/* Top row */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${typeColors[p.type] ?? "bg-gray-50 text-gray-600"}`}>{p.type}</span>
              <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${statusColors[p.status]}`}>{p.status}</span>
            </div>
            <h3 className="text-gray-900 font-semibold text-sm leading-tight mt-1">{p.name}</h3>
            <div className="flex items-center gap-1 mt-1 text-gray-400">
              <MapPin className="w-3 h-3" />
              <span className="text-[11px]">{p.city}</span>
            </div>
          </div>
          {/* ESG Score circle */}
          <div className="shrink-0 w-14 h-14 rounded-full flex flex-col items-center justify-center border-2 border-[#E2E8F0]"
            style={{ borderColor: p.esgScore >= 80 ? "#059669" : p.esgScore >= 70 ? "#0EA5E9" : "#F59E0B" }}>
            <span className="text-lg font-bold text-gray-900 leading-none">{p.esgScore}</span>
            <span className="text-[9px] text-gray-400 font-medium">ESG</span>
          </div>
        </div>

        {/* Metrics grid */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {[
            { icon: Zap, label: "Energy", value: `${p.energyIntensity}`, unit: "kBtu/sf", color: "text-blue-500" },
            { icon: Leaf, label: "Carbon", value: `${p.carbonIntensity}`, unit: "kg/sf", color: "text-emerald-600" },
            { icon: Droplets, label: "Water", value: `${p.waterIntensity}`, unit: "gal/sf", color: "text-cyan-500" },
          ].map(m => (
            <div key={m.label} className="bg-[#F8FAFC] rounded-xl p-2.5 text-center">
              <m.icon className={`w-3.5 h-3.5 mx-auto mb-1 ${m.color}`} />
              <div className="text-xs font-bold text-gray-900">{m.value}</div>
              <div className="text-[9px] text-gray-400">{m.unit}</div>
            </div>
          ))}
        </div>

        {/* Occupancy + Tenants */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Users className="w-3.5 h-3.5" />
            <span>{p.tenants} tenants</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <Building2 className="w-3.5 h-3.5" />
            <span>{p.area.toLocaleString()} sqft</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <span>{p.occupancy}% occupied</span>
          </div>
        </div>

        {/* Certifications */}
        {p.certifications.length > 0 ? (
          <div className="flex flex-wrap gap-1 mb-4">
            {p.certifications.map(c => (
              <span key={c} className="text-[10px] px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#059669] font-medium flex items-center gap-1">
                <Award className="w-2.5 h-2.5" />
                {c}
              </span>
            ))}
          </div>
        ) : (
          <div className="mb-4">
            <span className="text-[10px] text-gray-300 italic">No certifications yet</span>
          </div>
        )}

        {/* Radar mini chart */}
        <div className="h-28">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="60%">
              <PolarGrid stroke="#E2E8F0" />
              <PolarAngleAxis dataKey="metric" tick={{ fontSize: 9, fill: "#94A3B8" }} />
              <Radar name={p.name} dataKey="value" stroke="#059669" fill="#059669" fillOpacity={0.15} strokeWidth={1.5} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-[#F1F5F9]">
          <span className="text-[10px] text-gray-300">Updated {p.lastUpdated}</span>
          <button className="text-[11px] text-[#059669] font-semibold hover:text-[#047857] transition-colors">
            View Details →
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default function Properties() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [sort, setSort] = useState("esgScore");
  const [view, setView] = useState<"grid" | "list">("grid");

  // Fetch from API with mock fallback — normalize field names
  const { data: apiProperties } = useApi(
    () => propertiesApi.getAll().then((items: any[]) =>
      items.map((p: any) => ({
        ...p,
        esgScore: p.esg_score ?? p.esgScore,
        energyIntensity: p.energy_intensity ?? p.energyIntensity,
        carbonIntensity: p.carbon_intensity ?? p.carbonIntensity,
        waterIntensity: p.water_intensity ?? p.waterIntensity,
        wasteRecycled: p.waste_recycled ?? p.wasteRecycled,
        aqiScore: p.aqi_score ?? p.aqiScore,
        tenants: p.tenants_count ?? p.tenants,
        lastUpdated: p.last_updated ?? p.lastUpdated ?? "just now",
      }))
    ),
    mockProperties
  );
  const properties = apiProperties ?? mockProperties;

  const types = ["All", ...Array.from(new Set(properties.map(p => p.type)))];
  const statuses = ["All", "Excellent", "Good", "Average", "Needs Attention"];

  const filtered = properties
    .filter(p =>
      (typeFilter === "All" || p.type === typeFilter) &&
      (statusFilter === "All" || p.status === statusFilter) &&
      (p.name.toLowerCase().includes(search.toLowerCase()) || p.city.toLowerCase().includes(search.toLowerCase()))
    )
    .sort((a, b) => {
      if (sort === "esgScore") return b.esgScore - a.esgScore;
      if (sort === "area") return b.area - a.area;
      if (sort === "carbon") return a.carbonIntensity - b.carbonIntensity;
      return a.name.localeCompare(b.name);
    });

  const avgESG = Math.round(filtered.reduce((s, p) => s + p.esgScore, 0) / (filtered.length || 1));
  const certified = filtered.filter(p => p.certifications.length > 0).length;

  return (
    <div className="p-6 bg-[#F0F4F1] min-h-full space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Properties</h1>
          <p className="text-gray-500 text-sm mt-0.5">Manage and monitor ESG performance across your portfolio</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-white rounded-xl border border-[#E2E8F0] text-sm text-center">
            <span className="font-bold text-gray-900">{filtered.length}</span>
            <span className="text-gray-400 ml-1">properties</span>
          </div>
          <div className="px-4 py-2 bg-[#D1FAE5] rounded-xl border border-emerald-200 text-sm text-center">
            <span className="font-bold text-[#059669]">Avg {avgESG}</span>
            <span className="text-[#059669]/70 ml-1">ESG</span>
          </div>
          <div className="px-4 py-2 bg-white rounded-xl border border-[#E2E8F0] text-sm text-center">
            <span className="font-bold text-gray-900">{certified}</span>
            <span className="text-gray-400 ml-1">certified</span>
          </div>
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 bg-white border border-[#E2E8F0] rounded-xl px-3 py-2 flex-1 min-w-48">
          <Search className="w-4 h-4 text-gray-400 shrink-0" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search properties..."
            className="text-sm text-gray-700 placeholder-gray-400 outline-none flex-1 bg-transparent"
          />
        </div>
        <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
          className="text-sm border border-[#E2E8F0] rounded-xl px-3 py-2 bg-white text-gray-700 focus:outline-none">
          {types.map(t => <option key={t}>{t}</option>)}
        </select>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="text-sm border border-[#E2E8F0] rounded-xl px-3 py-2 bg-white text-gray-700 focus:outline-none">
          {statuses.map(s => <option key={s}>{s}</option>)}
        </select>
        <select value={sort} onChange={e => setSort(e.target.value)}
          className="text-sm border border-[#E2E8F0] rounded-xl px-3 py-2 bg-white text-gray-700 focus:outline-none">
          <option value="esgScore">Sort: ESG Score</option>
          <option value="area">Sort: Area</option>
          <option value="carbon">Sort: Carbon</option>
          <option value="name">Sort: Name</option>
        </select>
      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {filtered.map((p, i) => <PropertyCard key={p.id} p={p} index={i} />)}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-24 text-gray-400">
          <Building2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-medium">No properties match your filters</p>
        </div>
      )}
    </div>
  );
}
