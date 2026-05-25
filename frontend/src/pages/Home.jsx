import { motion } from "framer-motion";
import { Zap, BarChart2, Globe, Lock, QrCode, Clock } from "lucide-react";
import ShortenForm from "../components/ShortenForm";

const features = [
  { icon: Zap, title: "Lightning Fast", desc: "Redis-cached redirects in milliseconds", color: "neon" },
  { icon: BarChart2, title: "Deep Analytics", desc: "Clicks, devices, locations & browsers", color: "jade" },
  { icon: Globe, title: "Location Tracking", desc: "Know where your audience is from", color: "coral" },
  { icon: Lock, title: "Custom Aliases", desc: "Branded short links that are memorable", color: "amber" },
  { icon: QrCode, title: "QR Codes", desc: "Instant QR generation for any link", color: "neon" },
  { icon: Clock, title: "Link Expiry", desc: "Set expiration dates for time-limited links", color: "jade" },
];

const colorMap = {
  neon: "text-neon bg-neon/10 border-neon/20",
  jade: "text-jade bg-jade/10 border-jade/20",
  coral: "text-coral bg-coral/10 border-coral/20",
  amber: "text-amber-glow bg-amber-glow/10 border-amber-glow/20",
};

export default function Home() {
  return (
    <main className="min-h-screen">
      {/* Hero section */}
      <section className="relative pt-20 pb-32 px-4 text-center overflow-hidden">
        {/* Glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-neon/5 rounded-full blur-[120px]" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative max-w-4xl mx-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-neon/20 bg-neon/5 text-neon text-xs font-display font-medium mb-8"
          >
            <span className="w-1.5 h-1.5 bg-neon rounded-full animate-pulse" />
            Production-ready URL Shortener
          </motion.div>

          <h1 className="text-5xl sm:text-7xl font-display font-bold leading-tight mb-6">
            Make every link
            <br />
            <span className="text-gradient">count for more</span>
          </h1>

          <p className="text-lg text-slate-400 max-w-xl mx-auto mb-12 leading-relaxed">
            Snip transforms long URLs into powerful short links with real-time analytics,
            custom aliases, and QR codes — all in one place.
          </p>

          <ShortenForm />
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-3">
              Everything you need
            </h2>
            <p className="text-slate-500">Built for developers, marketers, and power users.</p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map(({ icon: Icon, title, desc, color }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -4 }}
                className="glass rounded-2xl p-6 group cursor-default"
              >
                <div className={`inline-flex p-2.5 rounded-xl border mb-4 ${colorMap[color]}`}>
                  <Icon size={20} />
                </div>
                <h3 className="font-display font-semibold text-white mb-1.5">{title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-ink-800 text-center">
        <p className="text-xs text-slate-600 font-mono">
          Built with FastAPI + React · Open source ·{" "}
          <span className="text-neon">Snip</span>
        </p>
      </footer>
    </main>
  );
}
