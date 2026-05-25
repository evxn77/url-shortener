import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link2, Scissors, Calendar, Tag, ChevronDown, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { urlApi } from "../lib/api";
import ResultCard from "./ResultCard";

export default function ShortenForm() {
  const [url, setUrl] = useState("");
  const [alias, setAlias] = useState("");
  const [title, setTitle] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!url.trim()) return toast.error("Please enter a URL");
    setLoading(true);
    try {
      const data = await urlApi.create({
        original_url: url.trim(),
        custom_alias: alias.trim() || undefined,
        title: title.trim() || undefined,
        expires_at: expiresAt || undefined,
      });
      setResult(data);
      toast.success("Short URL created!");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="glass rounded-3xl p-1 neon-border"
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Main URL input */}
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Link2 size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste your long URL here..."
                className="input-field pl-10 text-base"
                disabled={loading}
              />
            </div>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="btn-primary flex items-center gap-2 min-w-[120px] justify-center"
            >
              {loading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <>
                  <Scissors size={15} />
                  <span>Snip It</span>
                </>
              )}
            </motion.button>
          </div>

          {/* Advanced toggle */}
          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center gap-1.5 text-xs text-slate-500 hover:text-neon transition-colors duration-200"
          >
            <ChevronDown
              size={14}
              className={`transition-transform duration-200 ${showAdvanced ? "rotate-180" : ""}`}
            />
            Advanced options
          </button>

          <AnimatePresence>
            {showAdvanced && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div className="relative">
                    <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      value={alias}
                      onChange={(e) => setAlias(e.target.value)}
                      placeholder="custom-alias"
                      className="input-field pl-8 text-sm"
                    />
                  </div>
                  <div className="relative">
                    <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Link title"
                      className="input-field pl-8 text-sm"
                    />
                  </div>
                  <div className="relative">
                    <Calendar size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    <input
                      type="datetime-local"
                      value={expiresAt}
                      onChange={(e) => setExpiresAt(e.target.value)}
                      className="input-field pl-8 text-sm"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </form>
      </motion.div>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.35 }}
            className="mt-4"
          >
            <ResultCard url={result} onClose={() => setResult(null)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
