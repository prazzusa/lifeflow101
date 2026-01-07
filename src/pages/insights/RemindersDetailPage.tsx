import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { MobileLayout, MobileContent } from "@/components/ui/mobile-layout";
import {
  ArrowLeft,
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Clock,
  Calendar as CalendarIcon,
  List,
  Check,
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
  startOfYear,
  subDays,
  getHours,
} from "date-fns";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Capacitor } from "@capacitor/core";

// Color system
const COLORS = {
  background: {
    base: "#0B0F1A",
    gradient: "linear-gradient(to bottom, #0F1B2D, #0B0F1A)",
  },
  surface: {
    card: "rgba(255,255,255,0.06)",
    elevated: "rgba(255,255,255,0.08)",
    border: "rgba(255,255,255,0.10)",
    divider: "rgba(255,255,255,0.06)",
  },
  text: {
    primary: "#FFFFFF",
    secondary: "#B7BED6",
    muted: "#7C84A3",
  },
  teal: {
    primary: "#22D3EE",
    deep: "#0891B2",
    glow: "rgba(34,211,238,0.25)",
  },
  category: {
    health: "#2ED573",
    work: "#4F8BFF",
    finance: "#FFC857",
    personal: "#FF6B81",
    reflection: "#FDE047",
  },
};

const timeFilters = [
  { id: "7D", label: "7D" },
  { id: "30D", label: "30D" },
  { id: "YTD", label: "YTD" },
  { id: "1Y", label: "1Y" },
];

const getDateRange = (filter: string) => {
  const now = new Date();
  switch (filter) {
    case "7D":
      return { start: subDays(now, 7), end: now };
    case "30D":
      return { start: subDays(now, 30), end: now };
    case "YTD":
      return { start: startOfYear(now), end: now };
    case "1Y":
      return { start: subDays(now, 365), end: now };
    default:
      return { start: subDays(now, 30), end: now };
  }
};

interface Reminder {
  id: string;
  title: string;
  reminder_time: string;
  completed: boolean;
  completed_at: string | null;
  urgent: boolean;
  icon: string;
  category?: "health" | "work" | "finance" | "personal" | "reflection";
  note?: string;
}

const getCategoryColor = (category?: string): string => {
  if (!category) return COLORS.teal.primary;
  return COLORS.category[category as keyof typeof COLORS.category] || COLORS.teal.primary;
};

const triggerHaptic = async (style: ImpactStyle = ImpactStyle.Light) => {
  if (Capacitor.isNativePlatform()) {
    try {
      await Haptics.impact({ style });
    } catch (e) {
      // Haptics not available
    }
  }
};

