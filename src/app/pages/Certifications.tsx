import React, { useState } from "react";
import { motion } from "motion/react";
import { Award, CheckCircle, Clock, AlertTriangle, FileText, ExternalLink, ChevronRight } from "lucide-react";
import { certificationData as mockCertificationData, properties } from "../data/mockData";
import { certificationsApi } from "../services/api";
import { useApi } from "../hooks/useApi";

const certDetails: Record<string, { color: string; bg: string; border: string; description: string; nextDeadline: string }> = {
  "LEED Platinum": { color: "#059669", bg: "#D1FAE5", border: "#A7F3D0", description: "Leadership in Energy and Environmental Design — highest rating", nextDeadline: "Mar 2026" },
  "LEED Gold": { color: "#059669", bg: "#ECFDF5", border: "#D1FAE5", description: "LEED certification — Gold tier requires 60–79 points", nextDeadline: "Jun 2026" },
  "LEED Silver": { color: "#6B7280", bg: "#F9FAFB", border: "#E5E7EB", description: "LEED certification — Silver tier requires 50–59 points", nextDeadline: "Sep 2025" },
  "ENERGY STAR": { color: "#0EA5E9", bg: "#E0F2FE", border: "#BAE6FD", description: "EPA ENERGY STAR — score of 75+ required", nextDeadline: "Dec 2025" },
  "WELL Gold/Platinum": { color: "#8B5CF6", bg: "#EDE9FE", border: "#DDD6FE", description: "WELL Building Standard — health & wellness focused", nextDeadline: "Apr 2026" },
  "BREEAM Excellent": { color: "#F59E0B", bg: "#FEF3C7", border: "#FDE68A", description: "Building Research Establishment Environmental Assessment Method", nextDeadline: "Aug 2026" },
  "GRESB Submission": { color: "#EC4899", bg: "#FCE7F3", border: "#FBCFE8", description: "Global Real Estate Sustainability Benchmark — investor reporting", nextDeadline: "Jul 2025" },
};

const propertyProgress = properties.map(p => ({
  id: p.id,
  name: p.name,
  city: p.city,
  current: p.certifications,
  esgScore: p.esgScore,
  leedPoints: Math.round(p.esgScore * 0.8),
  energyStarScore: Math.round(p.esgScore * 0.95),
  wellScore: Math.round(p.aqiScore * 0.9),
  nextTarget: p.esgScore >= 85 ? "LEED Platinum" :
    p.esgScore >= 78 ? "LEED Gold" :
    p.esgScore >= 70 ? "LEED Silver" : "ENERGY STAR",
  readiness: Math.round((p.esgScore / 100) * 100),
}));

const milestones = [
  { date: "Jan 2024", event: "ENERGY STAR Portfolio Manager submission", property: "Portfolio-Wide", status: "Completed", icon: "⭐" },
  { date: "Mar 2024", event: "LEED Gold recertification — Greenway Corporate", property: "Greenway Corporate Center", status: "Completed", icon: "🥇" },
  { date: "Jun 2024", event: "WELL Platinum audit — Emerald Medical Campus", property: "Emerald Medical Campus", status: "Completed", icon: "💚" },
  { date: "Sep 2024", event: "GRESB survey submission", property: "Portfolio", status: "Completed", icon: "📊" },
  { date: "Dec 2024", event: "LEED Silver application — Tech Campus East", property: "Tech Campus East", status: "Completed", icon: "🥈" },
  { date: "Mar 2025", event: "LEED Platinum documentation — One Market Plaza", property: "One Market Plaza", status: "In Progress", icon: "🏆" },
  { date: "Jul 2025", event: "GRESB 2025 annual submission", property: "Portfolio", status: "Upcoming", icon: "📊" },
  { date: "Sep 2025", event: "BREEAM Excellent pre-assessment — Greenway", property: "Greenway Corporate Center", status: "Upcoming", icon: "🌿" },
];

