import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { ExternalLink, BarChart2, Trash2, Copy, QrCode, Check, Clock } from "lucide-react";
import toast from "react-hot-toast";
import { urlApi } from "../lib/api";
import QRModal from "./QRModal";

function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 p-4 border-b border-ink-800">
      <div className="skeleton h-4 w-48 rounded" />
      <div className="skeleton h-4 w-32 rounded ml-auto" />
      <div className="skeleton h-4 w-16 rounded" />
    </div>
  );
}

export default function URLTable({ urls, loading, onDelete }) {
  const [copiedId, setCopiedId] = useState(null);
  const [qrUrl, setQrUrl] = useState(null);

  const handleCopy = (url) => {
    navigator.clipboard.writeText(url.short_url).then(() => {
      setCopiedId(url.id);
      toast.success("Copied!");
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  const handleDelete = async (url) => {
    if (!confirm("Delete this URL? All analytics will be lost.")) return;
    try {
      await urlApi.delete(url.id);
      onDelete(url.id);
      toast.success("URL deleted");
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) {
    return (
      <div className="glass rounded-2xl overflow-hidden">
        {[...Array(5)].map((_, i) => <SkeletonRow key={i} />)}
      </div>
    );
  }

  if (!urls.length) {
    return (
      <div className="glass rounded-2xl p-16 text-center">
        <div className="text-4xl mb-3">🔗</div>
        <p className="text-slate-400 font-display font-medium">No links yet</p>
        <p className="text-slate-600 text-sm mt-1">Create your first short URL above</p>
      </div>
    );
  }

  return (
    <>
      <div className="glass rounded-2xl overflow-hidden">
        {/* Table header */}
        <div className="grid grid-cols-12 gap-4 px-4 py-3 border-b border-ink-700 text-xs font-display font-medium text-slate-500 uppercase tracking-wider">
          <div className="col-span-5">Link</div>
          <div className="col-span-3 hidden md:block">Short URL</div>
          <div className="col-span-2 text-center">Clicks</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        {/* Rows */}
        <AnimatePresence>
          {urls.map((url, i) => (
            <motion.div
              key={url.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: i * 0.04 }}
              className="grid grid-cols-12 gap-4 px-4 py-4 border-b border-ink-800/60 hover:bg-neon/[0.02] transition-colors duration-150 group"
            >
              {/* Title + original URL */}
              <div className="col-span-5 min-w-0">
                <div className="flex items-center gap-2">
                  {url.title && (
                    <span className="text-sm font-display font-medium text-white truncate max-w-[200px]">
                      {url.title}
                    </span>
                  )}
                  {url.is_expired && (
                    <span className="tag bg-coral/10 text-coral border border-coral/20 flex-shrink-0">
                      <Clock size={10} /> Expired
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 truncate mt-0.5">{url.original_url}</p>
              </div>

              {/* Short URL */}
              <div className="col-span-3 hidden md:flex items-center">
                <a
                  href={url.short_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-neon text-xs font-mono hover:underline flex items-center gap-1"
                >
                  {url.short_url.replace("http://localhost:8000/", "snip/")}
                  <ExternalLink size={10} />
                </a>
              </div>

              {/* Clicks */}
              <div className="col-span-2 flex items-center justify-center">
                <span className="text-sm font-display font-semibold text-white">
                  {url.total_clicks.toLocaleString()}
                </span>
              </div>

              {/* Actions */}
              <div className="col-span-2 flex items-center justify-end gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleCopy(url)}
                  className="p-1.5 rounded-lg hover:bg-neon/10 text-slate-500 hover:text-neon transition-all"
                  title="Copy"
                >
                  {copiedId === url.id ? <Check size={14} className="text-jade" /> : <Copy size={14} />}
                </button>

                <button
                  onClick={() => setQrUrl(url)}
                  className="p-1.5 rounded-lg hover:bg-ink-700 text-slate-500 hover:text-white transition-all"
                  title="QR Code"
                >
                  <QrCode size={14} />
                </button>

                <Link
                  to={`/analytics/${url.id}`}
                  className="p-1.5 rounded-lg hover:bg-ink-700 text-slate-500 hover:text-white transition-all"
                  title="Analytics"
                >
                  <BarChart2 size={14} />
                </Link>

                <button
                  onClick={() => handleDelete(url)}
                  className="p-1.5 rounded-lg hover:bg-coral/10 text-slate-500 hover:text-coral transition-all"
                  title="Delete"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {qrUrl && (
        <QRModal urlId={qrUrl.id} shortUrl={qrUrl.short_url} onClose={() => setQrUrl(null)} />
      )}
    </>
  );
}
