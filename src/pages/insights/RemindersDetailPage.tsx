import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import {
  ArrowLeft,
  Plus,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Clock,
  Calendar as CalendarIcon,
  List,
  Check,
  ChevronDown,
  Bell,
} from "lucide-react";
import { AddReminderSheet } from "@/components/AddReminderSheet";
import { supabase } from "@/integrations/supabase/client";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
  startOfWeek,
  endOfWeek,
  parseISO,
  subDays,
  addDays,
} from "date-fns";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Capacitor } from "@capacitor/core";
import { Sheet, SheetContent, SheetOverlay } from "@/components/ui/sheet";

// Design System Colors (Dark Glass, No Purple)
const COLORS = {
  background: {
    base: "#0E1117",
    gradient: "linear-gradient(180deg, #141822 0%, #0E1117 100%)",
  },
  surface: {
    glass: "rgba(255,255,255,0.05)",
    elevated: "rgba(255,255,255,0.07)",
    border: "rgba(255,255,255,0.08)",
    borderSubtle: "rgba(255,255,255,0.05)",
  },
  text: {
    primary: "#E5E7EB",
    secondary: "#9CA3AF",
    muted: "#6B7280",
  },
  accent: {
    teal: "#22D3EE",
    tealGlow: "rgba(34,211,238,0.18)",
    tealBorder: "rgba(34,211,238,0.22)",
    mint: "#34D399",
    amber: "#FBBF24",
    coral: "#FB7185",
  },
  category: {
    health: "#34D399",
    work: "#60A5FA",
    finance: "#FBBF24",
    personal: "#FB7185",
    task: "#22D3EE",
  },
};

interface Reminder {
  id: string;
  title: string;
  reminder_time: string;
  completed: boolean;
  completed_at: string | null;
  urgent: boolean;
  icon: string;
  category?: string;
}

const getCategoryColor = (category?: string): string => {
  if (!category) return COLORS.accent.teal;
  return COLORS.category[category as keyof typeof COLORS.category] || COLORS.accent.teal;
};

const triggerHaptic = async (style: ImpactStyle = ImpactStyle.Light) => {
  if (Capacitor.isNativePlatform()) {
    try {
      await Haptics.impact({ style });
    } catch (e) {}
  }
};

