import { ReactNode } from "react";
import { motion } from "framer-motion";

interface MobileLayoutProps {
  children: ReactNode;
  showNav?: boolean;
  className?: string;
}

export function MobileLayout({ children, className = "" }: MobileLayoutProps) {
  return (
    <div className={`min-h-screen max-w-[430px] mx-auto relative ${className}`}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen"
      >
        {children}
      </motion.div>
    </div>
  );
}

export function MobileHeader({ 
  title, 
  subtitle,
  rightAction 
}: { 
  title: string; 
  subtitle?: string;
  rightAction?: ReactNode;
}) {
  return (
    <div className="px-6 pt-safe-top pb-4 flex items-center justify-between">
      <div>
        <h1 className="text-title-lg text-foreground">{title}</h1>
        {subtitle && (
          <p className="text-caption text-muted-foreground mt-0.5">{subtitle}</p>
        )}
      </div>
      {rightAction && <div>{rightAction}</div>}
    </div>
  );
}

export function MobileContent({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`px-4 pb-24 ${className}`}>
      {children}
    </div>
  );
}