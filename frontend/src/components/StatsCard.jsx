import { motion } from "framer-motion";

export default function StatsCard({ label, value, icon: Icon, color = "neon", delay = 0 }) {
  const colorMap = {
    neon: { bg: "bg-neon/10", text: "text-neon", border: "border-neon/20" },
    jade: { bg: "bg-jade/10", text: "text-jade", border: "border-jade/20" },
    coral: { bg: "bg-coral/10", text: "text-coral", border: "border-coral/20" },
    amber: { bg: "bg-amber-glow/10", text: "text-amber-glow", border: "border-amber-glow/20" },
  };
  const c = colorMap[color] || colorMap.neon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="stat-card"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-slate-500 font-display font-medium uppercase tracking-wider mb-2">
            {label}
          </p>
          <p className="text-3xl font-display font-bold text-white">
            {typeof value === "number" ? value.toLocaleString() : value ?? "—"}
          </p>
        </div>
        {Icon && (
          <div className={`p-2.5 rounded-xl border ${c.bg} ${c.border}`}>
            <Icon size={18} className={c.text} />
          </div>
        )}
      </div>
    </motion.div>
  );
}
