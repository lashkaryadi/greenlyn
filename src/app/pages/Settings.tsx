import React, { useState } from "react";
import { motion } from "motion/react";
import {
  Settings2, Bell, Shield, Users, Building2, Globe, Key,
  Mail, Smartphone, CheckCircle, ChevronRight, ToggleLeft, Zap
} from "lucide-react";

const settingsSections = [
  { id: "profile", icon: Users, label: "User & Team", desc: "Manage users, roles, and permissions" },
  { id: "notifications", icon: Bell, label: "Notifications", desc: "Alert preferences and reporting frequency" },
  { id: "integrations", icon: Zap, label: "Integrations", desc: "Connect to BMS, utilities, and data sources" },
  { id: "security", icon: Shield, label: "Security & Compliance", desc: "Authentication, audit logs, data residency" },
  { id: "portfolio", icon: Building2, label: "Portfolio Settings", desc: "Units, fiscal year, baseline year" },
  { id: "api", icon: Key, label: "API & Webhooks", desc: "Manage API keys and webhook endpoints" },
];

const teamMembers = [
  { name: "Sarah Chen", role: "Portfolio Manager", email: "sarah@creplat.com", access: "Admin", avatar: "SC" },
  { name: "Mike Rodriguez", role: "Sustainability Director", email: "mike@creplat.com", access: "Admin", avatar: "MR" },
  { name: "Lisa Park", role: "ESG Analyst", email: "lisa@creplat.com", access: "Editor", avatar: "LP" },
  { name: "Tom Wilson", role: "Compliance Officer", email: "tom@creplat.com", access: "Editor", avatar: "TW" },
  { name: "Emily Zhang", role: "Asset Manager", email: "emily@creplat.com", access: "Viewer", avatar: "EZ" },
];

const integrationList = [
  { name: "Yardi Voyager", type: "Property Mgmt", status: "Connected", logo: "YV" },
  { name: "JLL Instant Insights", type: "Market Data", status: "Connected", logo: "JLL" },
  { name: "Urjanet", type: "Utility Data", status: "Connected", logo: "UR" },
  { name: "OpenWeatherMap", type: "Weather API", status: "Connected", logo: "OW" },
  { name: "Schneider EcoStruxure", type: "BMS", status: "Pending", logo: "SE" },
  { name: "Carbon Direct", type: "Offsets", status: "Pending", logo: "CD" },
];

