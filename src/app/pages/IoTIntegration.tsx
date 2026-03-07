import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar
} from "recharts";
import {
  Wifi, WifiOff, AlertTriangle, Activity, Thermometer, Droplets, Wind,
  Zap, Sun, Eye, Shield, ArrowUp, ArrowDown, Minus, RefreshCw, Plus,
  CheckCircle, Settings2, Cpu
} from "lucide-react";
import { iotSensors as mockIotSensors, properties } from "../data/mockData";
import { iotApi } from "../services/api";
import { useApi } from "../hooks/useApi";

// Expanded sensor dataset
const allSensors = [
  ...iotSensors,
  { id: "s09", property: "Emerald Medical Campus", type: "HVAC Optimizer", status: "Online", reading: "68°F / COP 4.8", trend: "stable", lastSeen: "2 min ago" },
  { id: "s10", property: "Greenway Corporate Center", type: "Smart Meter", status: "Online", reading: "124 kW", trend: "down", lastSeen: "1 min ago" },
  { id: "s11", property: "Union Square Towers", type: "Air Quality", status: "Online", reading: "CO₂: 398 ppm", trend: "stable", lastSeen: "3 min ago" },
  { id: "s12", property: "Solar Retail Commons", type: "Water Meter", status: "Online", reading: "1.2 gal/min", trend: "stable", lastSeen: "5 min ago" },
  { id: "s13", property: "Midtown Commerce", type: "Occupancy Sensor", status: "Online", reading: "91% occupied", trend: "up", lastSeen: "1 min ago" },
  { id: "s14", property: "Tech Campus East", type: "Solar Inverter", status: "Online", reading: "92 kW generating", trend: "up", lastSeen: "2 min ago" },
];

// Simulated real-time power consumption
function genLiveData(n = 30) {
  return Array.from({ length: n }, (_, i) => ({
    t: `${String(Math.floor((i * 2) / 60)).padStart(2, "0")}:${String((i * 2) % 60).padStart(2, "0")}`,
    power: 160 + Math.sin(i * 0.25) * 40 + Math.random() * 15,
    hvac: 60 + Math.sin(i * 0.18) * 20 + Math.random() * 8,
  }));
}

const hvacData = [
  { hour: "06:00", setpoint: 70, actual: 71, outdoor: 58 },
  { hour: "08:00", setpoint: 70, actual: 70.5, outdoor: 62 },
  { hour: "10:00", setpoint: 70, actual: 70.2, outdoor: 68 },
  { hour: "12:00", setpoint: 71, actual: 71.8, outdoor: 74 },
  { hour: "14:00", setpoint: 71, actual: 72.1, outdoor: 78 },
  { hour: "16:00", setpoint: 71, actual: 71.4, outdoor: 75 },
  { hour: "18:00", setpoint: 70, actual: 70.8, outdoor: 70 },
  { hour: "20:00", setpoint: 69, actual: 69.5, outdoor: 65 },
];

const airQualityData = [
  { zone: "Lobby", co2: 412, pm25: 8, vocs: 42, score: 95 },
  { zone: "Floor 10", co2: 486, pm25: 11, vocs: 55, score: 88 },
  { zone: "Floor 18", co2: 534, pm25: 14, vocs: 61, score: 83 },
  { zone: "Cafeteria", co2: 628, pm25: 19, vocs: 78, score: 74 },
  { zone: "Server Rm", co2: 390, pm25: 6, vocs: 38, score: 97 },
  { zone: "Parking", co2: 520, pm25: 22, vocs: 110, score: 69 },
];

