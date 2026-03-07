import React, { useState } from "react";
import { motion } from "motion/react";
import { Shield, AlertTriangle, CheckCircle, Clock, FileText, Calendar, ExternalLink, Bell } from "lucide-react";
import { regulatoryItems as mockRegulatoryItems } from "../data/mockData";
import { complianceApi } from "../services/api";
import { useApi } from "../hooks/useApi";

const riskColors: Record<string, { bg: string; text: string; border: string }> = {
  Low: { bg: "bg-emerald-50", text: "text-emerald-700", border: "border-emerald-200" },
  Medium: { bg: "bg-amber-50", text: "text-amber-700", border: "border-amber-200" },
  High: { bg: "bg-red-50", text: "text-red-700", border: "border-red-200" },
};

const statusConfig: Record<string, { bg: string; text: string; icon: any }> = {
  "Compliant": { bg: "bg-emerald-50", text: "text-emerald-700", icon: CheckCircle },
  "In Progress": { bg: "bg-blue-50", text: "text-blue-700", icon: Clock },
  "Action Required": { bg: "bg-red-50", text: "text-red-700", icon: AlertTriangle },
  "Not Started": { bg: "bg-gray-50", text: "text-gray-600", icon: Clock },
  "Due Soon": { bg: "bg-amber-50", text: "text-amber-700", icon: Bell },
};

const frameworks = [
  { name: "GRESB", description: "Global Real Estate Sustainability Benchmark", status: "Submitted 2024", score: 78, color: "#EC4899" },
  { name: "CDP", description: "Carbon Disclosure Project", status: "Submitted 2024", score: 82, color: "#0EA5E9" },
  { name: "GRI", description: "Global Reporting Initiative Standards", status: "In Preparation", score: null, color: "#F59E0B" },
  { name: "TCFD", description: "Task Force on Climate-related Financial Disclosures", status: "Draft", score: null, color: "#8B5CF6" },
  { name: "SASB", description: "Sustainability Accounting Standards Board", status: "Aligned", score: null, color: "#059669" },
  { name: "UN SDGs", description: "United Nations Sustainable Development Goals", status: "Mapped", score: null, color: "#06B6D4" },
];

const upcomingDeadlines = regulatoryItems
  .filter(r => r.daysRemaining <= 200)
  .sort((a, b) => a.daysRemaining - b.daysRemaining);

const auditLog = [
  { date: "2025-02-15", action: "NYC LL97 compliance report filed", user: "Sarah Chen", status: "Completed" },
  { date: "2025-02-01", action: "Boston BERDO 2.0 documentation submitted", user: "Mike Rodriguez", status: "Completed" },
  { date: "2025-01-20", action: "Seattle Benchmarking data upload", user: "Lisa Park", status: "Completed" },
  { date: "2025-01-10", action: "GRESB 2024 submission verified", user: "Sarah Chen", status: "Completed" },
  { date: "2024-12-15", action: "CDP Climate questionnaire submitted", user: "Tom Wilson", status: "Completed" },
  { date: "2024-11-30", action: "Chicago BESP preliminary review", user: "Mike Rodriguez", status: "Action Required" },
];