export default function RemindersDetailPage() {
  const navigate = useNavigate();
  const [timeFilter, setTimeFilter] = useState("30D");
  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [scrollY, setScrollY] = useState(0);
  const [isAddReminderOpen, setIsAddReminderOpen] = useState(false);
  const [editingReminderId, setEditingReminderId] = useState<string | undefined>();

  const { start, end } = getDateRange(timeFilter);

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
          .gte("reminder_time", format(start, "yyyy-MM-dd"))
          .lte("reminder_time", format(end, "yyyy-MM-dd"))
          .order("reminder_time", { ascending: true });

        if (data) {
          setReminders(
            data.map((r) => ({
              ...r,
              category: (r.icon as any) || undefined,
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
  }, [timeFilter, start, end]);

  // Handle scroll for header
  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Calendar helpers
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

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
    if (!selectedDate) return [];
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
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);
    const nextWeekKey = format(nextWeek, "yyyy-MM-dd");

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
      } else if (reminderDate > todayKey && reminderDate <= nextWeekKey) {
        groups.next7Days.push(reminder);
      } else {
        groups.later.push(reminder);
      }
    });

    // Sort each group by time
    Object.keys(groups).forEach((key) => {
      groups[key as keyof typeof groups].sort((a, b) => {
        const timeA = parseISO(a.reminder_time);
        const timeB = parseISO(b.reminder_time);
        return timeA.getTime() - timeB.getTime();
      });
    });

    return groups;
  }, [reminders]);

  const handleDateClick = async (date: Date) => {
    await triggerHaptic(ImpactStyle.Light);
    setSelectedDate(date);
  };

  const handleToggleComplete = async (reminderId: string) => {
    await triggerHaptic(ImpactStyle.Medium);
    const reminder = reminders.find((r) => r.id === reminderId);
    if (!reminder) return;

    const newCompleted = !reminder.completed;

    // Optimistic update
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
      // Revert on error
      setReminders((prev) =>
        prev.map((r) => (r.id === reminderId ? { ...r, completed: reminder.completed } : r))
      );
    }
  };

  const handleFilterChange = async (filter: string) => {
    await triggerHaptic(ImpactStyle.Light);
    setTimeFilter(filter);
  };

  const handleViewToggle = async (mode: "calendar" | "list") => {
    await triggerHaptic(ImpactStyle.Light);
    setViewMode(mode);
    localStorage.setItem("lifeflow_reminders_view", mode);
  };

  useEffect(() => {
    const savedView = localStorage.getItem("lifeflow_reminders_view");
    if (savedView === "calendar" || savedView === "list") {
      setViewMode(savedView);
    }
  }, []);

  const getRemindersForDate = (date: Date): Reminder[] => {
    const dateKey = format(date, "yyyy-MM-dd");
    return remindersByDate.get(dateKey) || [];
  };

  const renderCalendarGrid = () => {
    const weekDays = ["S", "M", "T", "W", "T", "F", "S"];

    return (
      <div className="space-y-4">
        {/* Calendar Header */}
        <div className="flex items-center justify-between px-1">
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={async () => {
              await triggerHaptic();
              setCurrentMonth(subMonths(currentMonth, 1));
            }}
            className="p-2 rounded-lg"
            style={{ background: COLORS.surface.card }}
          >
            <ChevronLeft className="w-5 h-5" style={{ color: COLORS.text.secondary }} />
          </motion.button>

          <motion.h3
            key={format(currentMonth, "MMMM yyyy")}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className="text-lg font-semibold"
            style={{ color: COLORS.text.primary }}
          >
            {format(currentMonth, "MMMM yyyy")}
          </motion.h3>

          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={async () => {
                await triggerHaptic();
                const today = new Date();
                setCurrentMonth(today);
                setSelectedDate(today);
              }}
              className="px-3 py-1 rounded-full text-xs font-medium"
              style={{
                background: COLORS.surface.card,
                color: COLORS.text.secondary,
              }}
            >
              Today
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={async () => {
                await triggerHaptic();
                setCurrentMonth(addMonths(currentMonth, 1));
              }}
              className="p-2 rounded-lg"
              style={{ background: COLORS.surface.card }}
            >
              <ChevronRight className="w-5 h-5" style={{ color: COLORS.text.secondary }} />
            </motion.button>
          </div>
        </div>

        {/* Week day headers */}
        <div className="grid grid-cols-7 gap-1 mb-2">
          {weekDays.map((day) => (
            <div
              key={day}
              className="text-center text-xs font-medium py-2"
              style={{ color: COLORS.text.muted }}
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((day, idx) => {
            const dayReminders = getRemindersForDate(day);
            const activeReminders = dayReminders.filter((r) => !r.completed);
            const isSelected = selectedDate && isSameDay(day, selectedDate);
            const isCurrentMonth = isSameMonth(day, currentMonth);
            const isTodayDate = isToday(day);

            return (
              <motion.button
                key={day.toISOString()}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.01 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleDateClick(day)}
                className="relative aspect-square rounded-lg flex flex-col items-center justify-center p-1"
                style={{
                  background: isSelected
                    ? `linear-gradient(135deg, ${COLORS.teal.primary}, ${COLORS.teal.deep})`
                    : isTodayDate
                    ? COLORS.surface.elevated
                    : "transparent",
                  border: isSelected
                    ? `2px solid ${COLORS.teal.primary}`
                    : isTodayDate
                    ? `1px solid ${COLORS.teal.glow}`
                    : "none",
                  opacity: isCurrentMonth ? 1 : 0.3,
                }}
              >
                <span
                  className="text-sm font-medium"
                  style={{
                    color: isSelected ? COLORS.text.primary : COLORS.text.secondary,
                  }}
                >
                  {format(day, "d")}
                </span>

                {/* Reminder indicators */}
                {activeReminders.length > 0 && (
                  <div className="absolute bottom-1 left-0 right-0 flex items-center justify-center gap-0.5 px-1">
                    {activeReminders.slice(0, 3).map((reminder, i) => (
                      <div
                        key={reminder.id}
                        className="w-1 h-1 rounded-full"
                        style={{
                          background: getCategoryColor(reminder.category),
                        }}
                      />
                    ))}
                    {activeReminders.length > 3 && (
                      <span
                        className="text-[8px] font-medium ml-0.5"
                        style={{ color: COLORS.text.muted }}
                      >
                        +{activeReminders.length - 3}
                      </span>
                    )}
                  </div>
                )}

                {/* Today glow */}
                {isTodayDate && !isSelected && (
                  <div
                    className="absolute inset-0 rounded-lg"
                    style={{
                      boxShadow: `0 0 8px ${COLORS.teal.glow}`,
                    }}
                  />
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  };

  const renderSelectedDayCard = () => {
    if (!selectedDate) return null;

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-6 rounded-2xl p-4"
        style={{
          background: COLORS.surface.card,
          border: `1px solid ${COLORS.surface.border}`,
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
            whileTap={{ scale: 0.96 }}
            onClick={async () => {
              await triggerHaptic();
              // TODO: Open add reminder
            }}
            className="px-4 py-2 rounded-lg text-sm font-medium"
            style={{
              background: COLORS.surface.elevated,
              color: COLORS.text.primary,
            }}
          >
            Add
          </motion.button>
        </div>

        {/* Reminders List */}
        {selectedDateReminders.length > 0 ? (
          <div className="space-y-3 mb-4">
            {selectedDateReminders.map((reminder) => (
              <motion.div
                key={reminder.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-3"
              >
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={() => handleToggleComplete(reminder.id)}
                  className="flex-shrink-0"
                >
                  {reminder.completed ? (
                    <CheckCircle2
                      className="w-5 h-5"
                      style={{ color: getCategoryColor(reminder.category) }}
                    />
                  ) : (
                    <Circle className="w-5 h-5" style={{ color: COLORS.text.muted }} />
                  )}
                </motion.button>

                <div className="flex-1 min-w-0">
                  <p
                    className="text-sm font-medium"
                    style={{
                      color: reminder.completed ? COLORS.text.muted : COLORS.text.primary,
                      textDecoration: reminder.completed ? "line-through" : "none",
                    }}
                  >
                    {format(parseISO(reminder.reminder_time), "h:mm a")} - {reminder.title}
                  </p>
                </div>

                {reminder.completed && (
                  <div
                    className="px-2 py-0.5 rounded-full text-xs font-medium flex items-center gap-1"
                    style={{
                      background: getCategoryColor(reminder.category) + "20",
                      color: getCategoryColor(reminder.category),
                    }}
                  >
                    <Check className="w-3 h-3" />
                    Completed
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-center py-4" style={{ color: COLORS.text.muted }}>
            No reminders for this day
          </p>
        )}

        {/* Add Reminder Button */}
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={async () => {
            await triggerHaptic();
            // TODO: Open add reminder with selected date
          }}
          className="w-full py-3 rounded-xl flex items-center justify-center gap-2 text-sm font-medium"
          style={{
            background: COLORS.surface.elevated,
            color: COLORS.text.primary,
          }}
        >
          Add reminder
          <Check className="w-4 h-4" />
        </motion.button>
      </motion.div>
    );
  };

  const renderListView = () => {
    const { today, next7Days, later, completed } = groupedReminders;

    return (
      <div className="space-y-6">
        {/* Today */}
        {today.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold mb-3" style={{ color: COLORS.text.secondary }}>
              Today
            </h3>
            <div className="space-y-2">
              {today.map((reminder, i) => (
                <ReminderRow
                  key={reminder.id}
                  reminder={reminder}
                  index={i}
                  onToggleComplete={handleToggleComplete}
                />
              ))}
            </div>
          </div>
        )}

        {/* Next 7 Days */}
        {next7Days.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold mb-3" style={{ color: COLORS.text.secondary }}>
              Next 7 Days
            </h3>
            <div className="space-y-2">
              {next7Days.map((reminder, i) => (
                <ReminderRow
                  key={reminder.id}
                  reminder={reminder}
                  index={i}
                  onToggleComplete={handleToggleComplete}
                />
              ))}
            </div>
          </div>
        )}

        {/* Later */}
        {later.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold mb-3" style={{ color: COLORS.text.secondary }}>
              Later
            </h3>
            <div className="space-y-2">
              {later.map((reminder, i) => (
                <ReminderRow
                  key={reminder.id}
                  reminder={reminder}
                  index={i}
                  onToggleComplete={handleToggleComplete}
                />
              ))}
            </div>
          </div>
        )}

        {/* Completed */}
        {completed.length > 0 && (
          <div>
            <h3 className="text-sm font-semibold mb-3" style={{ color: COLORS.text.secondary }}>
              Completed ({completed.length})
            </h3>
            <div className="space-y-2">
              {completed.map((reminder, i) => (
                <ReminderRow
                  key={reminder.id}
                  reminder={reminder}
                  index={i}
                  onToggleComplete={handleToggleComplete}
                />
              ))}
            </div>
          </div>
        )}

        {/* Empty state */}
        {today.length === 0 && next7Days.length === 0 && later.length === 0 && completed.length === 0 && (
          <EmptyState />
        )}
      </div>
    );
  };

  return (
    <MobileLayout>
      <div
        className="min-h-screen pb-24"
        style={{
          background: COLORS.background.gradient,
        }}
      >
        {/* Sticky Header */}
        <motion.div
          className="sticky top-0 z-30 px-5 pt-safe-top pb-4"
          style={{
            background: scrollY > 20 ? `rgba(11, 15, 26, ${0.95 + scrollY / 1000})` : "transparent",
            backdropFilter: scrollY > 20 ? "blur(20px)" : "none",
          }}
        >
          <div className="flex items-center gap-3 mb-4">
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={async () => {
                await triggerHaptic();
                navigate("/insights");
              }}
              className="p-2 rounded-lg"
              style={{ background: COLORS.surface.card }}
            >
              <ArrowLeft className="w-5 h-5" style={{ color: COLORS.text.primary }} />
            </motion.button>
            <div className="flex-1">
              <h1 className="text-xl font-bold" style={{ color: COLORS.text.primary }}>
                Reminders
              </h1>
              <motion.p
                className="text-xs"
                style={{
                  color: COLORS.text.muted,
                  opacity: scrollY > 20 ? 0 : 1,
                }}
              >
                Plan your week with clarity
              </motion.p>
            </div>
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={async () => {
                await triggerHaptic();
                // TODO: Open search
              }}
              className="p-2 rounded-lg"
              style={{ background: COLORS.surface.card }}
            >
              <Search className="w-5 h-5" style={{ color: COLORS.text.secondary }} />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={async () => {
                await triggerHaptic();
                setEditingReminderId(undefined);
                setIsAddReminderOpen(true);
              }}
              className="p-2 rounded-lg"
              style={{ background: COLORS.surface.card }}
            >
              <Plus className="w-5 h-5" style={{ color: COLORS.teal.primary }} />
            </motion.button>
          </div>

          {/* Quick Filters */}
          <div className="flex gap-2 mb-3">
            {timeFilters.map((filter) => (
              <motion.button
                key={filter.id}
                whileTap={{ scale: 0.96 }}
                onClick={() => handleFilterChange(filter.id)}
                className="px-4 py-2 rounded-full text-sm font-medium transition-all"
                style={{
                  background:
                    timeFilter === filter.id
                      ? `linear-gradient(135deg, ${COLORS.teal.primary}, ${COLORS.teal.deep})`
                      : COLORS.surface.card,
                  color: timeFilter === filter.id ? COLORS.text.primary : COLORS.text.secondary,
                  boxShadow:
                    timeFilter === filter.id ? `0 0 14px ${COLORS.teal.glow}` : "none",
                }}
              >
                {filter.label}
              </motion.button>
            ))}
          </div>

          {/* View Toggle */}
          <div
            className="flex rounded-full p-1"
            style={{ background: COLORS.surface.card }}
          >
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => handleViewToggle("calendar")}
              className="flex-1 py-2 rounded-full text-sm font-medium transition-all"
              style={{
                background: viewMode === "calendar" ? COLORS.teal.primary : "transparent",
                color:
                  viewMode === "calendar" ? COLORS.text.primary : COLORS.text.muted,
              }}
            >
              <div className="flex items-center justify-center gap-2">
                <CalendarIcon className="w-4 h-4" />
                Calendar
              </div>
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => handleViewToggle("list")}
              className="flex-1 py-2 rounded-full text-sm font-medium transition-all"
              style={{
                background: viewMode === "list" ? COLORS.teal.primary : "transparent",
                color: viewMode === "list" ? COLORS.text.primary : COLORS.text.muted,
              }}
            >
              <div className="flex items-center justify-center gap-2">
                <List className="w-4 h-4" />
                List
              </div>
            </motion.button>
          </div>
        </motion.div>

        {/* Content */}
        <MobileContent className="pt-4">
          <AnimatePresence mode="wait">
            {viewMode === "calendar" ? (
              <motion.div
                key="calendar"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.2 }}
              >
                <div
                  className="rounded-2xl p-4 mb-4"
                  style={{
                    background: COLORS.surface.card,
                    border: `1px solid ${COLORS.surface.border}`,
                  }}
                >
                  {renderCalendarGrid()}
                </div>

                {/* Selected Day Card */}
                {renderSelectedDayCard()}
              </motion.div>
            ) : (
              <motion.div
                key="list"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                {renderListView()}
              </motion.div>
            )}
          </AnimatePresence>
        </MobileContent>

        {/* Floating Action Button */}
        <motion.button
          whileTap={{ scale: 0.9 }}
          onClick={async () => {
            await triggerHaptic(ImpactStyle.Medium);
            setEditingReminderId(undefined);
            setIsAddReminderOpen(true);
          }}
          className="fixed bottom-24 right-6 w-14 h-14 rounded-full flex items-center justify-center shadow-lg z-40"
          style={{
            background: `linear-gradient(135deg, ${COLORS.teal.primary}, ${COLORS.teal.deep})`,
            boxShadow: `0 4px 20px ${COLORS.teal.glow}`,
          }}
        >
          <Plus className="w-6 h-6" style={{ color: COLORS.text.primary }} />
        </motion.button>

        {/* Add Reminder Sheet */}
        <AddReminderSheet
          open={isAddReminderOpen}
          onOpenChange={setIsAddReminderOpen}
          selectedDate={selectedDate || undefined}
          reminderId={editingReminderId}
          onSuccess={() => {
            // Refetch reminders
            const fetchReminders = async () => {
              setIsLoading(true);
              try {
                const { data: session } = await supabase.auth.getSession();
                if (!session.session) return;

                const { data } = await supabase
                  .from("reminders")
                  .select("*")
                  .eq("user_id", session.session.user.id)
                  .gte("reminder_time", format(start, "yyyy-MM-dd"))
                  .lte("reminder_time", format(end, "yyyy-MM-dd"))
                  .order("reminder_time", { ascending: true });

                if (data) {
                  setReminders(
                    data.map((r) => ({
                      ...r,
                      category: (r.icon as any) || undefined,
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
          }}
        />
      </div>
    </MobileLayout>
  );
}

// Reminder Row Component for List View
function ReminderRow({
  reminder,
  index,
  onToggleComplete,
}: {
  reminder: Reminder;
  index: number;
  onToggleComplete: (id: string) => void;
}) {
  const reminderDate = parseISO(reminder.reminder_time);
  const isToday = format(reminderDate, "yyyy-MM-dd") === format(new Date(), "yyyy-MM-dd");

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      className="p-3 rounded-xl flex items-center gap-3"
      style={{
        background: COLORS.surface.card,
        border: `1px solid ${COLORS.surface.border}`,
      }}
    >
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => onToggleComplete(reminder.id)}
        className="flex-shrink-0"
      >
        {reminder.completed ? (
          <CheckCircle2
            className="w-5 h-5"
            style={{ color: getCategoryColor(reminder.category) }}
          />
        ) : (
          <Circle className="w-5 h-5" style={{ color: COLORS.text.muted }} />
        )}
      </motion.button>

      <div className="flex-1 min-w-0">
        <p
          className="text-sm font-medium"
          style={{
            color: reminder.completed ? COLORS.text.muted : COLORS.text.primary,
            textDecoration: reminder.completed ? "line-through" : "none",
          }}
        >
          {isToday
            ? `${format(reminderDate, "h:mm a")} - ${reminder.title}`
            : `${format(reminderDate, "EEE, MMM d")} ${format(reminderDate, "h:mm a")} - ${reminder.title}`}
        </p>
        {!isToday && !reminder.completed && (
          <p className="text-xs mt-0.5" style={{ color: COLORS.text.muted }}>
            {format(reminderDate, "h:mm a")}
          </p>
        )}
      </div>

      {reminder.completed && (
        <div
          className="px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 flex-shrink-0"
          style={{
            background: getCategoryColor(reminder.category) + "20",
            color: getCategoryColor(reminder.category),
          }}
        >
          <Check className="w-3 h-3" />
          Completed
        </div>
      )}
    </motion.div>
  );
}

// Empty State Component
function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="text-center py-12 px-4"
    >
      <div
        className="w-20 h-20 rounded-2xl mx-auto mb-4 flex items-center justify-center"
        style={{
          background: COLORS.surface.card,
          border: `1px solid ${COLORS.surface.border}`,
        }}
      >
        <CalendarIcon className="w-10 h-10" style={{ color: COLORS.teal.primary }} />
      </div>
      <h3 className="text-lg font-semibold mb-2" style={{ color: COLORS.text.primary }}>
        Add your first reminder
      </h3>
      <p className="text-sm mb-4" style={{ color: COLORS.text.muted }}>
        Try: Drink water at 9am
      </p>
      <motion.button
        whileTap={{ scale: 0.96 }}
        className="px-6 py-3 rounded-xl font-medium"
        style={{
          background: `linear-gradient(135deg, ${COLORS.teal.primary}, ${COLORS.teal.deep})`,
          color: COLORS.text.primary,
        }}
      >
        Create Reminder
      </motion.button>
    </motion.div>
  );
}
