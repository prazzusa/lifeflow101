import { motion } from "framer-motion";
import { 
  User, Bell, Shield, Link2, Moon, HelpCircle, 
  ChevronRight, LogOut, Heart
} from "lucide-react";
import { MobileLayout, MobileHeader, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";

const settingsGroups = [
  {
    title: "Account",
    items: [
      { icon: User, label: "Profile", description: "Name, email, photo" },
      { icon: Bell, label: "Notifications", description: "Reminders & alerts" },
      { icon: Shield, label: "Privacy", description: "Data & permissions" },
    ],
  },
  {
    title: "Integrations",
    items: [
      { icon: Link2, label: "Connected Apps", description: "Health, Calendar, Bank" },
      { icon: Heart, label: "Apple Health", description: "Sync fitness data" },
    ],
  },
  {
    title: "Preferences",
    items: [
      { icon: Moon, label: "Appearance", description: "Theme & display" },
      { icon: HelpCircle, label: "Help & Support", description: "FAQ, contact us" },
    ],
  },
];

export default function SettingsPage() {
  return (
    <MobileLayout>
      <MobileHeader title="Settings" subtitle="Make LifeFlow yours" />

      <MobileContent>
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl p-5 mb-6 flex items-center gap-4"
        >
          <div className="w-16 h-16 rounded-full gradient-primary flex items-center justify-center text-2xl text-primary-foreground font-bold">
            J
          </div>
          <div className="flex-1">
            <h3 className="text-title text-foreground">John Doe</h3>
            <p className="text-caption text-muted-foreground">john@example.com</p>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </motion.div>

        {/* Settings Groups */}
        {settingsGroups.map((group, groupIndex) => (
          <motion.div
            key={group.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + groupIndex * 0.1 }}
            className="mb-6"
          >
            <h3 className="text-caption font-medium text-muted-foreground mb-3 px-1">
              {group.title}
            </h3>
            <div className="glass-card rounded-2xl overflow-hidden divide-y divide-border">
              {group.items.map((item, itemIndex) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    className="w-full p-4 flex items-center gap-4 hover:bg-muted/50 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center">
                      <Icon className="w-5 h-5 text-muted-foreground" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-body font-medium text-foreground">{item.label}</p>
                      <p className="text-micro text-muted-foreground">{item.description}</p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </button>
                );
              })}
            </div>
          </motion.div>
        ))}

        {/* Sign Out */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="w-full p-4 glass-card rounded-2xl flex items-center justify-center gap-2 text-destructive mb-8"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-body font-medium">Sign Out</span>
        </motion.button>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center pb-8"
        >
          <p className="text-micro text-muted-foreground">LifeFlow v1.0.0</p>
          <p className="text-micro text-muted-foreground mt-1">Made with 💚 for your wellbeing</p>
        </motion.div>
      </MobileContent>

      <BottomNav />
    </MobileLayout>
  );
}