export default function RegulatoryCompliance() {
  const [filterStatus, setFilterStatus] = useState("All");

  const { data: apiItems } = useApi(
    () => complianceApi.getAll().then((items: any[]) =>
      items.map((r: any) => ({
        ...r,
        daysRemaining: r.days_remaining ?? r.daysRemaining,
      }))
    ),
    mockRegulatoryItems
  );
  const regulatoryItems = apiItems ?? mockRegulatoryItems;

  const compliant = regulatoryItems.filter(r => r.status === "Compliant").length;
  const actionRequired = regulatoryItems.filter(r => r.status === "Action Required").length;
  const inProgress = regulatoryItems.filter(r => r.status === "In Progress" || r.status === "Not Started").length;

  const filtered = regulatoryItems.filter(r =>
    filterStatus === "All" || r.status === filterStatus
  );

  return (
    <div className="p-6 bg-[#F0F4F1] min-h-full space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Regulatory Compliance</h1>
          <p className="text-gray-500 text-sm mt-0.5">Multi-jurisdiction tracking · CDP · GRI · GRESB · Local regulations</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-[#E2E8F0] text-gray-700 text-sm rounded-lg hover:bg-[#F8FAFC] transition-colors font-medium">
            <Calendar className="w-4 h-4" />
            Reporting Calendar
          </button>
          <button className="px-4 py-2 bg-[#059669] text-white text-sm rounded-lg hover:bg-[#047857] transition-colors font-medium">
            Generate Report
          </button>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: "Compliant", value: compliant, total: regulatoryItems.length, color: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200", icon: CheckCircle },
          { label: "Action Required", value: actionRequired, total: regulatoryItems.length, color: "text-red-700", bg: "bg-red-50", border: "border-red-200", icon: AlertTriangle },
          { label: "In Progress / Not Started", value: inProgress, total: regulatoryItems.length, color: "text-blue-700", bg: "bg-blue-50", border: "border-blue-200", icon: Clock },
          { label: "Compliance Rate", value: `${Math.round((compliant / regulatoryItems.length) * 100)}%`, total: null, color: "text-purple-700", bg: "bg-purple-50", border: "border-purple-200", icon: Shield },
        ].map((kpi, i) => (
          <motion.div key={kpi.label}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className={`bg-white rounded-2xl p-5 border-2 ${kpi.border} shadow-sm`}
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${kpi.bg} mb-3`}>
              <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
            </div>
            <div className={`text-2xl font-bold ${kpi.color}`}>{kpi.value}</div>
            {kpi.total && <div className="text-xs text-gray-400 mt-0.5">of {kpi.total} regulations</div>}
            <div className="text-xs text-gray-600 font-medium mt-1">{kpi.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Regulations table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="xl:col-span-2 bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden"
        >
          <div className="flex items-center justify-between p-5 border-b border-[#F1F5F9]">
            <h2 className="text-gray-900 font-semibold">Regulatory Tracker</h2>
            <div className="flex gap-1">
              {["All", "Compliant", "In Progress", "Action Required"].map(s => (
                <button key={s} onClick={() => setFilterStatus(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    filterStatus === s ? "bg-[#059669] text-white" : "text-gray-500 hover:bg-[#F8FAFC]"
                  }`}>{s}</button>
              ))}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-[#F8FAFC]">
                <tr>
                  {["Regulation", "Jurisdiction", "Type", "Deadline", "Status", "Risk"].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9]">
                {filtered.map((item, i) => {
                  const StatusIcon = statusConfig[item.status]?.icon ?? CheckCircle;
                  return (
                    <motion.tr key={item.id}
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }}
                      className="hover:bg-[#F8FAFC] transition-colors cursor-pointer"
                    >
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-gray-900 text-sm">{item.regulation}</div>
                      </td>
                      <td className="px-4 py-3.5 text-gray-500 text-xs whitespace-nowrap">{item.jurisdiction}</td>
                      <td className="px-4 py-3.5">
                        <span className="text-xs px-2 py-1 rounded-full bg-[#F1F5F9] text-gray-600 font-medium">{item.type}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="text-xs text-gray-700 font-medium">{item.deadline}</div>
                        <div className={`text-[10px] mt-0.5 ${item.daysRemaining <= 90 ? "text-red-500 font-semibold" : "text-gray-400"}`}>
                          {item.daysRemaining} days
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${statusConfig[item.status]?.bg} ${statusConfig[item.status]?.text}`}>
                          <StatusIcon className="w-3 h-3" />
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${riskColors[item.risk]?.bg} ${riskColors[item.risk]?.text} ${riskColors[item.risk]?.border}`}>
                          {item.risk}
                        </span>
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Right column */}
        <div className="space-y-5">
          {/* Upcoming deadlines */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="bg-white rounded-2xl p-5 border border-[#E2E8F0] shadow-sm"
          >
            <h2 className="text-gray-900 font-semibold mb-4 flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-500" />
              Upcoming Deadlines
            </h2>
            <div className="space-y-3">
              {upcomingDeadlines.slice(0, 5).map((r, i) => (
                <div key={r.id} className={`flex items-start gap-3 p-3 rounded-xl border ${r.daysRemaining <= 90 ? "bg-red-50 border-red-200" : r.daysRemaining <= 150 ? "bg-amber-50 border-amber-200" : "bg-[#F8FAFC] border-[#F1F5F9]"}`}>
                  <div className={`mt-0.5 text-xs font-bold px-1.5 py-0.5 rounded min-w-[40px] text-center ${r.daysRemaining <= 90 ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>
                    {r.daysRemaining}d
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-gray-900 leading-tight">{r.regulation}</div>
                    <div className="text-[10px] text-gray-400 mt-0.5">{r.jurisdiction}</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Disclosure frameworks */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl p-5 border border-[#E2E8F0] shadow-sm"
          >
            <h2 className="text-gray-900 font-semibold mb-4">Disclosure Frameworks</h2>
            <div className="space-y-2.5">
              {frameworks.map((f, i) => (
                <div key={f.name} className="flex items-center gap-3 p-3 rounded-xl bg-[#F8FAFC] hover:bg-[#F1F5F9] transition-colors cursor-pointer">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-xs font-bold shrink-0" style={{ backgroundColor: f.color }}>
                    {f.name.substring(0, 2)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-gray-900">{f.name}</div>
                    <div className="text-[10px] text-gray-400 truncate">{f.status}</div>
                  </div>
                  {f.score && <span className="text-xs font-bold text-gray-900">{f.score}</span>}
                  <ExternalLink className="w-3 h-3 text-gray-300 shrink-0" />
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Audit trail */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
        className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
      >
        <h2 className="text-gray-900 font-semibold mb-5 flex items-center gap-2">
          <FileText className="w-4 h-4 text-[#059669]" />
          Compliance Audit Trail
        </h2>
        <div className="space-y-2.5">
          {auditLog.map((entry, i) => (
            <motion.div key={i}
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.06 }}
              className="flex items-center gap-5 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9]"
            >
              <div className="text-xs text-gray-400 w-24 shrink-0">{entry.date}</div>
              <div className="flex-1 text-sm text-gray-700 font-medium">{entry.action}</div>
              <div className="text-xs text-gray-400 shrink-0">{entry.user}</div>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                entry.status === "Completed" ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
              }`}>{entry.status}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
