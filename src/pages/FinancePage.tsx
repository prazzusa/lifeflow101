import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, PiggyBank, ShoppingBag, Coffee, Home as HomeIcon } from "lucide-react";
import { MobileLayout, MobileHeader, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";

const spendingCategories = [
  { icon: ShoppingBag, label: "Shopping", amount: 156, color: "bg-warning" },
  { icon: Coffee, label: "Food & Drink", amount: 89, color: "bg-secondary" },
  { icon: HomeIcon, label: "Housing", amount: 1200, color: "bg-primary" },
];

export default function FinancePage() {
  const weeklySpent = 445;
  const weeklyBudget = 500;
  const isOnTrack = weeklySpent <= weeklyBudget;
  const savingsProgress = 68;

  return (
    <MobileLayout>
      <MobileHeader title="Finance" subtitle="Awareness builds confidence" />

      <MobileContent>
        {/* Weekly Summary Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl p-6 mb-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-caption text-muted-foreground">This Week</h3>
            <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${
              isOnTrack ? "bg-success/10" : "bg-warning/10"
            }`}>
              {isOnTrack ? (
                <TrendingDown className="w-4 h-4 text-success" />
              ) : (
                <TrendingUp className="w-4 h-4 text-warning" />
              )}
              <span className={`text-micro font-medium ${
                isOnTrack ? "text-success" : "text-warning"
              }`}>
                {isOnTrack ? "On Track" : "Slightly Over"}
              </span>
            </div>
          </div>

          <div className="mb-4">
            <span className="text-display-lg text-foreground font-bold">${weeklySpent}</span>
            <span className="text-body text-muted-foreground ml-2">/ ${weeklyBudget}</span>
          </div>

          {/* Progress bar */}
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min((weeklySpent / weeklyBudget) * 100, 100)}%` }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className={`h-full rounded-full ${isOnTrack ? "gradient-success" : "gradient-warm"}`}
            />
          </div>
        </motion.div>

        {/* Top Spending */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <h3 className="text-title text-foreground mb-4">Top Spending</h3>
          <div className="space-y-3">
            {spendingCategories.map((cat, index) => {
              const Icon = cat.icon;
              return (
                <motion.div
                  key={cat.label}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="glass-card rounded-2xl p-4 flex items-center gap-4"
                >
                  <div className={`w-12 h-12 rounded-xl ${cat.color}/10 flex items-center justify-center`}>
                    <Icon className={`w-6 h-6 ${cat.color.replace('bg-', 'text-')}`} />
                  </div>
                  <div className="flex-1">
                    <p className="text-body font-medium text-foreground">{cat.label}</p>
                  </div>
                  <span className="text-title text-foreground">${cat.amount}</span>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Savings Goal */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card rounded-2xl p-5"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-finance/10 flex items-center justify-center">
              <PiggyBank className="w-6 h-6 text-finance" />
            </div>
            <div className="flex-1">
              <p className="text-micro text-muted-foreground">Savings Goal</p>
              <p className="text-body font-medium text-foreground">Emergency Fund</p>
            </div>
            <span className="text-title-lg text-foreground font-bold">{savingsProgress}%</span>
          </div>

          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${savingsProgress}%` }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="h-full bg-finance rounded-full"
            />
          </div>
          <p className="text-micro text-muted-foreground mt-2">$3,400 of $5,000 saved</p>
        </motion.div>
      </MobileContent>

      <BottomNav />
    </MobileLayout>
  );
}