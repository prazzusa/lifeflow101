import { motion } from "framer-motion";
import { 
  Settings, User, Bell, Shield, HelpCircle, 
  LogOut, ChevronRight, Sparkles, Heart, Star, Wine, Wrench
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import { BottomNav } from "@/components/BottomNav";

const menuItems = [
  {
    title: "Guidance",
    items: [
      { icon: Heart, label: "Reflect Your Day", description: "Take a moment to reflect", path: "/reflect" },
    ]
  },
  {
    title: "Account",
    items: [
      { icon: User, label: "Profile", description: "Manage your account", path: "/settings" },
      { icon: Bell, label: "Notifications", description: "Customize alerts", path: "/settings" },
      { icon: Shield, label: "Privacy", description: "Data & security", path: "/settings" },
    ]
  },
  {
    title: "Tools",
    items: [
      { icon: Wine, label: "Alcohol Tracker", description: "Track consumption (informational)", path: "/tools/alcohol-tracker" },
    ]
  },
  {
    title: "App",
    items: [
      { icon: Settings, label: "Settings", description: "App preferences", path: "/settings" },
      { icon: Star, label: "Rate Us", description: "Share your feedback", path: "/settings" },
      { icon: HelpCircle, label: "Help & Support", description: "Get assistance", path: "/settings" },
    ]
  }
];

export default function MorePage() {
  const navigate = useNavigate();

  const handleSignOut = () => {
    localStorage.removeItem("lifeflow_onboarded");
    navigate("/welcome");
  };

  return (
    <MobileLayout>
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="px-6 pt-safe-top pb-4 relative"
      >
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-32 bg-gradient-to-b from-accent/20 to-transparent blur-3xl pointer-events-none" />
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-accent" />
          <h1 className="text-2xl font-bold bg-gradient-to-r from-accent to-primary bg-clip-text text-transparent">
            More
          </h1>
        </div>
      </motion.header>

      <MobileContent className="space-y-6">
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          onClick={() => navigate("/settings")}
          className="bg-gradient-to-br from-card/90 to-muted/50 rounded-3xl p-5 border border-border/30 shadow-lg cursor-pointer hover:border-primary/30 transition-all"
        >
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <User className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-foreground">Your Profile</h3>
              <p className="text-sm text-muted-foreground">View and edit your details</p>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </div>
        </motion.div>

        {/* Reflect CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08 }}
          onClick={() => navigate('/reflect')}
          className="bg-gradient-to-br from-accent/10 to-muted/30 rounded-3xl p-4 border border-border/20 shadow-sm cursor-pointer hover:scale-[1.01] transition-transform"
        >
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent to-primary flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-foreground">Reflect Your Day</p>
              <p className="text-xs text-muted-foreground">Take a moment to write or record a short reflection</p>
            </div>
            <ChevronRight className="w-4 h-4 text-muted-foreground" />
          </div>
        </motion.div>

        {/* Menu Sections */}
        {menuItems.map((section, sectionIndex) => (
          <motion.div
            key={section.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + sectionIndex * 0.05 }}
          >
            <h3 className="text-sm font-semibold text-muted-foreground mb-3 px-1">
              {section.title}
            </h3>
            <div className="bg-muted/30 rounded-2xl border border-border/30 overflow-hidden">
              {section.items.map((item, itemIndex) => {
                const Icon = item.icon;
                return (
                  <motion.button
                    key={item.label}
                    onClick={() => navigate(item.path)}
                    whileTap={{ scale: 0.98 }}
                    className={`w-full flex items-center gap-4 p-4 hover:bg-muted/50 transition-colors ${
                      itemIndex < section.items.length - 1 ? 'border-b border-border/30' : ''
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-semibold text-foreground">{item.label}</p>
                      <p className="text-xs text-muted-foreground">{item.description}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        ))}

        {/* Sign Out */}
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          onClick={handleSignOut}
          whileTap={{ scale: 0.98 }}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-2xl bg-destructive/10 border border-destructive/30 text-destructive font-semibold hover:bg-destructive/20 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </motion.button>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="text-center py-4"
        >
          <p className="text-xs text-muted-foreground flex items-center justify-center gap-1">
            Made with <Heart className="w-3 h-3 text-destructive" /> for your wellbeing
          </p>
          <p className="text-xs text-muted-foreground/50 mt-1">v1.0.0</p>
        </motion.div>

        <div className="h-24" />
      </MobileContent>

      <BottomNav />
    </MobileLayout>
  );
}