const sensorTypeIcon: Record<string, any> = {
  "Smart Meter": Zap,
  "HVAC Optimizer": Thermometer,
  "Occupancy Sensor": Eye,
  "Air Quality": Wind,
  "Water Meter": Droplets,
  "Lighting Control": Sun,
  "Solar Inverter": Sun,
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0B1F0E] border border-[#1a3520] rounded-xl p-3 text-xs text-white min-w-[130px]">
      <p className="font-semibold mb-2 text-[#34D399]">{label}</p>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex justify-between gap-4 mb-1">
          <span className="text-gray-300">{p.name}</span>
          <span className="font-medium">{typeof p.value === "number" ? p.value.toFixed(1) : p.value}</span>
        </div>
      ))}
    </div>
  );
};

export default function IoTIntegration() {
  const [liveData, setLiveData] = useState(genLiveData());
  const [selectedType, setSelectedType] = useState("All");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setLiveData(prev => {
        const last = prev[prev.length - 1];
        const mins = parseInt(last.t.split(":")[0]) * 60 + parseInt(last.t.split(":")[1]) + 2;
        const newPoint = {
          t: `${String(Math.floor(mins / 60) % 24).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`,
          power: Math.max(100, (prev[prev.length - 1].power + (Math.random() - 0.5) * 12)),
          hvac: Math.max(30, (prev[prev.length - 1].hvac + (Math.random() - 0.5) * 5)),
        };
        return [...prev.slice(1), newPoint];
      });
      setTick(t => t + 1);
    }, 2000);
    return () => clearInterval(id);
  }, []);

  const types = ["All", ...Array.from(new Set(allSensors.map(s => s.type)))];
  const filtered = selectedType === "All" ? allSensors : allSensors.filter(s => s.type === selectedType);

  const online = allSensors.filter(s => s.status === "Online").length;
  const alerts = allSensors.filter(s => s.status === "Alert").length;
  const offline = allSensors.filter(s => s.status === "Offline").length;

  return (
    <div className="p-6 bg-[#F0F4F1] min-h-full space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">IoT Integration</h1>
          <p className="text-gray-500 text-sm mt-0.5">Smart building sensors · Real-time monitoring · Predictive maintenance</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-200 rounded-lg">
            <Activity className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
            <span className="text-emerald-700 text-xs font-semibold">847 sensors live</span>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-[#059669] text-white text-sm rounded-lg hover:bg-[#047857] font-medium">
            <Plus className="w-4 h-4" />
            Add Device
          </button>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { icon: CheckCircle, label: "Sensors Online", value: `${online}/${allSensors.length}`, sub: "98.2% uptime", color: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200" },
          { icon: AlertTriangle, label: "Active Alerts", value: String(alerts), sub: "Requires attention", color: "text-red-700", bg: "bg-red-50", border: "border-red-200" },
          { icon: WifiOff, label: "Offline Devices", value: String(offline), sub: "Check connectivity", color: "text-gray-600", bg: "bg-gray-50", border: "border-gray-200" },
          { icon: Cpu, label: "Data Points / day", value: "1.2M", sub: "Processed via edge", color: "text-blue-700", bg: "bg-blue-50", border: "border-blue-200" },
        ].map((kpi, i) => (
          <motion.div key={kpi.label}
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
            className={`bg-white rounded-2xl p-5 border-2 ${kpi.border} shadow-sm`}
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${kpi.bg} mb-3`}>
              <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
            </div>
            <div className={`text-2xl font-bold ${kpi.color}`}>{kpi.value}</div>
            <div className="text-xs text-gray-500 mt-0.5">{kpi.label}</div>
            <div className="text-xs text-gray-400 mt-1">{kpi.sub}</div>
          </motion.div>
        ))}
      </div>

      {/* Live power + HVAC charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Live power */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-gray-900 font-semibold">Live Power Consumption</h2>
              <p className="text-gray-400 text-xs mt-0.5">Portfolio total · Real-time kW · Updates every 2s</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-bold text-gray-900">{Math.round(liveData[liveData.length - 1]?.power ?? 0)} kW</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={liveData} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
              <defs>
                <linearGradient id="grad-power" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#059669" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#059669" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="grad-hvac" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="t" tick={{ fontSize: 9, fill: "#94A3B8" }} axisLine={false} tickLine={false} interval={4} />
              <YAxis tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="power" name="Total (kW)" stroke="#059669" fill="url(#grad-power)" strokeWidth={2} dot={false} />
              <Area type="monotone" dataKey="hvac" name="HVAC (kW)" stroke="#0EA5E9" fill="url(#grad-hvac)" strokeWidth={1.5} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* HVAC temperature */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-gray-900 font-semibold">HVAC Temperature Control</h2>
              <p className="text-gray-400 text-xs mt-0.5">One Market Plaza · Today · °F</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-lg font-medium">
              <CheckCircle className="w-3 h-3" />
              Optimized
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={hvacData} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="hour" tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <YAxis domain={[55, 82]} tick={{ fontSize: 10, fill: "#94A3B8" }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="setpoint" name="Setpoint °F" stroke="#F59E0B" strokeWidth={1.5} strokeDasharray="5 4" dot={false} />
              <Line type="monotone" dataKey="actual" name="Actual °F" stroke="#059669" strokeWidth={2} dot={{ r: 3, fill: "#059669" }} />
              <Line type="monotone" dataKey="outdoor" name="Outdoor °F" stroke="#94A3B8" strokeWidth={1.5} strokeDasharray="3 3" dot={false} />
            </LineChart>
          </ResponsiveContainer>
          <div className="flex items-center gap-4 mt-2">
            {[["Setpoint", "#F59E0B"], ["Actual", "#059669"], ["Outdoor", "#94A3B8"]].map(([l, c]) => (
              <div key={l} className="flex items-center gap-1.5 text-xs text-gray-500">
                <div className="w-3 h-0.5 rounded" style={{ backgroundColor: c }} />{l}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Sensor network + Air Quality */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Sensor list */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="xl:col-span-3 bg-white rounded-2xl border border-[#E2E8F0] shadow-sm overflow-hidden"
        >
          <div className="flex items-center justify-between p-5 border-b border-[#F1F5F9]">
            <div>
              <h2 className="text-gray-900 font-semibold">Sensor Network</h2>
              <p className="text-gray-400 text-xs mt-0.5">{allSensors.length} devices registered</p>
            </div>
            <div className="flex gap-1 flex-wrap">
              {["All", "Smart Meter", "HVAC Optimizer", "Air Quality"].map(t => (
                <button key={t} onClick={() => setSelectedType(t)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${selectedType === t ? "bg-[#059669] text-white" : "text-gray-500 hover:bg-[#F8FAFC]"}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="divide-y divide-[#F1F5F9]">
            {filtered.map((sensor, i) => {
              const Icon = sensorTypeIcon[sensor.type] ?? Wifi;
              return (
                <motion.div key={sensor.id}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                  className={`flex items-center gap-4 px-5 py-3.5 hover:bg-[#F8FAFC] transition-colors ${sensor.status === "Alert" ? "bg-red-50/50" : ""}`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    sensor.status === "Online" ? "bg-emerald-50" :
                    sensor.status === "Alert" ? "bg-red-50" : "bg-gray-100"
                  }`}>
                    <Icon className={`w-4 h-4 ${
                      sensor.status === "Online" ? "text-emerald-600" :
                      sensor.status === "Alert" ? "text-red-600" : "text-gray-400"
                    }`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-900">{sensor.type}</span>
                      <span className="text-[10px] text-gray-400">· {sensor.property}</span>
                    </div>
                    <div className="text-xs text-gray-500 mt-0.5">{sensor.reading}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {sensor.trend === "up" ? <ArrowUp className="w-3.5 h-3.5 text-red-500" /> :
                     sensor.trend === "down" ? <ArrowDown className="w-3.5 h-3.5 text-emerald-500" /> :
                     <Minus className="w-3.5 h-3.5 text-gray-400" />}
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                      sensor.status === "Online" ? "bg-emerald-50 text-emerald-700" :
                      sensor.status === "Alert" ? "bg-red-50 text-red-700" :
                      "bg-gray-100 text-gray-500"
                    }`}>
                      {sensor.status}
                    </span>
                    <span className="text-[10px] text-gray-300 hidden sm:block">{sensor.lastSeen}</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Air quality */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="xl:col-span-2 bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-gray-900 font-semibold">Indoor Air Quality</h2>
              <p className="text-gray-400 text-xs mt-0.5">One Market Plaza · Zone scores</p>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
              <Wind className="w-3.5 h-3.5" />
              IAQ Index
            </div>
          </div>
          <div className="space-y-3">
            {airQualityData.map((zone, i) => (
              <div key={zone.zone}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-gray-700">{zone.zone}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400">CO₂ {zone.co2}ppm</span>
                    <span className="text-xs font-bold" style={{
                      color: zone.score >= 90 ? "#059669" : zone.score >= 75 ? "#0EA5E9" : "#F59E0B"
                    }}>{zone.score}</span>
                  </div>
                </div>
                <div className="h-2 bg-[#F1F5F9] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${zone.score}%` }}
                    transition={{ delay: 0.5 + i * 0.07, duration: 0.8 }}
                    className="h-full rounded-full"
                    style={{ backgroundColor: zone.score >= 90 ? "#059669" : zone.score >= 75 ? "#0EA5E9" : "#F59E0B" }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="mt-5 grid grid-cols-3 gap-2">
            {[
              { range: "90–100", label: "Excellent", color: "#059669", bg: "#D1FAE5" },
              { range: "75–89", label: "Good", color: "#0EA5E9", bg: "#DBEAFE" },
              { range: "<75", label: "Improve", color: "#F59E0B", bg: "#FEF3C7" },
            ].map(l => (
              <div key={l.label} className="text-center p-2 rounded-xl" style={{ backgroundColor: l.bg }}>
                <div className="text-[10px] font-bold" style={{ color: l.color }}>{l.range}</div>
                <div className="text-[9px]" style={{ color: l.color }}>{l.label}</div>
              </div>
            ))}
          </div>

          {/* Predictive maintenance alert */}
          <div className="mt-5 p-4 rounded-xl bg-amber-50 border border-amber-200">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              <span className="text-xs font-semibold text-amber-800">Predictive Maintenance</span>
            </div>
            <p className="text-xs text-amber-700">HVAC Filter replacement due in 12 days — Floor 14–18</p>
            <button className="mt-2 text-[11px] text-amber-700 font-semibold hover:text-amber-900">
              Schedule Service →
            </button>
          </div>
        </motion.div>
      </div>

      {/* Integration status */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
        className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm"
      >
        <h2 className="text-gray-900 font-semibold mb-5">Integration Status</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {[
            { name: "Building Mgmt System", status: "Connected", icon: "🏢", color: "emerald" },
            { name: "Utility API", status: "Connected", icon: "⚡", color: "emerald" },
            { name: "Weather Service", status: "Connected", icon: "🌤️", color: "emerald" },
            { name: "EV Charger Network", status: "Syncing", icon: "🔌", color: "blue" },
            { name: "Solar Monitoring", status: "Connected", icon: "☀️", color: "emerald" },
            { name: "Water Management", status: "Alert", icon: "💧", color: "red" },
          ].map((int, i) => (
            <motion.div key={int.name}
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.55 + i * 0.05 }}
              className="flex flex-col items-center gap-2 p-4 rounded-xl bg-[#F8FAFC] border border-[#F1F5F9] text-center"
            >
              <div className="text-2xl">{int.icon}</div>
              <div className="text-xs font-medium text-gray-700 leading-tight">{int.name}</div>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                int.color === "emerald" ? "bg-emerald-50 text-emerald-700" :
                int.color === "blue" ? "bg-blue-50 text-blue-700" :
                "bg-red-50 text-red-700"
              }`}>{int.status}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