export default function RemindersDetailPage() {
  const navigate = useNavigate();
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");
  const [rangeFilter, setRangeFilter] = useState<"7D" | "30D" | "custom">("30D");
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddReminderOpen, setIsAddReminderOpen] = useState(false);
  const [editingReminderId, setEditingReminderId] = useState<string | undefined>();
  const [customRangeOpen, setCustomRangeOpen] = useState(false);
  const [customStartDate, setCustomStartDate] = useState<Date>(subDays(new Date(), 30));
  const [customEndDate, setCustomEndDate] = useState<Date>(addDays(new Date(), 30));
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({
    completed: true,
  });

  // Calculate date range based on filter
  const dateRange = useMemo(() => {
    const now = new Date();
    switch (rangeFilter) {
      case "7D":
        return { start: subDays(now, 3), end: addDays(now, 7) };
      case "30D":
        return { start: subDays(now, 7), end: addDays(now, 30) };
      case "custom":
        return { start: customStartDate, end: customEndDate };
      default:
        return { start: subDays(now, 7), end: addDays(now, 30) };
    }
  }, [rangeFilter, customStartDate, customEndDate]);

  // Fetch reminders
  useEffect(() => {
    const fetchReminders = async () => {
      setIsLoading(true);
      try {
        const { data: session } = await supabase.auth.getSession();
        if (!session.session) return;

        const { data } = await supabase
          .from("reminders")
          .select("*")
          .eq("user_id", session.session.user.id)
          .gte("reminder_time", format(dateRange.start, "yyyy-MM-dd"))
          .lte("reminder_time", format(dateRange.end, "yyyy-MM-dd"))
          .order("reminder_time", { ascending: true });

        if (data) {
          setReminders(
            data.map((r) => ({
              ...r,
              category: r.icon || "task",
            }))
          );
        }
      } catch (error) {
        console.error("Error fetching reminders:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReminders();
  }, [dateRange]);

  // Calendar helpers
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });
  const weekDays = ["S", "M", "T", "W", "T", "F", "S"];

  const remindersByDate = useMemo(() => {
    const map = new Map<string, Reminder[]>();
    reminders.forEach((reminder) => {
      const dateKey = format(parseISO(reminder.reminder_time), "yyyy-MM-dd");
      if (!map.has(dateKey)) {
        map.set(dateKey, []);
      }
      map.get(dateKey)!.push(reminder);
    });
    return map;
  }, [reminders]);

  const selectedDateReminders = useMemo(() => {
    const dateKey = format(selectedDate, "yyyy-MM-dd");
    const dayReminders = remindersByDate.get(dateKey) || [];
    return dayReminders.sort((a, b) => {
      const timeA = parseISO(a.reminder_time);
      const timeB = parseISO(b.reminder_time);
      return timeA.getTime() - timeB.getTime();
    });
  }, [selectedDate, remindersByDate]);

  // Group reminders for list view
  const groupedReminders = useMemo(() => {
    const today = new Date();
    const todayKey = format(today, "yyyy-MM-dd");
    const next7Days = addDays(today, 7);
    const next7DaysKey = format(next7Days, "yyyy-MM-dd");

    const groups = {
      today: [] as Reminder[],
      next7Days: [] as Reminder[],
      later: [] as Reminder[],
      completed: [] as Reminder[],
    };

    reminders.forEach((reminder) => {
      const reminderDate = format(parseISO(reminder.reminder_time), "yyyy-MM-dd");
      if (reminder.completed) {
        groups.completed.push(reminder);
      } else if (reminderDate === todayKey) {
        groups.today.push(reminder);
      } else if (reminderDate > todayKey && reminderDate <= next7DaysKey) {
        groups.next7Days.push(reminder);
      } else if (reminderDate > next7DaysKey) {
        groups.later.push(reminder);
      }
    });

    Object.keys(groups).forEach((key) => {
      groups[key as keyof typeof groups].sort((a, b) => {
        const timeA = parseISO(a.reminder_time);
        const timeB = parseISO(b.reminder_time);
        return timeA.getTime() - timeB.getTime();
      });
    });

    return groups;
  }, [reminders]);

  const handleToggleComplete = async (reminderId: string) => {
    await triggerHaptic(ImpactStyle.Medium);
    const reminder = reminders.find((r) => r.id === reminderId);
    if (!reminder) return;

    const newCompleted = !reminder.completed;

    setReminders((prev) =>
      prev.map((r) =>
        r.id === reminderId
          ? { ...r, completed: newCompleted, completed_at: newCompleted ? new Date().toISOString() : null }
          : r
      )
    );

    try {
      const { data: session } = await supabase.auth.getSession();
      if (session.session) {
        await supabase
          .from("reminders")
          .update({
            completed: newCompleted,
            completed_at: newCompleted ? new Date().toISOString() : null,
          })
          .eq("id", reminderId)
          .eq("user_id", session.session.user.id);
      }
    } catch (error) {
      setReminders((prev) =>
        prev.map((r) => (r.id === reminderId ? { ...r, completed: reminder.completed } : r))
      );
    }
  };

  const handleDateClick = async (date: Date) => {
    await triggerHaptic(ImpactStyle.Light);
    setSelectedDate(date);
  };

  const handlePrevMonth = async () => {
    await triggerHaptic(ImpactStyle.Light);
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const handleNextMonth = async () => {
    await triggerHaptic(ImpactStyle.Light);
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  const handleTodayClick = async () => {
    await triggerHaptic(ImpactStyle.Light);
    setCurrentMonth(new Date());
    setSelectedDate(new Date());
  };

  const toggleGroup = (group: string) => {
    triggerHaptic(ImpactStyle.Light);
    setCollapsedGroups(prev => ({ ...prev, [group]: !prev[group] }));
  };

  const refreshReminders = () => {
    const fetchReminders = async () => {
      try {
        const { data: session } = await supabase.auth.getSession();
        if (!session.session) return;

        const { data } = await supabase
          .from("reminders")
          .select("*")
          .eq("user_id", session.session.user.id)
          .gte("reminder_time", format(dateRange.start, "yyyy-MM-dd"))
          .lte("reminder_time", format(dateRange.end, "yyyy-MM-dd"))
          .order("reminder_time", { ascending: true });

        if (data) {
          setReminders(
            data.map((r) => ({
              ...r,
              category: r.icon || "task",
            }))
          );
        }
      } catch (error) {
        console.error("Error fetching reminders:", error);
      }
    };
    fetchReminders();
  };

  // Get category dots for a day
  const getDayDots = (date: Date) => {
    const dateKey = format(date, "yyyy-MM-dd");
    const dayReminders = remindersByDate.get(dateKey) || [];
    const categories = [...new Set(dayReminders.map(r => r.category || "task"))];
    return categories.slice(0, 4);
  };

  // Render Calendar Grid
  const renderCalendarView = () => (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.15 }}
      className="space-y-4"
    >
      {/* Month Header */}
      <div className="flex items-center justify-between px-2">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handlePrevMonth}
          className="p-2 rounded-full"
          style={{ background: COLORS.surface.glass }}
        >
          <ChevronLeft className="w-5 h-5" style={{ color: COLORS.text.secondary }} />
        </motion.button>
        
        <h3 className="text-lg font-semibold" style={{ color: COLORS.text.primary }}>
          {format(currentMonth, "MMMM yyyy")}
        </h3>
        
        <div className="flex items-center gap-2">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleTodayClick}
            className="px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-1"
            style={{ 
              background: COLORS.surface.glass,
              color: COLORS.text.secondary,
            }}
          >
            Today
            <ChevronRight className="w-4 h-4" />
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleNextMonth}
            className="p-2 rounded-full"
            style={{ background: COLORS.surface.glass }}
          >
            <ChevronRight className="w-5 h-5" style={{ color: COLORS.text.secondary }} />
          </motion.button>
        </div>
      </div>

      {/* Calendar Grid */}
      <motion.div
        className="rounded-2xl p-4"
        style={{
          background: COLORS.surface.glass,
          border: `1px solid ${COLORS.surface.border}`,
          boxShadow: "0 10px 28px rgba(0,0,0,0.35)",
        }}
      >
        {/* Week Days Header */}
        <div className="grid grid-cols-7 mb-2">
          {weekDays.map((day, i) => (
            <div key={i} className="text-center py-2">
              <span className="text-sm font-medium" style={{ color: COLORS.text.muted }}>
                {day}
              </span>
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((day, i) => {
            const isCurrentMonth = isSameMonth(day, currentMonth);
            const isSelected = isSameDay(day, selectedDate);
            const isTodayDate = isToday(day);
            const dots = getDayDots(day);
            
            return (
              <motion.button
                key={i}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleDateClick(day)}
                className="relative aspect-square flex flex-col items-center justify-center rounded-xl transition-all duration-120"
                style={{
                  opacity: isCurrentMonth ? 1 : 0.3,
                }}
              >
                {/* Selection Ring */}
                {isSelected && (
                  <motion.div
                    layoutId="selected-day"
                    className="absolute inset-1 rounded-xl"
                    style={{
                      border: `2px solid ${COLORS.accent.teal}`,
                      boxShadow: `0 0 12px ${COLORS.accent.tealGlow}`,
                    }}
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
                
                {/* Today Indicator */}
                {isTodayDate && !isSelected && (
                  <div
                    className="absolute inset-1 rounded-xl"
                    style={{
                      background: COLORS.surface.elevated,
                    }}
                  />
                )}

                <span
                  className="relative z-10 text-sm font-medium"
                  style={{
                    color: isSelected ? COLORS.accent.teal : isTodayDate ? COLORS.text.primary : COLORS.text.secondary,
                  }}
                >
                  {format(day, "d")}
                </span>

                {/* Category Dots */}
                {dots.length > 0 && (
                  <div className="absolute bottom-1 flex gap-0.5">
                    {dots.map((cat, idx) => (
                      <div
                        key={idx}
                        className="w-1.5 h-1.5 rounded-full"
                        style={{ background: getCategoryColor(cat) }}
                      />
                    ))}
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>
      </motion.div>

      {/* Selected Day Detail Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl p-4"
        style={{
          background: COLORS.surface.glass,
          border: `1px solid ${COLORS.surface.border}`,
          boxShadow: "0 10px 28px rgba(0,0,0,0.35)",
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold" style={{ color: COLORS.text.primary }}>
              {format(selectedDate, "EEE, MMM d")}
            </h3>
            <p className="text-sm mt-0.5" style={{ color: COLORS.text.muted }}>
              {selectedDateReminders.length} reminder{selectedDateReminders.length !== 1 ? "s" : ""}
            </p>
          </div>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              triggerHaptic();
              setIsAddReminderOpen(true);
            }}
            className="px-4 py-2 rounded-xl text-sm font-medium"
            style={{
              background: COLORS.surface.elevated,
              color: COLORS.text.primary,
              border: `1px solid ${COLORS.surface.border}`,
            }}
          >
            Add
          </motion.button>
        </div>

        {/* Reminders List */}
        {selectedDateReminders.length > 0 ? (
          <div className="space-y-2">
            <AnimatePresence>
              {selectedDateReminders.map((reminder) => (
                <ReminderRow
                  key={reminder.id}
                  reminder={reminder}
                  onToggleComplete={handleToggleComplete}
                  onEdit={() => {
                    setEditingReminderId(reminder.id);
                    setIsAddReminderOpen(true);
                  }}
                />
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <div className="py-8 text-center">
            <Bell className="w-10 h-10 mx-auto mb-3" style={{ color: COLORS.text.muted }} />
            <p className="text-sm" style={{ color: COLORS.text.muted }}>
              No reminders for this day
            </p>
          </div>
        )}

        {/* Add Reminder CTA */}
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => {
            triggerHaptic();
            setIsAddReminderOpen(true);
          }}
          className="w-full mt-4 py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-medium"
          style={{
            background: `linear-gradient(135deg, ${COLORS.accent.tealGlow} 0%, transparent 100%)`,
            border: `1px solid ${COLORS.accent.tealBorder}`,
            color: COLORS.accent.teal,
          }}
        >
          <Plus className="w-4 h-4" />
          Add reminder
          <ChevronRight className="w-4 h-4" />
        </motion.button>
      </motion.div>
    </motion.div>
  );

  // Render List View
  const renderListView = () => {
    const groups = [
      { key: "today", label: "Today", items: groupedReminders.today },
      { key: "next7Days", label: "Next 7 Days", items: groupedReminders.next7Days },
      { key: "later", label: "Later", items: groupedReminders.later },
      { key: "completed", label: "Completed", items: groupedReminders.completed },
    ];

    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.15 }}
        className="space-y-4"
      >
        {groups.map(({ key, label, items }) => {
          if (items.length === 0 && key !== "today") return null;
          const isCollapsed = collapsedGroups[key];
          
          return (
            <motion.div
              key={key}
              className="rounded-2xl overflow-hidden"
              style={{
                background: COLORS.surface.glass,
                border: `1px solid ${COLORS.surface.border}`,
                boxShadow: "0 10px 28px rgba(0,0,0,0.35)",
              }}
            >
              {/* Group Header */}
              <motion.button
                whileTap={{ scale: 0.99 }}
                onClick={() => toggleGroup(key)}
                className="w-full p-4 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <span className="text-base font-semibold" style={{ color: COLORS.text.primary }}>
                    {label}
                  </span>
                  <span
                    className="px-2 py-0.5 rounded-full text-xs font-medium"
                    style={{
                      background: COLORS.surface.elevated,
                      color: COLORS.text.secondary,
                    }}
                  >
                    {items.length}
                  </span>
                </div>
                <motion.div
                  animate={{ rotate: isCollapsed ? 0 : 180 }}
                  transition={{ duration: 0.22 }}
                >
                  <ChevronDown className="w-5 h-5" style={{ color: COLORS.text.muted }} />
                </motion.div>
              </motion.button>

              {/* Group Content */}
              <AnimatePresence initial={false}>
                {!isCollapsed && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-4 space-y-2">
                      {items.length > 0 ? (
                        items.map((reminder) => (
                          <ReminderRow
                            key={reminder.id}
                            reminder={reminder}
                            onToggleComplete={handleToggleComplete}
                            onEdit={() => {
                              setEditingReminderId(reminder.id);
                              setIsAddReminderOpen(true);
                            }}
                            showDate={key !== "today"}
                          />
                        ))
                      ) : (
                        <div className="py-6 text-center">
                          <p className="text-sm" style={{ color: COLORS.text.muted }}>
                            No reminders for today
                          </p>
                          <motion.button
                            whileTap={{ scale: 0.98 }}
                            onClick={() => {
                              triggerHaptic();
                              setIsAddReminderOpen(true);
                            }}
                            className="mt-3 px-4 py-2 rounded-xl text-sm font-medium"
                            style={{
                              background: COLORS.accent.tealGlow,
                              border: `1px solid ${COLORS.accent.tealBorder}`,
                              color: COLORS.accent.teal,
                            }}
                          >
                            Add reminder
                          </motion.button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </motion.div>
    );
  };

  return (
    <MobileLayout>
      <div
        className="min-h-screen"
        style={{ background: COLORS.background.gradient }}
      >
        <MobileContent className="pb-32">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="sticky top-0 z-30 pt-4 pb-4"
            style={{ background: COLORS.background.base }}
          >
            <div className="flex items-center justify-between px-4 mb-3">
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate(-1)}
                className="p-2 rounded-full"
                style={{ background: COLORS.surface.glass }}
              >
                <ArrowLeft className="w-5 h-5" style={{ color: COLORS.text.primary }} />
              </motion.button>
              
              <div className="text-center">
                <h1 className="text-2xl font-bold" style={{ color: COLORS.text.primary }}>
                  Reminders
                </h1>
                <p className="text-sm mt-0.5" style={{ color: COLORS.text.secondary }}>
                  Plan your week with clarity
                </p>
              </div>
              
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  triggerHaptic();
                  setIsAddReminderOpen(true);
                }}
                className="p-2 rounded-full"
                style={{ background: COLORS.surface.glass }}
              >
                <Plus className="w-5 h-5" style={{ color: COLORS.text.primary }} />
              </motion.button>
            </div>

            {/* View Mode Toggle */}
            <div className="px-4 mb-4">
              <div
                className="flex rounded-full p-1 relative"
                style={{
                  background: COLORS.surface.glass,
                  border: `1px solid ${COLORS.surface.border}`,
                }}
              >
                <motion.div
                  className="absolute top-1 bottom-1 rounded-full"
                  style={{
                    width: "calc(33.333% - 4px)",
                    left: viewMode === "calendar" ? "4px" : "calc(33.333% + 2px)",
                    background: COLORS.accent.tealGlow,
                    border: `1px solid ${COLORS.accent.tealBorder}`,
                    boxShadow: `0 0 14px ${COLORS.accent.tealGlow}`,
                  }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
                
                <button
                  onClick={() => {
                    triggerHaptic();
                    setViewMode("calendar");
                  }}
                  className="flex-1 py-2.5 rounded-full text-sm font-medium transition-colors relative z-10 flex items-center justify-center gap-2"
                  style={{
                    color: viewMode === "calendar" ? COLORS.text.primary : COLORS.text.muted,
                  }}
                >
                  <CalendarIcon className="w-4 h-4" />
                  Calendar
                </button>
                
                <button
                  onClick={() => {
                    triggerHaptic();
                    setViewMode("list");
                  }}
                  className="flex-1 py-2.5 rounded-full text-sm font-medium transition-colors relative z-10 flex items-center justify-center gap-2"
                  style={{
                    color: viewMode === "list" ? COLORS.text.primary : COLORS.text.muted,
                  }}
                >
                  <List className="w-4 h-4" />
                  List
                </button>
                
                <button
                  onClick={() => {
                    triggerHaptic();
                    setCustomRangeOpen(true);
                  }}
                  className="flex-1 py-2.5 rounded-full text-sm font-medium transition-colors relative z-10 flex items-center justify-center gap-2"
                  style={{
                    color: COLORS.text.muted,
                  }}
                >
                  Custom
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Range Filter Chips */}
            <div className="px-4 flex gap-2">
              {[
                { id: "7D", label: "7D" },
                { id: "30D", label: "30D" },
                { id: "custom", label: rangeFilter === "custom" ? `${format(customStartDate, "MMM d")} – ${format(customEndDate, "MMM d")}` : "Custom" },
              ].map((filter) => (
                <motion.button
                  key={filter.id}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    triggerHaptic();
                    if (filter.id === "custom") {
                      setCustomRangeOpen(true);
                    } else {
                      setRangeFilter(filter.id as "7D" | "30D" | "custom");
                    }
                  }}
                  className="px-4 py-2 rounded-full text-sm font-medium transition-all"
                  style={{
                    background: rangeFilter === filter.id ? COLORS.accent.tealGlow : COLORS.surface.glass,
                    border: `1px solid ${rangeFilter === filter.id ? COLORS.accent.tealBorder : COLORS.surface.border}`,
                    color: rangeFilter === filter.id ? COLORS.accent.teal : COLORS.text.secondary,
                  }}
                >
                  {filter.label}
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Content */}
          <div className="px-4 mt-4">
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="h-40 rounded-2xl animate-pulse"
                    style={{ background: COLORS.surface.glass }}
                  />
                ))}
              </div>
            ) : (
              <AnimatePresence mode="wait">
                {viewMode === "calendar" ? renderCalendarView() : renderListView()}
              </AnimatePresence>
            )}
          </div>
        </MobileContent>

        {/* Floating Action Button */}
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            triggerHaptic(ImpactStyle.Medium);
            setIsAddReminderOpen(true);
          }}
          className="fixed bottom-24 right-4 w-14 h-14 rounded-full flex items-center justify-center z-40"
          style={{
            background: `linear-gradient(135deg, ${COLORS.accent.teal}, #0891B2)`,
            boxShadow: `0 4px 20px ${COLORS.accent.tealGlow}`,
          }}
        >
          <Plus className="w-6 h-6" style={{ color: "#fff" }} />
        </motion.button>

        {/* Add Reminder Sheet */}
        <AddReminderSheet
          open={isAddReminderOpen}
          onOpenChange={(open) => {
            setIsAddReminderOpen(open);
            if (!open) setEditingReminderId(undefined);
          }}
          selectedDate={selectedDate}
          reminderId={editingReminderId}
          onSuccess={refreshReminders}
        />

        {/* Custom Range Picker Sheet */}
        <Sheet open={customRangeOpen} onOpenChange={setCustomRangeOpen}>
          <SheetOverlay className="bg-black/20" />
          <SheetContent
            side="bottom"
            className="max-h-[50vh] rounded-t-3xl border-0 p-0"
            style={{ background: COLORS.background.base }}
          >
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-12 h-1 rounded-full" style={{ background: COLORS.surface.border }} />
            </div>
            
            <div className="px-5 pb-8">
              <h3 className="text-lg font-semibold mb-6" style={{ color: COLORS.text.primary }}>
                Custom Date Range
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block" style={{ color: COLORS.text.secondary }}>
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={format(customStartDate, "yyyy-MM-dd")}
                    onChange={(e) => setCustomStartDate(new Date(e.target.value))}
                    className="w-full px-4 py-3 rounded-xl"
                    style={{
                      background: COLORS.surface.glass,
                      border: `1px solid ${COLORS.surface.border}`,
                      color: COLORS.text.primary,
                    }}
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block" style={{ color: COLORS.text.secondary }}>
                    End Date
                  </label>
                  <input
                    type="date"
                    value={format(customEndDate, "yyyy-MM-dd")}
                    onChange={(e) => setCustomEndDate(new Date(e.target.value))}
                    className="w-full px-4 py-3 rounded-xl"
                    style={{
                      background: COLORS.surface.glass,
                      border: `1px solid ${COLORS.surface.border}`,
                      color: COLORS.text.primary,
                    }}
                  />
                </div>
              </div>
              
              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  triggerHaptic(ImpactStyle.Medium);
                  setRangeFilter("custom");
                  setCustomRangeOpen(false);
                }}
                className="w-full mt-6 py-3 rounded-xl text-base font-semibold"
                style={{
                  background: `linear-gradient(135deg, ${COLORS.accent.teal}, #0891B2)`,
                  color: "#fff",
                }}
              >
                Apply
              </motion.button>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </MobileLayout>
  );
}

// Reminder Row Component
interface ReminderRowProps {
  reminder: Reminder;
  onToggleComplete: (id: string) => void;
  onEdit: () => void;
  showDate?: boolean;
}

function ReminderRow({ reminder, onToggleComplete, onEdit, showDate }: ReminderRowProps) {
  const categoryColor = getCategoryColor(reminder.category);
  const isOverdue = !reminder.completed && parseISO(reminder.reminder_time) < new Date();
  const isNear = !reminder.completed && !isOverdue && 
    parseISO(reminder.reminder_time).getTime() - new Date().getTime() < 2 * 60 * 60 * 1000;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className="flex items-center gap-3 py-3 px-3 rounded-xl"
      style={{
        background: COLORS.surface.glass,
        opacity: reminder.completed ? 0.6 : 1,
      }}
    >
      {/* Status Circle */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => onToggleComplete(reminder.id)}
        className="flex-shrink-0"
      >
        {reminder.completed ? (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
          >
            <CheckCircle2
              className="w-6 h-6"
              style={{ color: COLORS.accent.mint }}
            />
          </motion.div>
        ) : (
          <Circle
            className="w-6 h-6"
            style={{ 
              color: isOverdue ? COLORS.accent.coral : isNear ? COLORS.accent.amber : categoryColor,
            }}
          />
        )}
      </motion.button>

      {/* Content */}
      <div className="flex-1 min-w-0" onClick={onEdit}>
        <p
          className="text-sm font-medium truncate"
          style={{
            color: reminder.completed ? COLORS.text.muted : COLORS.text.primary,
            textDecoration: reminder.completed ? "line-through" : "none",
          }}
        >
          {format(parseISO(reminder.reminder_time), "h:mm a")} - {reminder.title}
        </p>
        {showDate && (
          <p className="text-xs mt-0.5" style={{ color: COLORS.text.muted }}>
            {format(parseISO(reminder.reminder_time), "EEE, MMM d")}
          </p>
        )}
      </div>

      {/* Near Indicator */}
      {isNear && !reminder.completed && (
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <Bell className="w-4 h-4" style={{ color: COLORS.accent.amber }} />
        </motion.div>
      )}

      {/* Completed Pill */}
      {reminder.completed && (
        <motion.span
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          className="px-2 py-1 rounded-full text-xs font-medium"
          style={{
            background: COLORS.accent.mint + "20",
            color: COLORS.accent.mint,
          }}
        >
          Completed
        </motion.span>
      )}

      {/* Action Button */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={onEdit}
        className="p-1.5 rounded-full"
        style={{ background: COLORS.surface.elevated }}
      >
        <Check className="w-4 h-4" style={{ color: COLORS.text.muted }} />
      </motion.button>
    </motion.div>
  );
}
