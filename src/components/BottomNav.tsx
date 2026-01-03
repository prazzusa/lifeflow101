import { useState } from "react";
import { motion } from "framer-motion";
import { Home, Activity, Wallet, Smartphone, Settings } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { FitnessActionSheet } from "./FitnessActionSheet";

const navItems = [
  { path: "/", icon: Home, label: "Today", action: "navigate" },
  { path: "/fitness", icon: Activity, label: "Fitness", action: "sheet" },
  { path: "/finance", icon: Wallet, label: "Finance", action: "navigate" },
  { path: "/screen-time", icon: Smartphone, label: "Focus", action: "navigate" },
  { path: "/settings", icon: Settings, label: "Settings", action: "navigate" },
];

export function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const [fitnessSheetOpen, setFitnessSheetOpen] = useState(false);

  const handleNavClick = (item: typeof navItems[0]) => {
    if (item.action === "sheet") {
      setFitnessSheetOpen(true);
    } else {
      navigate(item.path);
    }
  };

  return (
    <>
      <nav className="fixed bottom-0 left-0 right-0 z-40">
        <div className="max-w-[430px] mx-auto">
          <div className="glass-elevated mx-4 mb-4 rounded-2xl px-2 py-3 flex items-center justify-around">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path || 
                (item.path === "/fitness" && location.pathname.startsWith("/fitness"));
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
                      isActive ? "text-primary" : "text-muted-foreground"
                    }`}
                  >
                    <Icon className="w-6 h-6" />
                  </motion.div>
                  <span
                    className={`text-micro transition-colors duration-200 ${
                      isActive ? "text-primary font-medium" : "text-muted-foreground"
                    }`}
                  >
                    {item.label}
                  </span>
                  {isActive && (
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

      <FitnessActionSheet 
        open={fitnessSheetOpen} 
        onOpenChange={setFitnessSheetOpen} 
      />
    </>
  );
}
