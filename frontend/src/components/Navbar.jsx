import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Link2, LayoutDashboard, Moon, Sun, Zap } from "lucide-react";

export default function Navbar({ darkMode, setDarkMode }) {
  const { pathname } = useLocation();

  const navLinks = [
    { to: "/", label: "Home", icon: Link2 },
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  ];

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="sticky top-0 z-50 glass border-b border-neon/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon to-jade flex items-center justify-center shadow-lg group-hover:shadow-neon transition-all duration-300">
              <Zap size={16} className="text-ink-950" fill="currentColor" />
            </div>
            <span className="font-display font-bold text-lg text-gradient">Snip</span>
          </Link>

          {/* Nav links */}
          <div className="flex items-center gap-1">
            {navLinks.map(({ to, label, icon: Icon }) => (
              <Link key={to} to={to}>
                <motion.div
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-display font-medium transition-all duration-200 ${
                    pathname === to
                      ? "bg-neon/10 text-neon border border-neon/20"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <Icon size={15} />
                  <span className="hidden sm:block">{label}</span>
                </motion.div>
              </Link>
            ))}
          </div>

          {/* Dark mode toggle */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-lg border border-ink-600 text-slate-400 hover:text-neon hover:border-neon/30 transition-all duration-200"
          >
            {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          </motion.button>
        </div>
      </div>
    </motion.nav>
  );
}
