import { useState } from "react";
import { motion } from "framer-motion";
import { Copy, Check, QrCode, ExternalLink, X } from "lucide-react";
import toast from "react-hot-toast";
import QRModal from "./QRModal";

export default function ResultCard({ url, onClose }) {
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(url.short_url).then(() => {
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <>
      <div className="glass neon-border rounded-2xl p-5 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-500 hover:text-slate-300 transition-colors"
        >
          <X size={16} />
        </button>

        <div className="flex items-start justify-between gap-4 pr-6">
          <div className="flex-1 min-w-0">
            <p className="text-xs text-slate-500 mb-1 font-mono">Your short URL</p>
            <div className="flex items-center gap-2">
              <a
                href={url.short_url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-neon font-display font-semibold text-lg hover:underline truncate"
              >
                {url.short_url}
              </a>
              <ExternalLink size={14} className="text-slate-500 flex-shrink-0" />
            </div>
            <p className="text-xs text-slate-600 mt-1 truncate">{url.original_url}</p>
          </div>

          <div className="flex gap-2 flex-shrink-0">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleCopy}
              className={`flex items-center gap-1.5 text-xs font-display font-medium px-3 py-2 rounded-lg border transition-all duration-200 ${
                copied
                  ? "bg-jade/10 border-jade/30 text-jade"
                  : "bg-neon/5 border-neon/20 text-neon hover:bg-neon/10"
              }`}
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? "Copied!" : "Copy"}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowQR(true)}
              className="flex items-center gap-1.5 text-xs font-display font-medium px-3 py-2 rounded-lg border border-ink-600 text-slate-400 hover:text-white hover:border-slate-500 transition-all duration-200"
            >
              <QrCode size={14} />
              QR
            </motion.button>
          </div>
        </div>

        <div className="flex gap-3 mt-4 pt-4 border-t border-ink-700">
          <span className="tag bg-jade/10 text-jade border border-jade/20">
            ✓ Active
          </span>
          {url.custom_alias && (
            <span className="tag bg-neon/10 text-neon border border-neon/20">
              @ {url.custom_alias}
            </span>
          )}
          {url.expires_at && (
            <span className="tag bg-amber-glow/10 text-amber-glow border border-amber-glow/20">
              ⏳ Expires {new Date(url.expires_at).toLocaleDateString()}
            </span>
          )}
        </div>
      </div>

      {showQR && <QRModal urlId={url.id} shortUrl={url.short_url} onClose={() => setShowQR(false)} />}
    </>
  );
}
