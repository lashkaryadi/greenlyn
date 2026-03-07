import React, { useState } from "react";
import { motion } from "motion/react";
import {
  FileText, Download, Clock, CheckCircle, AlertTriangle, ExternalLink,
  Plus, Filter, BarChart3, Globe, Building2, Users, TrendingDown,
  Calendar, Search, Sparkles
} from "lucide-react";
import { reportTemplates as mockReportTemplates } from "../data/mockData";
import { reportsApi } from "../services/api";
import { useApi } from "../hooks/useApi";

const statusConfig: Record<string, { bg: string; text: string; icon: any }> = {
  "Submitted":  { bg: "bg-emerald-50", text: "text-emerald-700", icon: CheckCircle },
  "Published":  { bg: "bg-blue-50",    text: "text-blue-700",    icon: CheckCircle },
  "Draft":      { bg: "bg-gray-100",   text: "text-gray-600",    icon: Clock },
  "Due Soon":   { bg: "bg-amber-50",   text: "text-amber-700",   icon: AlertTriangle },
};

const frameworkColors: Record<string, string> = {
  "GRESB":       "#EC4899",
  "CDP":         "#0EA5E9",
  "GRI":         "#F59E0B",
  "Custom":      "#8B5CF6",
  "Regulatory":  "#EF4444",
  "ENERGY STAR": "#059669",
};

const reportCategories = [
  { icon: BarChart3,  label: "Investor Reports",   count: 3, color: "text-purple-600",  bg: "bg-purple-50" },
  { icon: Globe,      label: "ESG Frameworks",      count: 4, color: "text-blue-600",    bg: "bg-blue-50" },
  { icon: Building2,  label: "Regulatory Filings",  count: 2, color: "text-red-600",     bg: "bg-red-50" },
  { icon: Users,      label: "Tenant Reports",      count: 1, color: "text-emerald-600", bg: "bg-emerald-50" },
];

const recentActivity = [
  { action: "Board ESG Dashboard exported", user: "Sarah Chen", time: "2 hours ago", type: "export" },
  { action: "GRESB 2025 draft started", user: "Mike Rodriguez", time: "1 day ago", type: "create" },
  { action: "Tenant Sustainability Report published", user: "Lisa Park", time: "3 days ago", type: "publish" },
  { action: "NYC LL97 compliance report filed", user: "Sarah Chen", time: "1 week ago", type: "file" },
  { action: "CDP Climate Disclosure submitted", user: "Tom Wilson", time: "2 weeks ago", type: "submit" },
];

const customReportBuilder = [
  { id: "scope", label: "Scope Coverage", options: ["Scope 1 only", "Scope 1+2", "All Scopes"], selected: "All Scopes" },
  { id: "period", label: "Reporting Period", options: ["Q1 2025", "FY 2024", "FY 2023-24"], selected: "FY 2024" },
  { id: "properties", label: "Properties", options: ["All Portfolio", "Select Properties", "By Region"], selected: "All Portfolio" },
  { id: "format", label: "Output Format", options: ["PDF Report", "Excel + CSV", "PowerPoint", "Online"], selected: "PDF Report" },
];

