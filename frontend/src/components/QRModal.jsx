import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Download, Loader2 } from "lucide-react";
import { urlApi } from "../lib/api";

export default function QRModal({ urlId, shortUrl, onClose }) {
  const [qrData, setQrData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    urlApi.getQR(urlId).then((data) => {
      setQrData(data);
      setLoading(false);
    });
  }, [urlId]);

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = `data:image/png;base64,${qrData.qr_code_base64}`;
    link.download = `qr-${qrData.short_code}.png`;
    link.click();
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="glass neon-border rounded-3xl p-8 max-w-xs w-full mx-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-display font-semibold text-white">QR Code</h3>
            <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
              <X size={18} />
            </button>
          </div>

          <div className="flex flex-col items-center gap-4">
            {loading ? (
              <div className="w-48 h-48 flex items-center justify-center">
                <Loader2 className="animate-spin text-neon" size={32} />
              </div>
            ) : (
              <div className="p-3 bg-white rounded-2xl">
                <img
                  src={`data:image/png;base64,${qrData.qr_code_base64}`}
                  alt="QR Code"
                  className="w-44 h-44"
                />
              </div>
            )}

            <p className="text-xs text-slate-500 text-center font-mono break-all">{shortUrl}</p>

            {qrData && (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleDownload}
                className="btn-primary flex items-center gap-2 w-full justify-center"
              >
                <Download size={15} />
                Download PNG
              </motion.button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
