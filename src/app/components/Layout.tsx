import React, { useState } from "react";
import { NavLink, useLocation, Outlet } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard, Building2, Leaf, Zap, Award, Users, Shield, HardHat, BarChart3, FileText,
  ChevronDown, ChevronLeft, ChevronRight, Bell, Search, Settings, User, Menu, X,
  Wifi, TrendingDown, Globe, Cpu
} from "lucide-react";

const navSections = [
  {
    label: "Overview",
    items: [
      { path: "/", icon: LayoutDashboard, label: "Portfolio Dashboard" },
    ],
  },
  {
    label: "Portfolio",
    items: [
      { path: "/properties", icon: Building2, label: "Properties" },
      { path: "/benchmarking", icon: BarChart3, label: "Benchmarking" },
    ],
  },
  {
    label: "Environmental",
    items: [
      { path: "/carbon", icon: Leaf, label: "Carbon Accounting" },
      { path: "/energy", icon: Zap, label: "Energy Optimization" },
      { path: "/certifications", icon: Award, label: "Certifications" },
    ],
  },
  {
    label: "Stakeholders",
    items: [
      { path: "/tenants", icon: Users, label: "Tenant Engagement" },
      { path: "/compliance", icon: Shield, label: "Regulatory Compliance" },
    ],
  },
  {
    label: "Operations",
    items: [
      { path: "/projects", icon: HardHat, label: "Project Tracking" },
      { path: "/iot", icon: Wifi, label: "IoT Integration" },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { path: "/reports", icon: FileText, label: "Reports" },
    ],
  },
];

export function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<string[]>(navSections.map(s => s.label));
  const location = useLocation();

  const toggleSection = (label: string) => {
    setExpandedSections(prev =>
      prev.includes(label) ? prev.filter(l => l !== label) : [...prev, label]
    );
  };

  const currentPage = navSections
    .flatMap(s => s.items)
    .find(i => i.path === location.pathname)?.label ?? "Dashboard";

  return (
    <div className="flex h-screen bg-[#F0F4F1] overflow-hidden">
      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-30 lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        animate={{ width: collapsed ? 72 : 264 }}
        transition={{ duration: 0.25, ease: "easeInOut" }}
        className={`
          fixed lg:relative z-40 h-full flex flex-col
          bg-gradient-to-b from-[#0B1F0E] to-[#0D2418]
          border-r border-[#1a3520] shadow-2xl
          ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          transition-transform lg:transition-none
        `}
      >
        {/* Logo */}
        <div className="flex items-center h-16 px-4 border-b border-[#1a3520] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#059669] to-[#047857] flex items-center justify-center shrink-0 shadow-lg">
              <Globe className="w-5 h-5 text-white" />
            </div>
            {!collapsed && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-w-0">
                <div className="text-white font-semibold text-sm leading-tight truncate">CRE ESG</div>
                <div className="text-[#6EE7B7] text-xs leading-tight">Platform v3.0</div>
              </motion.div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 scrollbar-thin scrollbar-thumb-[#1a3520]">
          {navSections.map(section => (
            <div key={section.label} className="mb-1">
              {!collapsed && (
                <button
                  onClick={() => toggleSection(section.label)}
                  className="flex items-center justify-between w-full px-4 py-1.5 text-[#4ADE80]/60 hover:text-[#4ADE80] transition-colors"
                >
                  <span className="text-[10px] font-semibold uppercase tracking-widest">{section.label}</span>
                  <ChevronDown className={`w-3 h-3 transition-transform ${expandedSections.includes(section.label) ? "rotate-0" : "-rotate-90"}`} />
                </button>
              )}
              <AnimatePresence>
                {(collapsed || expandedSections.includes(section.label)) && (
                  <motion.div
                    initial={collapsed ? {} : { opacity: 0, height: 0 }}
                    animate={collapsed ? {} : { opacity: 1, height: "auto" }}
                    exit={collapsed ? {} : { opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden"
                  >
                    {section.items.map(item => (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.path === "/"}
                        className={({ isActive }) =>
                          `flex items-center gap-3 mx-2 px-3 py-2.5 rounded-lg transition-all duration-150 group relative ${collapsed ? "justify-center" : ""}
                          ${isActive
                            ? "bg-[#059669]/20 text-[#34D399] border border-[#059669]/30"
                            : "text-[#94A3B8] hover:text-white hover:bg-white/5"
                          }`
                        }
                        onClick={() => setMobileOpen(false)}
                        title={collapsed ? item.label : undefined}
                      >
                        {({ isActive }) => (
                          <>
                            {isActive && !collapsed && (
                              <motion.div
                                layoutId="nav-indicator"
                                className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 bg-[#059669] rounded-full"
                              />
                            )}
                            <item.icon className={`w-4 h-4 shrink-0 ${isActive ? "text-[#34D399]" : ""}`} />
                            {!collapsed && (
                              <span className="text-sm font-medium truncate">{item.label}</span>
                            )}
                          </>
                        )}
                      </NavLink>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </nav>

        {/* Bottom section */}
        <div className="border-t border-[#1a3520] p-3 space-y-1 shrink-0">
          <NavLink
            to="/settings"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[#94A3B8] hover:text-white hover:bg-white/5 transition-all"
          >
            <Settings className="w-4 h-4 shrink-0" />
            {!collapsed && <span className="text-sm">Settings</span>}
          </NavLink>
          <div className={`flex items-center gap-3 px-3 py-2.5 rounded-lg bg-[#1a3520]/60 ${collapsed ? "justify-center" : ""}`}>
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#059669] to-[#047857] flex items-center justify-center shrink-0">
              <User className="w-3.5 h-3.5 text-white" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="text-white text-xs font-medium truncate">Sarah Chen</div>
                <div className="text-[#6EE7B7]/60 text-[10px] truncate">Portfolio Manager</div>
              </div>
            )}
          </div>
        </div>

        {/* Collapse toggle (desktop) */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 bg-[#059669] rounded-full items-center justify-center shadow-lg hover:bg-[#047857] transition-colors z-10"
        >
          {collapsed ? <ChevronRight className="w-3 h-3 text-white" /> : <ChevronLeft className="w-3 h-3 text-white" />}
        </button>
      </motion.aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-[#E2E8F0] flex items-center px-6 gap-4 shrink-0 shadow-sm z-20">
          <button
            className="lg:hidden p-1.5 text-gray-600 hover:text-gray-900 rounded-lg hover:bg-gray-100"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="text-gray-900 font-semibold text-base truncate">{currentPage}</h1>
            <p className="text-gray-400 text-xs">Commercial Real Estate ESG Platform</p>
          </div>
          {/* Search */}
          <div className="hidden md:flex items-center gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg px-3 py-2 w-64">
            <Search className="w-3.5 h-3.5 text-gray-400 shrink-0" />
            <input placeholder="Search properties, metrics..." className="bg-transparent text-sm text-gray-600 placeholder-gray-400 outline-none w-full" />
          </div>
          {/* Portfolio indicator */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#D1FAE5] rounded-lg">
            <TrendingDown className="w-3.5 h-3.5 text-[#059669]" />
            <span className="text-[#059669] text-xs font-semibold">−13% vs baseline</span>
          </div>
          {/* Notifications */}
          <button className="relative p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
            <Bell className="w-4.5 h-4.5" />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
          </button>
          {/* Net-zero badge */}
          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-[#0B1F0E] rounded-lg">
            <Cpu className="w-3.5 h-3.5 text-[#34D399]" />
            <span className="text-[#34D399] text-xs font-medium">Net-Zero 2035</span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