export default function Settings() {
  const [active, setActive] = useState("profile");
  const [notifications, setNotifications] = useState({
    energy: true, carbon: true, compliance: true, weekly: true, monthly: false, instant: false,
  });

  return (
    <div className="p-6 bg-[#F0F4F1] min-h-full space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-500 text-sm mt-0.5">Manage your platform preferences, team, and integrations</p>
        </div>
        <button className="px-4 py-2 bg-[#059669] text-white text-sm rounded-lg hover:bg-[#047857] font-medium shadow-sm">
          Save Changes
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar nav */}
        <div className="lg:w-64 shrink-0">
          <nav className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-2 space-y-1">
            {settingsSections.map(sec => (
              <button key={sec.id} onClick={() => setActive(sec.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all ${
                  active === sec.id ? "bg-[#059669]/10 text-[#059669] border border-[#059669]/20" : "text-gray-600 hover:bg-[#F8FAFC] hover:text-gray-900"
                }`}
              >
                <sec.icon className={`w-4 h-4 shrink-0 ${active === sec.id ? "text-[#059669]" : ""}`} />
                <div className="min-w-0">
                  <div className={`text-sm font-medium ${active === sec.id ? "text-[#059669]" : "text-gray-800"}`}>{sec.label}</div>
                  <div className="text-[10px] text-gray-400 truncate hidden sm:block">{sec.desc}</div>
                </div>
                {active === sec.id && <ChevronRight className="w-3.5 h-3.5 text-[#059669] ml-auto shrink-0" />}
              </button>
            ))}
          </nav>
        </div>

        {/* Main content */}
        <div className="flex-1 min-w-0 space-y-5">
          {active === "profile" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
            >
              <h2 className="text-gray-900 font-semibold mb-5">Team Members</h2>
              <div className="space-y-3">
                {teamMembers.map((member, i) => (
                  <div key={member.email} className="flex items-center gap-4 p-4 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] hover:border-[#E2E8F0] transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#059669] to-[#047857] flex items-center justify-center text-white text-sm font-bold shrink-0">
                      {member.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-gray-900">{member.name}</div>
                      <div className="text-xs text-gray-400">{member.role} · {member.email}</div>
                    </div>
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                      member.access === "Admin" ? "bg-purple-50 text-purple-700" :
                      member.access === "Editor" ? "bg-blue-50 text-blue-700" : "bg-gray-100 text-gray-600"
                    }`}>{member.access}</span>
                    <button className="text-xs text-gray-400 hover:text-gray-700">Edit</button>
                  </div>
                ))}
              </div>
              <button className="mt-4 flex items-center gap-2 px-4 py-2 border border-dashed border-[#E2E8F0] rounded-xl text-sm text-gray-500 hover:border-[#059669] hover:text-[#059669] transition-colors w-full justify-center">
                + Invite Team Member
              </button>
            </motion.div>
          )}

          {active === "notifications" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
            >
              <h2 className="text-gray-900 font-semibold mb-6">Notification Preferences</h2>
              <div className="space-y-5">
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Alert Types</h3>
                  <div className="space-y-3">
                    {[
                      { key: "energy", label: "Energy Spike Alerts", desc: "When property exceeds peak demand threshold" },
                      { key: "carbon", label: "Carbon Budget Alerts", desc: "When monthly emissions approach target" },
                      { key: "compliance", label: "Compliance Deadlines", desc: "Regulatory reporting reminders" },
                    ].map(item => (
                      <div key={item.key} className="flex items-center justify-between p-4 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9]">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{item.label}</div>
                          <div className="text-xs text-gray-400 mt-0.5">{item.desc}</div>
                        </div>
                        <button
                          onClick={() => setNotifications(prev => ({ ...prev, [item.key]: !prev[item.key as keyof typeof prev] }))}
                          className={`relative w-11 h-6 rounded-full transition-colors ${notifications[item.key as keyof typeof notifications] ? "bg-[#059669]" : "bg-gray-200"}`}
                        >
                          <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${notifications[item.key as keyof typeof notifications] ? "translate-x-5" : "translate-x-0.5"}`} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Report Frequency</h3>
                  <div className="space-y-3">
                    {[
                      { key: "instant", label: "Instant Alerts", desc: "Real-time push notifications for critical events" },
                      { key: "weekly", label: "Weekly Digest", desc: "Summary email every Monday morning" },
                      { key: "monthly", label: "Monthly Report", desc: "Comprehensive ESG performance report" },
                    ].map(item => (
                      <div key={item.key} className="flex items-center justify-between p-4 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9]">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{item.label}</div>
                          <div className="text-xs text-gray-400 mt-0.5">{item.desc}</div>
                        </div>
                        <button
                          onClick={() => setNotifications(prev => ({ ...prev, [item.key]: !prev[item.key as keyof typeof prev] }))}
                          className={`relative w-11 h-6 rounded-full transition-colors ${notifications[item.key as keyof typeof notifications] ? "bg-[#059669]" : "bg-gray-200"}`}
                        >
                          <div className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${notifications[item.key as keyof typeof notifications] ? "translate-x-5" : "translate-x-0.5"}`} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {active === "integrations" && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
            >
              <h2 className="text-gray-900 font-semibold mb-5">Connected Systems</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {integrationList.map((int, i) => (
                  <div key={int.name} className="flex items-center gap-4 p-4 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] hover:border-[#E2E8F0] transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0B1F0E] to-[#1a3520] flex items-center justify-center text-[#34D399] text-xs font-bold shrink-0">
                      {int.logo}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-gray-900">{int.name}</div>
                      <div className="text-xs text-gray-400">{int.type}</div>
                    </div>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      int.status === "Connected" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"
                    }`}>{int.status}</span>
                  </div>
                ))}
              </div>
              <button className="mt-4 flex items-center gap-2 px-4 py-2 border border-dashed border-[#E2E8F0] rounded-xl text-sm text-gray-500 hover:border-[#059669] hover:text-[#059669] transition-colors w-full justify-center">
                + Add Integration
              </button>
            </motion.div>
          )}

          {(active === "security" || active === "portfolio" || active === "api") && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
            >
              <h2 className="text-gray-900 font-semibold mb-4">{settingsSections.find(s => s.id === active)?.label}</h2>
              <p className="text-gray-400 text-sm">{settingsSections.find(s => s.id === active)?.desc}</p>
              <div className="mt-6 p-8 rounded-xl bg-[#F8FAFC] border border-dashed border-[#E2E8F0] flex flex-col items-center justify-center gap-3 text-center">
                <div className="w-12 h-12 rounded-2xl bg-[#D1FAE5] flex items-center justify-center">
                  <Settings2 className="w-6 h-6 text-[#059669]" />
                </div>
                <div className="text-sm font-medium text-gray-700">Settings panel coming soon</div>
                <div className="text-xs text-gray-400">Configure {settingsSections.find(s => s.id === active)?.label.toLowerCase()} options here</div>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
