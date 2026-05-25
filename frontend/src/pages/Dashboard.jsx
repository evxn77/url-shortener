import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { Link2, MousePointer, Users, Search, RefreshCw } from "lucide-react";
import { urlApi } from "../lib/api";
import URLTable from "../components/URLTable";
import StatsCard from "../components/StatsCard";
import ShortenForm from "../components/ShortenForm";

export default function Dashboard() {
  const [urls, setUrls] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, total_pages: 1 });
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = useCallback(async (searchVal = search, pageVal = page) => {
    setLoading(true);
    try {
      const [urlData, statsData] = await Promise.all([
        urlApi.list({ page: pageVal, page_size: 10, search: searchVal || undefined }),
        urlApi.stats(),
      ]);
      setUrls(urlData.items);
      setPagination({ total: urlData.total, total_pages: urlData.total_pages });
      setStats(statsData);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(search, page); }, [page]);

  useEffect(() => {
    const t = setTimeout(() => { setPage(1); fetchData(search, 1); }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchData(search, page);
    setRefreshing(false);
  };

  const handleDelete = (id) => {
    setUrls((prev) => prev.filter((u) => u.id !== id));
    setStats((prev) => prev ? { ...prev, total_urls: prev.total_urls - 1 } : prev);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white mb-1">Dashboard</h1>
        <p className="text-slate-500 text-sm">Manage and track all your short links</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <StatsCard label="Total Links" value={stats?.total_urls} icon={Link2} color="neon" delay={0.1} />
        <StatsCard label="Total Clicks" value={stats?.total_clicks} icon={MousePointer} color="jade" delay={0.15} />
        <StatsCard label="Unique Visitors" value={stats?.unique_clicks} icon={Users} color="coral" delay={0.2} />
      </div>

      {/* Create new */}
      <div className="mb-8">
        <ShortenForm />
      </div>

      {/* URL list */}
      <div className="glass rounded-2xl overflow-hidden">
        {/* Toolbar */}
        <div className="flex items-center gap-3 p-4 border-b border-ink-800">
          <div className="relative flex-1 max-w-sm">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search links..."
              className="input-field pl-9 py-2 text-sm"
            />
          </div>
          <span className="text-xs text-slate-600 font-mono ml-auto">
            {pagination.total} links
          </span>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleRefresh}
            className="p-2 rounded-lg border border-ink-600 text-slate-400 hover:text-white transition-colors"
          >
            <RefreshCw size={15} className={refreshing ? "animate-spin" : ""} />
          </motion.button>
        </div>

        <URLTable urls={urls} loading={loading} onDelete={handleDelete} />

        {/* Pagination */}
        {pagination.total_pages > 1 && (
          <div className="flex items-center justify-center gap-2 p-4 border-t border-ink-800">
            {[...Array(pagination.total_pages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`w-8 h-8 rounded-lg text-xs font-mono font-medium transition-all ${
                  page === i + 1
                    ? "bg-neon text-ink-950 font-bold"
                    : "text-slate-500 hover:text-white hover:bg-ink-700"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
