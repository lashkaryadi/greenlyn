import React, { useState } from "react";
import { motion } from "motion/react";
import { Users, Star, CheckCircle, XCircle, TrendingUp, Recycle, Zap, MessageSquare, Award, ChevronRight } from "lucide-react";
import { tenants as mockTenants } from "../data/mockData";
import { tenantsApi } from "../services/api";
import { useApi } from "../hooks/useApi";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from "recharts";

const engagementPrograms = [
  { name: "Green Lease Adoption", participants: 6, total: 8, target: 8, pct: 75, color: "#059669", icon: "📋" },
  { name: "Recycling Champions Program", participants: 7, total: 8, target: 8, pct: 87.5, color: "#0EA5E9", icon: "♻️" },
  { name: "Energy Reduction Challenge", participants: 5, total: 8, target: 8, pct: 62.5, color: "#F59E0B", icon: "⚡" },
  { name: "Sustainability Training", participants: 8, total: 8, target: 8, pct: 100, color: "#8B5CF6", icon: "🎓" },
  { name: "Green Commute Incentives", participants: 4, total: 8, target: 8, pct: 50, color: "#EC4899", icon: "🚲" },
  { name: "Water Conservation Awards", participants: 6, total: 8, target: 8, pct: 75, color: "#06B6D4", icon: "💧" },
];

const tenantSatisfactionTrend = [
  { q: "Q1 2023", score: 74 },
  { q: "Q2 2023", score: 76 },
  { q: "Q3 2023", score: 78 },
  { q: "Q4 2023", score: 79 },
  { q: "Q1 2024", score: 81 },
  { q: "Q2 2024", score: 82 },
  { q: "Q3 2024", score: 84 },
  { q: "Q4 2024", score: 84 },
];

const recognitionAwards = [
  { tenant: "BioNexus Labs", award: "Sustainability Leader 2024", icon: "🏆", date: "Dec 2024" },
  { tenant: "ClearPath Analytics", award: "Energy Champion Q3", icon: "⚡", date: "Sep 2024" },
  { tenant: "Apex Technologies", award: "Zero Waste Achiever", icon: "♻️", date: "Nov 2024" },
  { tenant: "GlobalShift Consulting", award: "Green Commute Award", icon: "🌱", date: "Oct 2024" },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0B1F0E] border border-[#1a3520] rounded-xl p-3 text-xs text-white">
      <p className="text-[#34D399] font-semibold mb-1">{label}</p>
      {payload.map((p: any, i: number) => (
        <p key={i}>{p.name}: <span className="font-bold">{p.value}</span></p>
      ))}
    </div>
  );
};

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 85 ? "#059669" : score >= 70 ? "#0EA5E9" : "#F59E0B";
  const bg = score >= 85 ? "#D1FAE5" : score >= 70 ? "#DBEAFE" : "#FEF3C7";
  return (
    <span className="text-xs font-bold px-2.5 py-1 rounded-full" style={{ color, backgroundColor: bg }}>
      {score}
    </span>
  );
}

