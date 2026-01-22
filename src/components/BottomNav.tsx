import { motion } from "framer-motion";
import { Home, BarChart3, Compass, BookOpen, MoreHorizontal } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

const navItems = [
  { path: "/", icon: Home, label: "Today", action: "navigate" },
  { path: "/insights", icon: BarChart3, label: "Insights", action: "navigate" },
  { path: "/discover", icon: Compass, label: "Glow", action: "navigate" },
  { path: "/journal", icon: BookOpen, label: "Journal", action: "navigate" },
  { path: "/more", icon: MoreHorizontal, label: "More", action: "navigate" },
];

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const handleNavClick = (item: typeof navItems[0]) => {
    navigate(item.path);
  };

  const isActive = (item: typeof navItems[0]) => {
    if (item.path === "/more") {
      return location.pathname === "/more" || location.pathname === "/settings" || location.pathname.startsWith("/more/");
    }
    if (item.path === "/journal") {
      return location.pathname === "/journal" || location.pathname.startsWith("/journal/");
    }
    return location.pathname === item.path;
  };

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 z-40" data-tour="bottom-nav">
        <div className="max-w-[430px] mx-auto">
          <div className="glass-elevated mx-4 mb-4 rounded-2xl px-2 py-3 flex items-center justify-around">
            {navItems.map((item) => {
              const active = isActive(item);
              const Icon = item.icon;

              return (
                <button
                  key={item.path}
                  onClick={() => handleNavClick(item)}
                  className="relative flex flex-col items-center gap-1 px-3 py-1 min-w-[44px] min-h-[44px]"
                >
                  <motion.div
                    whileTap={{ scale: 0.9 }}
                    className={`transition-colors duration-200 ${
                      active ? "text-primary" : "text-muted-foreground"
                    }`}
                  >
                    <Icon className="w-6 h-6" />
                  </motion.div>
                  <span
                    className={`text-micro transition-colors duration-200 ${
                      active ? "text-primary font-medium" : "text-muted-foreground"
                    }`}
                  >
                    {item.label}
                  </span>
                  {active && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute -top-1 w-1 h-1 rounded-full bg-primary"
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </>
  );
}
