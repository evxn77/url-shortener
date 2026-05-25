import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, BarChart, Bar, Legend,
} from "recharts";
import { ArrowLeft, MousePointer, Users, Globe, Monitor, Loader2, ExternalLink } from "lucide-react";
import { urlApi } from "../lib/api";
import StatsCard from "../components/StatsCard";

const COLORS = ["#00e5ff", "#00ffa3", "#ff6b6b", "#ffb347", "#a78bfa", "#fb7185"];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="glass border border-neon/20 rounded-xl px-3 py-2 text-xs">
      <p className="text-slate-400 mb-1">{label}</p>
      <p className="text-neon font-mono font-medium">{payload[0]?.value} clicks</p>
    </div>
  );
};

function PieCard({ title, data }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className="glass rounded-2xl p-5">
      <h3 className="font-display font-semibold text-white text-sm mb-4">{title}</h3>
      <div className="flex items-center gap-4">
        <ResponsiveContainer width="50%" height={140}>
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={40} outerRadius={65}
              dataKey="value" strokeWidth={0}>
              {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="flex-1 space-y-2">
          {data.slice(0, 5).map((d, i) => (
            <div key={d.name} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                <span className="text-slate-400 truncate max-w-[80px]">{d.name}</span>
              </div>
              <span className="text-white font-mono">
                {total ? Math.round((d.value / total) * 100) : 0}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BarCard({ title, data }) {
  return (
    <div className="glass rounded-2xl p-5">
      <h3 className="font-display font-semibold text-white text-sm mb-4">{title}</h3>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={data} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,229,255,0.05)" />
          <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#64748b" }} />
          <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="value" fill="#00e5ff" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function Analytics() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    urlApi.getAnalytics(id)
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="animate-spin text-neon" size={36} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <p className="text-coral text-lg font-display font-semibold mb-2">Error loading analytics</p>
        <p className="text-slate-500 text-sm">{error}</p>
        <Link to="/dashboard" className="btn-ghost mt-4 inline-flex items-center gap-2">
          <ArrowLeft size={14} /> Back to Dashboard
        </Link>
      </div>
    );
  }

  const { url, analytics } = data;

  const toChartData = (obj) =>
    Object.entries(obj)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value]) => ({ name: name || "Unknown", value }));

  const browserData = toChartData(analytics.browsers);
  const osData = toChartData(analytics.os_stats);
  const deviceData = toChartData(analytics.devices);
  const countryData = toChartData(analytics.countries);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back */}
      <Link to="/dashboard" className="inline-flex items-center gap-2 text-slate-500 hover:text-white text-sm transition-colors mb-6">
        <ArrowLeft size={14} /> Dashboard
      </Link>

      {/* URL info */}
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-5 mb-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            {url.title && <p className="font-display font-semibold text-white mb-1">{url.title}</p>}
            <a href={url.short_url} target="_blank" rel="noopener noreferrer"
              className="text-neon font-mono text-sm hover:underline flex items-center gap-1">
              {url.short_url} <ExternalLink size={12} />
            </a>
            <p className="text-xs text-slate-500 truncate mt-1 max-w-lg">{url.original_url}</p>
          </div>
          <div className="text-right flex-shrink-0">
            <p className="text-xs text-slate-500">Created</p>
            <p className="text-sm font-mono text-white">{new Date(url.created_at).toLocaleDateString()}</p>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <StatsCard label="Total Clicks" value={analytics.total_clicks} icon={MousePointer} color="neon" delay={0.05} />
        <StatsCard label="Unique Visitors" value={analytics.unique_clicks} icon={Users} color="jade" delay={0.1} />
        <StatsCard label="Countries" value={Object.keys(analytics.countries).length} icon={Globe} color="coral" delay={0.15} />
        <StatsCard label="Devices" value={Object.keys(analytics.devices).length} icon={Monitor} color="amber" delay={0.2} />
      </div>

      {/* Clicks over time */}
      {analytics.clicks_over_time.length > 0 && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="glass rounded-2xl p-5 mb-6">
          <h3 className="font-display font-semibold text-white text-sm mb-4">Clicks Over Time</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={analytics.clicks_over_time} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="clickGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00e5ff" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#00e5ff" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,229,255,0.05)" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748b" }} />
              <YAxis tick={{ fontSize: 11, fill: "#64748b" }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="clicks" stroke="#00e5ff" strokeWidth={2}
                fill="url(#clickGrad)" dot={false} activeDot={{ r: 4, fill: "#00e5ff" }} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>
      )}

      {/* Breakdown charts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        {browserData.length > 0 && <PieCard title="Browsers" data={browserData} />}
        {osData.length > 0 && <PieCard title="Operating Systems" data={osData} />}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {deviceData.length > 0 && <BarCard title="Device Types" data={deviceData} />}
        {countryData.length > 0 && <BarCard title="Top Countries" data={countryData.slice(0, 8)} />}
      </div>

      {analytics.total_clicks === 0 && (
        <div className="glass rounded-2xl p-16 text-center mt-4">
          <div className="text-4xl mb-3">📊</div>
          <p className="text-slate-400 font-display font-medium">No clicks yet</p>
          <p className="text-slate-600 text-sm mt-1">Share your short link to start tracking</p>
        </div>
      )}
    </main>
  );
}
