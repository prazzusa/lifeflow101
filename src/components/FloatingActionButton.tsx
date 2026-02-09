import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, Scale, GlassWater } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogWaterSheet } from "./LogWaterSheet";

export function FloatingActionButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [showWaterSheet, setShowWaterSheet] = useState(false);
  const navigate = useNavigate();

  const handleLogWater = () => {
    setIsOpen(false);
    setShowWaterSheet(true);
  };

  const actions = [
    { icon: GlassWater, label: "Log Water", action: handleLogWater, color: "#38bdf8" },
    { icon: Scale, label: "InBody Result", path: "/fitness/log-weight", color: "#22d3ee" },
  ];

  return (
    <>
      {/* Backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-foreground/10 backdrop-blur-sm z-40"
            onClick={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* FAB Menu */}
      <div className="fixed bottom-24 right-6 z-50 flex flex-col items-end gap-3">
        <AnimatePresence>
          {isOpen && actions.map((action, index) => (
            <motion.button
              key={action.label}
              initial={{ opacity: 0, scale: 0.5, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.5, y: 20 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => {
                if (action.action) {
                  action.action();
                } else if (action.path) {
                  navigate(action.path);
                  setIsOpen(false);
                }
              }}
              className="flex items-center gap-3 px-4 py-3 glass-elevated rounded-full"
            >
              <span className="text-caption text-foreground whitespace-nowrap">{action.label}</span>
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ backgroundColor: `${action.color}20` }}
              >
                <action.icon className="w-5 h-5" style={{ color: action.color }} />
              </div>
            </motion.button>
          ))}
        </AnimatePresence>

        {/* Main FAB */}
        <motion.button
          data-tour="floating-button"
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(!isOpen)}
          className="w-14 h-14 rounded-full gradient-primary flex items-center justify-center shadow-lg"
        >
          <motion.div
            animate={{ rotate: isOpen ? 45 : 0 }}
            transition={{ duration: 0.2 }}
          >
            {isOpen ? (
              <X className="w-6 h-6 text-primary-foreground" />
            ) : (
              <Plus className="w-6 h-6 text-primary-foreground" />
            )}
          </motion.div>
        </motion.button>
      </div>

      {/* Water Log Sheet */}
      <LogWaterSheet open={showWaterSheet} onOpenChange={setShowWaterSheet} />
    </>
  );
}