export default function Certifications() {
  const [selected, setSelected] = useState<string | null>(null);
  const [tab, setTab] = useState<"overview" | "properties" | "timeline">("overview");

  const { data: certificationData } = useApi(() => certificationsApi.getAll(), mockCertificationData);

  return (
    <div className="p-6 bg-[#F0F4F1] min-h-full space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Certification Management</h1>
          <p className="text-gray-500 text-sm mt-0.5">LEED · ENERGY STAR · WELL · BREEAM · GRESB</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-[#D1FAE5] rounded-xl border border-emerald-200">
            <span className="font-bold text-[#059669]">7</span>
            <span className="text-[#059669]/70 text-sm ml-1">active certifications</span>
          </div>
          <button className="px-4 py-2 bg-[#059669] text-white text-sm rounded-lg hover:bg-[#047857] transition-colors font-medium">
            + Start Application
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white rounded-xl p-1 border border-[#E2E8F0] shadow-sm w-fit">
        {(["overview", "properties", "timeline"] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-5 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
              tab === t ? "bg-[#059669] text-white shadow-sm" : "text-gray-500 hover:text-gray-700 hover:bg-[#F8FAFC]"
            }`}
          >
            {t === "overview" ? "Framework Overview" : t === "properties" ? "By Property" : "Timeline"}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="space-y-5">
          {/* Certification cards grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {certificationData.map((cert, i) => {
              const details = certDetails[cert.name];
              const isSelected = selected === cert.name;
              return (
                <motion.div key={cert.name}
                  initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                  onClick={() => setSelected(isSelected ? null : cert.name)}
                  className={`bg-white rounded-2xl p-6 border-2 shadow-sm cursor-pointer transition-all duration-200 ${
                    isSelected ? "border-[#059669] shadow-lg" : "border-[#E2E8F0] hover:border-[#059669]/40 hover:shadow-md"
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="text-2xl">{cert.icon}</div>
                      <div>
                        <div className="font-semibold text-gray-900 text-sm">{cert.name}</div>
                        <div className="text-xs text-gray-400 mt-0.5">{details?.description.split(" — ")[0]}</div>
                      </div>
                    </div>
                    <div className={`px-2.5 py-1 rounded-full text-xs font-bold`} style={{ backgroundColor: details?.bg, color: details?.color }}>
                      {cert.count}/{cert.target}
                    </div>
                  </div>

                  {/* Progress */}
                  <div className="mb-3">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-gray-500">{cert.count} certified of {cert.target} target</span>
                      <span className="font-semibold text-gray-700">{Math.round((cert.count / cert.target) * 100)}%</span>
                    </div>
                    <div className="h-2.5 bg-[#F1F5F9] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(cert.count / cert.target) * 100}%` }}
                        transition={{ delay: 0.4 + i * 0.07, duration: 0.9 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: details?.color }}
                      />
                    </div>
                  </div>

                  {/* Properties dots */}
                  <div className="flex items-center gap-1.5 mb-4">
                    {Array.from({ length: cert.target }).map((_, idx) => (
                      <div key={idx} className={`w-3 h-3 rounded-full border-2 transition-all`}
                        style={{
                          backgroundColor: idx < cert.count ? details?.color : "transparent",
                          borderColor: idx < cert.count ? details?.color : "#E2E8F0"
                        }} />
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-gray-400">
                      <Clock className="w-3 h-3" />
                      <span>Next review: {details?.nextDeadline}</span>
                    </div>
                    <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${isSelected ? "rotate-90" : ""}`} />
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Summary stats */}
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            {[
              { label: "Total Certifications", value: "14", sub: "across 7 frameworks", color: "text-gray-900" },
              { label: "Properties Certified", value: "7 / 12", sub: "58% of portfolio", color: "text-gray-900" },
              { label: "Certified Area", value: "3.4M sqft", sub: "79% of total portfolio area", color: "text-gray-900" },
              { label: "Avg LEED Points", value: "62 pts", sub: "+8 pts vs prior year", color: "text-emerald-700" },
            ].map((s, i) => (
              <motion.div key={s.label}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + i * 0.06 }}
                className="bg-white rounded-2xl p-5 border border-[#E2E8F0] shadow-sm"
              >
                <div className={`text-2xl font-bold ${s.color} mb-1`}>{s.value}</div>
                <div className="text-xs text-gray-500 font-medium">{s.label}</div>
                <div className="text-xs text-gray-400 mt-0.5">{s.sub}</div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {tab === "properties" && (
        <div className="space-y-4">
          {propertyProgress.map((p, i) => (
            <motion.div key={p.id}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="bg-white rounded-2xl p-5 border border-[#E2E8F0] shadow-sm"
            >
              <div className="flex flex-col md:flex-row md:items-center gap-4">
                {/* Property info */}
                <div className="md:w-56 shrink-0">
                  <div className="font-semibold text-gray-900 text-sm">{p.name}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{p.city}</div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {p.current.length > 0 ? p.current.map(c => (
                      <span key={c} className="text-[10px] px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#059669] font-medium flex items-center gap-1">
                        <CheckCircle className="w-2.5 h-2.5" /> {c}
                      </span>
                    )) : (
                      <span className="text-[10px] text-gray-400 italic">No certifications</span>
                    )}
                  </div>
                </div>

                {/* Score bars */}
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { label: "LEED Points", value: p.leedPoints, max: 110, color: "#059669", target: 60 },
                    { label: "ENERGY STAR Score", value: p.energyStarScore, max: 100, color: "#0EA5E9", target: 75 },
                    { label: "WELL Score", value: p.wellScore, max: 100, color: "#8B5CF6", target: 70 },
                  ].map(score => (
                    <div key={score.label}>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="text-gray-600 font-medium">{score.label}</span>
                        <span className="font-bold text-gray-900">{score.value}</span>
                      </div>
                      <div className="h-2 bg-[#F1F5F9] rounded-full overflow-hidden relative">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(score.value / score.max) * 100}%` }}
                          transition={{ delay: 0.3 + i * 0.04, duration: 0.8 }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: score.color }}
                        />
                        {/* Target line */}
                        <div className="absolute top-0 h-full w-0.5 bg-gray-400 opacity-50"
                          style={{ left: `${(score.target / score.max) * 100}%` }} />
                      </div>
                      <div className="text-[10px] text-gray-400 mt-1">Target: {score.target} {score.label.includes("Points") ? "pts" : ""}</div>
                    </div>
                  ))}
                </div>

                {/* Next target */}
                <div className="shrink-0 text-right">
                  <div className="text-[10px] text-gray-400 mb-1">Next target</div>
                  <div className="text-xs font-bold text-[#059669]">{p.nextTarget}</div>
                  <div className="text-[10px] text-gray-400 mt-1">{p.readiness}% ready</div>
                  <div className="mt-2 px-3 py-1.5 bg-[#F8FAFC] rounded-lg text-xs text-[#059669] font-medium border border-[#E2E8F0] hover:bg-[#D1FAE5] transition-colors cursor-pointer">
                    View Checklist →
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {tab === "timeline" && (
        <div className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm">
          <h2 className="text-gray-900 font-semibold mb-6">Certification Milestone Timeline</h2>
          <div className="relative">
            <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-[#E2E8F0]" />
            <div className="space-y-4">
              {milestones.map((m, i) => (
                <motion.div key={i}
                  initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
                  className="flex items-start gap-5 relative"
                >
                  <div className={`relative z-10 w-12 h-12 rounded-xl flex items-center justify-center text-xl shrink-0 border-2 shadow-sm ${
                    m.status === "Completed" ? "bg-[#D1FAE5] border-emerald-200" :
                    m.status === "In Progress" ? "bg-[#DBEAFE] border-blue-200" :
                    "bg-[#F8FAFC] border-[#E2E8F0]"
                  }`}>
                    {m.icon}
                  </div>
                  <div className="flex-1 pt-2">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-xs text-gray-400 font-medium">{m.date}</span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        m.status === "Completed" ? "bg-[#D1FAE5] text-[#059669]" :
                        m.status === "In Progress" ? "bg-[#DBEAFE] text-[#2563EB]" :
                        "bg-[#F1F5F9] text-gray-500"
                      }`}>{m.status}</span>
                    </div>
                    <div className="text-sm font-medium text-gray-900">{m.event}</div>
                    <div className="text-xs text-gray-400 mt-0.5">{m.property}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