export default function Reports() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"library" | "builder" | "activity">("library");
  const [builderSelections, setBuilderSelections] = useState<Record<string, string>>({
    scope: "All Scopes", period: "FY 2024", properties: "All Portfolio", format: "PDF Report"
  });

  const { data: apiReports } = useApi(
    () => reportsApi.getAll().then((items: any[]) =>
      items.map((r: any) => ({
        ...r,
        lastGenerated: r.last_generated ?? r.lastGenerated,
      }))
    ),
    mockReportTemplates
  );
  const reportTemplates = apiReports ?? mockReportTemplates;

  const filtered = reportTemplates.filter(r =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    r.framework.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 bg-[#F0F4F1] min-h-full space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports & Disclosures</h1>
          <p className="text-gray-500 text-sm mt-0.5">ESG reports · Regulatory filings · Investor disclosures · Custom builder</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-white border border-[#E2E8F0] text-gray-700 text-sm rounded-lg hover:bg-[#F8FAFC] font-medium">
            <Calendar className="w-4 h-4" />
            Calendar
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-[#059669] text-white text-sm rounded-lg hover:bg-[#047857] font-medium shadow-sm">
            <Plus className="w-4 h-4" />
            New Report
          </button>
        </div>
      </div>

      {/* Category summary */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {reportCategories.map((cat, i) => (
          <motion.div key={cat.label}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className="bg-white rounded-2xl p-5 border border-[#E2E8F0] shadow-sm hover:shadow-md transition-shadow cursor-pointer"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${cat.bg} mb-3`}>
              <cat.icon className={`w-5 h-5 ${cat.color}`} />
            </div>
            <div className="text-2xl font-bold text-gray-900">{cat.count}</div>
            <div className="text-xs text-gray-500 mt-0.5">{cat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white rounded-xl p-1 border border-[#E2E8F0] shadow-sm w-fit">
        {([["library", "Report Library"], ["builder", "Custom Builder"], ["activity", "Activity Log"]] as const).map(([key, label]) => (
          <button key={key} onClick={() => setActiveTab(key)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === key ? "bg-[#059669] text-white shadow-sm" : "text-gray-500 hover:text-gray-700 hover:bg-[#F8FAFC]"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === "library" && (
        <div className="space-y-5">
          {/* Search */}
          <div className="flex items-center gap-2 bg-white border border-[#E2E8F0] rounded-xl px-4 py-2.5 max-w-sm">
            <Search className="w-4 h-4 text-gray-400 shrink-0" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search reports..." className="text-sm text-gray-700 placeholder-gray-400 outline-none flex-1 bg-transparent" />
          </div>

          {/* Report cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map((rpt, i) => {
              const StatusIcon = statusConfig[rpt.status]?.icon ?? Clock;
              const fwColor = frameworkColors[rpt.framework] ?? "#6B7280";
              return (
                <motion.div key={rpt.id}
                  initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                  className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm hover:shadow-md transition-all cursor-pointer group"
                >
                  {/* Framework badge */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-sm"
                        style={{ backgroundColor: fwColor }}>
                        {rpt.framework.substring(0, 2)}
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-gray-500">{rpt.framework}</div>
                        <div className="text-sm font-semibold text-gray-900 leading-snug mt-0.5">{rpt.name}</div>
                      </div>
                    </div>
                    <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${statusConfig[rpt.status]?.bg} ${statusConfig[rpt.status]?.text}`}>
                      <StatusIcon className="w-2.5 h-2.5" />
                      {rpt.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-gray-400 mb-5">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>Generated {rpt.lastGenerated}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <FileText className="w-3 h-3" />
                      <span>{rpt.format}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-medium text-gray-700 hover:bg-[#F1F5F9] transition-colors">
                      <Download className="w-3.5 h-3.5" />
                      Download
                    </button>
                    <button className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#059669] text-white text-xs font-medium hover:bg-[#047857] transition-colors">
                      <RefreshIcon className="w-3.5 h-3.5" />
                      Regenerate
                    </button>
                    <button className="px-3 py-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-gray-500 hover:text-gray-700 transition-colors">
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === "builder" && (
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
          {/* Builder options */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="xl:col-span-2 bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
          >
            <div className="flex items-center gap-2 mb-6">
              <Sparkles className="w-5 h-5 text-[#059669]" />
              <h2 className="text-gray-900 font-semibold">Custom Report Builder</h2>
            </div>

            <div className="space-y-5">
              {customReportBuilder.map(field => (
                <div key={field.id}>
                  <label className="text-xs font-semibold text-gray-700 mb-2 block">{field.label}</label>
                  <div className="grid grid-cols-3 gap-2">
                    {field.options.map(opt => (
                      <button key={opt}
                        onClick={() => setBuilderSelections(prev => ({ ...prev, [field.id]: opt }))}
                        className={`py-2 px-3 rounded-lg text-xs font-medium border transition-all text-center ${
                          builderSelections[field.id] === opt
                            ? "bg-[#059669] text-white border-[#059669]"
                            : "bg-[#F8FAFC] text-gray-600 border-[#E2E8F0] hover:border-[#059669]/40"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              {/* Report sections checkboxes */}
              <div>
                <label className="text-xs font-semibold text-gray-700 mb-2 block">Include Sections</label>
                <div className="space-y-2">
                  {["Carbon Emissions Summary", "Energy Consumption", "Water & Waste", "ESG Score Breakdown", "Certifications Status", "Tenant Engagement", "Net-Zero Progress", "Financial Impact"].map(section => (
                    <label key={section} className="flex items-center gap-2.5 cursor-pointer group">
                      <input type="checkbox" defaultChecked className="w-4 h-4 rounded border-gray-300 text-[#059669] accent-[#059669]" />
                      <span className="text-xs text-gray-700 group-hover:text-gray-900">{section}</span>
                    </label>
                  ))}
                </div>
              </div>

              <button className="w-full py-3 bg-[#059669] text-white text-sm font-semibold rounded-xl hover:bg-[#047857] transition-colors shadow-sm flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4" />
                Generate Report with AI
              </button>
            </div>
          </motion.div>

          {/* Preview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="xl:col-span-3 bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
          >
            <h2 className="text-gray-900 font-semibold mb-5">Report Preview</h2>
            {/* Mock report preview */}
            <div className="bg-[#F8FAFC] rounded-xl p-6 border border-[#E2E8F0] min-h-96">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#059669] to-[#047857] flex items-center justify-center">
                  <Globe className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-sm font-bold text-gray-900">CRE ESG Portfolio Report</div>
                  <div className="text-xs text-gray-500">{builderSelections.period} · {builderSelections.properties}</div>
                </div>
                <div className="ml-auto px-2.5 py-1 bg-[#D1FAE5] text-[#059669] text-xs font-semibold rounded-full">
                  {builderSelections.format}
                </div>
              </div>

              <div className="space-y-4">
                {/* Executive summary preview */}
                <div className="bg-white rounded-xl p-4 border border-[#E2E8F0]">
                  <div className="text-xs font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <TrendingDown className="w-3.5 h-3.5 text-[#059669]" />
                    Executive Summary
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {[["ESG Score", "74", "+6 pts"], ["Carbon", "45.2k t", "−13%"], ["Savings", "$2.84M", "+44%"]].map(([l, v, d]) => (
                      <div key={l} className="text-center p-2 bg-[#F8FAFC] rounded-lg">
                        <div className="text-xs text-gray-400">{l}</div>
                        <div className="text-sm font-bold text-gray-900">{v}</div>
                        <div className="text-[10px] text-[#059669] font-semibold">{d}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Content sections */}
                {["Carbon Emissions Summary", "Energy Consumption", "Certifications Status"].map((section, i) => (
                  <div key={section} className="bg-white rounded-xl p-4 border border-[#E2E8F0]">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#059669]" />
                      <div className="text-xs font-semibold text-gray-700">{section}</div>
                    </div>
                    <div className="h-2 bg-[#F1F5F9] rounded-full w-full" />
                    <div className="h-2 bg-[#F1F5F9] rounded-full w-3/4 mt-2" />
                    <div className="h-2 bg-[#F1F5F9] rounded-full w-1/2 mt-2" />
                  </div>
                ))}

                <div className="text-center py-4 text-xs text-gray-400">
                  ⋯ {8 - 3} more sections included
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 mt-4">
              <button className="flex items-center gap-2 px-4 py-2.5 bg-[#059669] text-white text-sm font-medium rounded-xl hover:bg-[#047857] transition-colors">
                <Download className="w-4 h-4" />
                Export {builderSelections.format}
              </button>
              <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-[#E2E8F0] text-gray-700 text-sm font-medium rounded-xl hover:bg-[#F8FAFC] transition-colors">
                <ExternalLink className="w-4 h-4" />
                Share Link
              </button>
            </div>
          </motion.div>
        </div>
      )}

      {activeTab === "activity" && (
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
        >
          <h2 className="text-gray-900 font-semibold mb-5">Reporting Activity Log</h2>
          <div className="space-y-3">
            {recentActivity.map((entry, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
                className="flex items-center gap-4 p-4 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] hover:border-[#E2E8F0] transition-colors"
              >
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                  entry.type === "export" ? "bg-blue-50" :
                  entry.type === "publish" ? "bg-emerald-50" :
                  entry.type === "submit" || entry.type === "file" ? "bg-purple-50" :
                  "bg-amber-50"
                }`}>
                  <FileText className={`w-4 h-4 ${
                    entry.type === "export" ? "text-blue-600" :
                    entry.type === "publish" ? "text-emerald-600" :
                    entry.type === "submit" || entry.type === "file" ? "text-purple-600" :
                    "text-amber-600"
                  }`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900">{entry.action}</div>
                  <div className="text-xs text-gray-400 mt-0.5">{entry.user}</div>
                </div>
                <div className="text-xs text-gray-400 shrink-0">{entry.time}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}

function RefreshIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  );
}