export default function TenantEngagement() {
  const [activeTab, setActiveTab] = useState<"tenants" | "programs" | "recognition">("tenants");

  const { data: apiTenants } = useApi(
    () => tenantsApi.getAll().then((items: any[]) =>
      items.map((t: any) => ({
        ...t,
        sustainScore: t.sustain_score ?? t.sustainScore,
        energyCompliance: t.energy_compliance ?? t.energyCompliance,
        greenLease: t.green_lease ?? t.greenLease,
      }))
    ),
    mockTenants
  );
  const tenants = apiTenants ?? mockTenants;

  const avgSatisfaction = Math.round(tenants.reduce((s, t) => s + t.satisfaction, 0) / tenants.length);
  const greenLeaseCount = tenants.filter(t => t.greenLease).length;

  return (
    <div className="p-6 bg-[#F0F4F1] min-h-full space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tenant Engagement</h1>
          <p className="text-gray-500 text-sm mt-0.5">Sustainability portal · Green leases · Recognition programs</p>
        </div>
        <button className="px-4 py-2 bg-[#059669] text-white text-sm rounded-lg hover:bg-[#047857] transition-colors font-medium">
          Send Newsletter
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: "Avg Satisfaction Score", value: `${avgSatisfaction}%`, delta: "+5pts YoY", color: "text-emerald-600", bg: "bg-emerald-50", icon: Star },
          { label: "Green Lease Compliance", value: `${greenLeaseCount}/${tenants.length}`, delta: "75% adoption", color: "text-blue-600", bg: "bg-blue-50", icon: CheckCircle },
          { label: "Avg Sustainability Score", value: "75", delta: "+12pts vs onboarding", color: "text-purple-600", bg: "bg-purple-50", icon: TrendingUp },
          { label: "Program Participants", value: "8/8", delta: "100% training complete", color: "text-amber-600", bg: "bg-amber-50", icon: Award },
        ].map((kpi, i) => (
          <motion.div key={kpi.label}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className="bg-white rounded-2xl p-5 border border-[#E2E8F0] shadow-sm"
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${kpi.bg} mb-3`}>
              <kpi.icon className={`w-4.5 h-4.5 ${kpi.color}`} />
            </div>
            <div className="text-2xl font-bold text-gray-900">{kpi.value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{kpi.label}</div>
            <div className={`text-xs font-semibold mt-2 ${kpi.color}`}>{kpi.delta}</div>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white rounded-xl p-1 border border-[#E2E8F0] shadow-sm w-fit">
        {(["tenants", "programs", "recognition"] as const).map(t => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
              activeTab === t ? "bg-[#059669] text-white shadow-sm" : "text-gray-500 hover:text-gray-700 hover:bg-[#F8FAFC]"
            }`}
          >
            {t === "tenants" ? "Tenant Directory" : t === "programs" ? "Programs" : "Recognition"}
          </button>
        ))}
      </div>

      {activeTab === "tenants" && (
        <div className="space-y-4">
          {/* Satisfaction chart */}
          <div className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-gray-900 font-semibold">Tenant Satisfaction Trend</h2>
                <p className="text-gray-400 text-xs mt-0.5">Quarterly NPS-style sustainability satisfaction score</p>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 bg-[#D1FAE5] rounded-lg">
                <TrendingUp className="w-3.5 h-3.5 text-[#059669]" />
                <span className="text-[#059669] text-xs font-bold">+10pts over 2 years</span>
              </div>
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={tenantSatisfactionTrend} barSize={28} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis dataKey="q" tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                <YAxis domain={[60, 100]} tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="score" name="Satisfaction %" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Tenant table */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden">
            <div className="p-5 border-b border-[#F1F5F9]">
              <h2 className="text-gray-900 font-semibold">Tenant Sustainability Profiles</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-[#F8FAFC]">
                  <tr>
                    {["Tenant", "Property", "Sustainability Score", "Energy Compliance", "Recycling Rate", "Green Lease", "Satisfaction"].map(h => (
                      <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {tenants.map((t, i) => (
                    <motion.tr key={t.id}
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                      className="hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                    >
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-gray-900 text-sm">{t.name}</div>
                        <div className="text-gray-400 text-xs">{t.area.toLocaleString()} sqft</div>
                      </td>
                      <td className="px-5 py-3.5 text-gray-500 text-xs">{t.property}</td>
                      <td className="px-5 py-3.5"><ScoreBadge score={t.sustainScore} /></td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                            <div className="h-full rounded-full bg-[#059669]" style={{ width: `${t.energyCompliance}%` }} />
                          </div>
                          <span className="text-xs text-gray-700">{t.energyCompliance}%</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <Recycle className="w-3.5 h-3.5 text-emerald-500" />
                          <span className="text-sm font-medium text-gray-700">{t.recycling}%</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        {t.greenLease
                          ? <CheckCircle className="w-4.5 h-4.5 text-emerald-500" />
                          : <XCircle className="w-4.5 h-4.5 text-gray-300" />}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                          <span className="text-sm font-bold text-gray-900">{t.satisfaction}</span>
                        </div>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === "programs" && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {engagementPrograms.map((prog, i) => (
              <motion.div key={prog.name}
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="text-2xl">{prog.icon}</div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900 text-sm">{prog.name}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{prog.participants} of {prog.total} tenants enrolled</div>
                  </div>
                  <div className="text-lg font-bold" style={{ color: prog.color }}>{prog.pct}%</div>
                </div>
                <div className="h-3 bg-[#F1F5F9] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${prog.pct}%` }}
                    transition={{ delay: 0.3 + i * 0.07, duration: 0.9 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: prog.color }}
                  />
                </div>
                <div className="flex items-center justify-between mt-3 text-xs">
                  <span className="text-gray-400">Target: {prog.target} tenants</span>
                  <button className="text-[#059669] font-medium hover:text-[#047857]">Manage →</button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "recognition" && (
        <div className="space-y-4">
          <div className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm">
            <h2 className="text-gray-900 font-semibold mb-5">Sustainability Recognition Awards</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {recognitionAwards.map((award, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.07 }}
                  className="flex items-center gap-4 p-4 rounded-xl bg-gradient-to-r from-[#F8FAFC] to-[#ECFDF5] border border-emerald-100"
                >
                  <div className="text-3xl">{award.icon}</div>
                  <div>
                    <div className="font-bold text-gray-900 text-sm">{award.award}</div>
                    <div className="text-emerald-700 text-xs font-medium mt-0.5">{award.tenant}</div>
                    <div className="text-gray-400 text-xs mt-0.5">{award.date}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
          <div className="bg-gradient-to-r from-[#0B1F0E] to-[#0D2418] rounded-2xl p-6 border border-[#1a3520] shadow-sm">
            <h3 className="text-white font-semibold mb-2">🏆 Nominate a Tenant</h3>
            <p className="text-[#6EE7B7]/70 text-sm mb-4">Recognize outstanding sustainability performance with quarterly awards and incentives.</p>
            <button className="px-5 py-2.5 bg-[#059669] text-white text-sm rounded-lg hover:bg-[#047857] transition-colors font-medium">
              Start Nomination
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
