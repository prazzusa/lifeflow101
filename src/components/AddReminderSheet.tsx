import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import {
  Bell,
  Clock,
  MapPin,
  Calendar as CalendarIcon,
  Repeat,
  X,
  Check,
  ChevronDown,
  Star,
  Tag,
  Search,
} from "lucide-react";
import { Sheet, SheetContent, SheetOverlay } from "@/components/ui/sheet";
import { supabase } from "@/integrations/supabase/client";
import {
  format,
  parseISO,
  addDays,
  startOfDay,
  setHours,
  setMinutes,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  startOfWeek,
  endOfWeek,
  addMonths,
  subMonths,
} from "date-fns";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Capacitor } from "@capacitor/core";
import { useToast } from "@/hooks/use-toast";

// Color system
const COLORS = {
  background: {
    base: "#0B0F1A",
    gradient: "linear-gradient(to bottom, #0F1B2D, #0B0F1A)",
  },
  surface: {
    card: "rgba(255,255,255,0.06)",
    border: "rgba(255,255,255,0.08)",
    elevated: "rgba(255,255,255,0.09)",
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

interface ReminderData {
  id?: string;
  title: string;
  description?: string;
  notificationType: "time" | "location";
  date?: Date;
  time?: Date;
  location?: {
    name: string;
    address?: string;
    latitude?: number;
    longitude?: number;
  };
  triggerType?: "arrive" | "leave";
  repeat?: "never" | "daily" | "weekly" | "monthly" | "custom";
  customRepeatDays?: number[];
  category?: "health" | "work" | "finance" | "personal" | "reflection";
  priority?: "low" | "normal" | "high";
  alertMinutesBefore?: string;
  customAlertMinutes?: number;
}

interface AddReminderSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedDate?: Date;
  reminderId?: string;
  onSuccess?: () => void;
}

const triggerHaptic = async (style: ImpactStyle = ImpactStyle.Light) => {
  if (Capacitor.isNativePlatform()) {
    try {
      await Haptics.impact({ style });
    } catch (e) {
      // Haptics not available
    }
  }
};

export function AddReminderSheet({
  open,
  onOpenChange,
  selectedDate,
  reminderId,
  onSuccess,
}: AddReminderSheetProps) {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<ReminderData>({
    title: "",
    description: "",
    notificationType: "time",
    date: selectedDate || new Date(),
    time: setHours(setMinutes(new Date(), 0), 9), // Default to 9:00 AM
    repeat: "never",
    category: undefined,
    priority: "normal",
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [showCustomRepeat, setShowCustomRepeat] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const descriptionTextareaRef = useRef<HTMLTextAreaElement>(null);

  // Load existing reminder if editing
  useEffect(() => {
    if (reminderId && open) {
      loadReminder();
    } else if (open) {
      // Reset form for new reminder
      setIsEditing(false);
      setFormData({
        title: "",
        description: "",
        notificationType: "time",
        date: selectedDate || new Date(),
        time: setHours(setMinutes(new Date(), 0), 9),
        repeat: "never",
        category: undefined,
        priority: "normal",
        alertMinutesBefore: "0",
      });
      // Focus title input after animation
      setTimeout(() => titleInputRef.current?.focus(), 300);
    }
  }, [reminderId, open, selectedDate]);

  const loadReminder = async () => {
    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) return;

      const { data } = await supabase
        .from("reminders")
        .select("*")
        .eq("id", reminderId)
        .eq("user_id", session.session.user.id)
        .single();

      if (data) {
        setIsEditing(true);
        const reminderTime = parseISO(data.reminder_time);
        setFormData({
          id: data.id,
          title: data.title,
          description: "",
          notificationType: "time",
          date: reminderTime,
          time: reminderTime,
          repeat: "never",
          category: (data.icon as any) || undefined,
          priority: "normal",
        });
      }
    } catch (error) {
      console.error("Error loading reminder:", error);
    }
  };

  const handleSave = async () => {
    if (!formData.title.trim()) {
      await triggerHaptic(ImpactStyle.Medium);
      toast({
        title: "Title required",
        description: "Please enter a reminder title",
        variant: "destructive",
      });
      return;
    }

    if (formData.notificationType === "time" && (!formData.date || !formData.time)) {
      await triggerHaptic(ImpactStyle.Medium);
      toast({
        title: "Date and time required",
        description: "Please select a date and time for your reminder",
        variant: "destructive",
      });
      return;
    }

    if (formData.notificationType === "location" && !formData.location) {
      await triggerHaptic(ImpactStyle.Medium);
      toast({
        title: "Location required",
        description: "Please select a location for your reminder",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    await triggerHaptic(ImpactStyle.Medium);

    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) {
        throw new Error("Not authenticated");
      }

      // Combine date and time for time-based reminders
      let reminderTime = formData.date || new Date();
      if (formData.notificationType === "time" && formData.time) {
        reminderTime = new Date(formData.date!);
        reminderTime.setHours(formData.time.getHours());
        reminderTime.setMinutes(formData.time.getMinutes());
        reminderTime.setSeconds(0);
      }

      const reminderData = {
        title: formData.title,
        reminder_time: reminderTime.toISOString(),
        icon: formData.category || "task",
        completed: false,
        urgent: formData.priority === "high",
        user_id: session.session.user.id,
      };

      if (isEditing && formData.id) {
        await supabase
          .from("reminders")
          .update(reminderData)
          .eq("id", formData.id)
          .eq("user_id", session.session.user.id);
      } else {
        await supabase.from("reminders").insert(reminderData);
      }

      await triggerHaptic(ImpactStyle.Medium);
      toast({
        title: isEditing ? "Reminder updated" : "Reminder created",
        description: "Your reminder has been saved",
      });

      // Notify listeners (e.g. RemindersCard on home page) to refresh
      window.dispatchEvent(new Event("reminders-updated"));
      onSuccess?.();
      onOpenChange(false);
    } catch (error) {
      console.error("Error saving reminder:", error);
      toast({
        title: "Error",
        description: "Failed to save reminder. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!formData.id) return;

    await triggerHaptic(ImpactStyle.Medium);
    const confirmed = window.confirm("Are you sure you want to delete this reminder?");

    if (confirmed) {
      try {
        const { data: session } = await supabase.auth.getSession();
        if (session.session) {
          await supabase
            .from("reminders")
            .delete()
            .eq("id", formData.id)
            .eq("user_id", session.session.user.id);

          await triggerHaptic(ImpactStyle.Medium);
          toast({
            title: "Reminder deleted",
            description: "Your reminder has been removed",
          });

          window.dispatchEvent(new Event("reminders-updated"));
          onSuccess?.();
          onOpenChange(false);
        }
      } catch (error) {
        console.error("Error deleting reminder:", error);
        toast({
          title: "Error",
          description: "Failed to delete reminder. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  const isSaveEnabled = formData.title.trim().length > 0;

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetOverlay className="bg-black/20" />
        <SheetContent
          side="bottom"
          className="max-h-[90vh] rounded-t-3xl border-0 p-0 overflow-hidden"
          style={{
            background: COLORS.background.base,
          }}
        >
          {/* Drag Handle */}
          <div className="flex justify-center pt-3 pb-2">
            <div
              className="w-12 h-1 rounded-full"
              style={{ background: COLORS.surface.border }}
            />
          </div>

          {/* Header */}
          <div className="flex items-center justify-between px-5 pb-4 border-b" style={{ borderColor: COLORS.surface.border }}>
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={async () => {
                await triggerHaptic();
                onOpenChange(false);
              }}
              className="px-4 py-2 text-sm font-medium"
              style={{ color: COLORS.text.secondary }}
            >
              Cancel
            </motion.button>
            <h2 className="text-lg font-semibold" style={{ color: COLORS.text.primary }}>
              {isEditing ? "Edit Reminder" : "Add Reminder"}
            </h2>
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleSave}
              disabled={!isSaveEnabled || isSaving}
              className="px-4 py-2 text-sm font-medium rounded-lg transition-all"
              style={{
                background: isSaveEnabled
                  ? `linear-gradient(135deg, ${COLORS.teal.primary}, ${COLORS.teal.deep})`
                  : "rgba(255,255,255,0.25)",
                color: COLORS.text.primary,
                cursor: isSaveEnabled ? "pointer" : "not-allowed",
                opacity: isSaveEnabled ? 1 : 0.5,
              }}
            >
              {isSaving ? "Saving..." : isEditing ? "Update" : "Save"}
            </motion.button>
          </div>

          {/* Content */}
          <div className="overflow-y-auto px-5 py-4" style={{ maxHeight: "calc(90vh - 120px)" }}>
            {/* Title Input */}
            <div className="mb-4">
              <div className="relative">
                <Bell
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5"
                  style={{ color: COLORS.text.muted }}
                />
                <input
                  ref={titleInputRef}
                  type="text"
                  placeholder="Reminder title (e.g., Drink water)"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full pl-11 pr-4 py-3 rounded-xl text-base font-medium transition-all"
                  style={{
                    background: COLORS.surface.card,
                    border: `1px solid ${COLORS.surface.border}`,
                    color: COLORS.text.primary,
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = COLORS.teal.primary;
                    e.target.style.boxShadow = `0 0 0 3px ${COLORS.teal.glow}`;
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = COLORS.surface.border;
                    e.target.style.boxShadow = "none";
                  }}
                />
              </div>
            </div>

            {/* Description Textarea */}
            <div className="mb-4">
              <textarea
                ref={descriptionTextareaRef}
                placeholder="Description (optional)"
                value={formData.description}
                onChange={(e) => {
                  setFormData({ ...formData, description: e.target.value });
                  // Auto-expand
                  e.target.style.height = "auto";
                  e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
                }}
                rows={3}
                maxLength={500}
                className="w-full px-4 py-3 rounded-xl text-sm resize-none transition-all"
                style={{
                  background: COLORS.surface.card,
                  border: `1px solid ${COLORS.surface.border}`,
                  color: COLORS.text.primary,
                  minHeight: "80px",
                  maxHeight: "120px",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = COLORS.teal.primary;
                  e.target.style.boxShadow = `0 0 0 3px ${COLORS.teal.glow}`;
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = COLORS.surface.border;
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>

            {/* Notification Type Selector */}
            <div className="mb-6">
              <div
                className="flex rounded-full p-1"
                style={{ background: COLORS.surface.card }}
              >
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={async () => {
                    await triggerHaptic();
                    setFormData({ ...formData, notificationType: "time" });
                  }}
                  className="flex-1 py-2.5 rounded-full text-sm font-medium transition-all flex items-center justify-center gap-2"
                  style={{
                    background: formData.notificationType === "time" ? COLORS.teal.primary : "transparent",
                    color: formData.notificationType === "time" ? COLORS.text.primary : COLORS.text.muted,
                    boxShadow: formData.notificationType === "time" ? `0 0 14px ${COLORS.teal.glow}` : "none",
                  }}
                >
                  <Clock className="w-4 h-4" />
                  Time
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={async () => {
                    await triggerHaptic();
                    setFormData({ ...formData, notificationType: "location" });
                  }}
                  className="flex-1 py-2.5 rounded-full text-sm font-medium transition-all flex items-center justify-center gap-2"
                  style={{
                    background: formData.notificationType === "location" ? COLORS.teal.primary : "transparent",
                    color: formData.notificationType === "location" ? COLORS.text.primary : COLORS.text.muted,
                    boxShadow: formData.notificationType === "location" ? `0 0 14px ${COLORS.teal.glow}` : "none",
                  }}
                >
                  <MapPin className="w-4 h-4" />
                  Location
                </motion.button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {formData.notificationType === "time" ? (
                <motion.div
                  key="time"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-4 mb-6"
                >
                  {/* Date Picker */}
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: COLORS.text.secondary }}>
                      Date
                    </label>
                    <motion.button
                      whileTap={{ scale: 0.98 }}
                      onClick={async () => {
                        await triggerHaptic();
                        setShowDatePicker(true);
                      }}
                      className="w-full px-4 py-3 rounded-xl flex items-center justify-between"
                      style={{
                        background: COLORS.surface.card,
                        border: `1px solid ${COLORS.surface.border}`,
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <CalendarIcon className="w-5 h-5" style={{ color: COLORS.text.muted }} />
                        <span style={{ color: COLORS.text.primary }}>
                          {formData.date ? format(formData.date, "EEE, MMM d, yyyy") : "Select date"}
                        </span>
                      </div>
                      <ChevronDown className="w-4 h-4" style={{ color: COLORS.text.muted }} />
                    </motion.button>
                  </div>

                  {/* Time Picker */}
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: COLORS.text.secondary }}>
                      Time
                    </label>
                    <motion.button
                      whileTap={{ scale: 0.98 }}
                      onClick={async () => {
                        await triggerHaptic();
                        setShowTimePicker(true);
                      }}
                      className="w-full px-4 py-3 rounded-xl flex items-center justify-between"
                      style={{
                        background: COLORS.surface.card,
                        border: `1px solid ${COLORS.surface.border}`,
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <Clock className="w-5 h-5" style={{ color: COLORS.text.muted }} />
                        <span style={{ color: COLORS.text.primary }}>
                          {formData.time ? format(formData.time, "h:mm a") : "Select time"}
                        </span>
                      </div>
                      <ChevronDown className="w-4 h-4" style={{ color: COLORS.text.muted }} />
                    </motion.button>
                  </div>

                   {/* Alert Before */}
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: COLORS.text.secondary }}>
                      Alert
                    </label>
                    <div className="grid grid-cols-2 gap-2 mb-4">
                      {[
                        { label: "At time", value: "0" },
                        { label: "15 min before", value: "15" },
                        { label: "30 min before", value: "30" },
                        { label: "1 hour before", value: "60" },
                      ].map((option) => (
                        <motion.button
                          key={option.value}
                          whileTap={{ scale: 0.96 }}
                          onClick={async () => {
                            await triggerHaptic();
                            setFormData({ ...formData, alertMinutesBefore: option.value });
                          }}
                          className="px-4 py-2.5 rounded-xl text-sm font-medium"
                          style={{
                            background:
                              formData.alertMinutesBefore === option.value
                                ? `linear-gradient(135deg, ${COLORS.teal.primary}, ${COLORS.teal.deep})`
                                : COLORS.surface.card,
                            border: `1px solid ${COLORS.surface.border}`,
                            color:
                              formData.alertMinutesBefore === option.value ? COLORS.text.primary : COLORS.text.secondary,
                          }}
                        >
                          {option.label}
                        </motion.button>
                      ))}
                    </div>
                    {/* Custom alert input */}
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      onClick={async () => {
                        await triggerHaptic();
                        setFormData({ ...formData, alertMinutesBefore: "custom" });
                      }}
                      className="w-full px-4 py-2.5 rounded-xl text-sm font-medium mb-2"
                      style={{
                        background:
                          formData.alertMinutesBefore === "custom"
                            ? `linear-gradient(135deg, ${COLORS.teal.primary}, ${COLORS.teal.deep})`
                            : COLORS.surface.card,
                        border: `1px solid ${COLORS.surface.border}`,
                        color:
                          formData.alertMinutesBefore === "custom" ? COLORS.text.primary : COLORS.text.secondary,
                      }}
                    >
                      Custom
                    </motion.button>
                    {formData.alertMinutesBefore === "custom" && (
                      <div className="flex items-center gap-2 mt-2">
                        <input
                          type="number"
                          min="1"
                          max="1440"
                          value={formData.customAlertMinutes || ""}
                          onChange={(e) => setFormData({ ...formData, customAlertMinutes: parseInt(e.target.value) || undefined })}
                          placeholder="Minutes"
                          className="flex-1 px-4 py-2.5 rounded-xl text-sm"
                          style={{
                            background: COLORS.surface.card,
                            border: `1px solid ${COLORS.surface.border}`,
                            color: COLORS.text.primary,
                          }}
                        />
                        <span className="text-sm" style={{ color: COLORS.text.secondary }}>min before</span>
                      </div>
                    )}
                  </div>

                  {/* Repeat Schedule */}
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: COLORS.text.secondary }}>
                      Repeat
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {["never", "daily", "weekly", "monthly"].map((option) => (
                        <motion.button
                          key={option}
                          whileTap={{ scale: 0.96 }}
                          onClick={async () => {
                            await triggerHaptic();
                            if (option === "custom") {
                              setShowCustomRepeat(true);
                            } else {
                              setFormData({ ...formData, repeat: option as any });
                            }
                          }}
                          className="px-4 py-2.5 rounded-xl text-sm font-medium capitalize"
                          style={{
                            background:
                              formData.repeat === option
                                ? `linear-gradient(135deg, ${COLORS.teal.primary}, ${COLORS.teal.deep})`
                                : COLORS.surface.card,
                            border: `1px solid ${COLORS.surface.border}`,
                            color:
                              formData.repeat === option ? COLORS.text.primary : COLORS.text.secondary,
                          }}
                        >
                          {option}
                        </motion.button>
                      ))}
                    </div>
                    {formData.repeat === "custom" && (
                      <CustomRepeatSelector
                        selectedDays={formData.customRepeatDays || []}
                        onSelectDays={(days) => setFormData({ ...formData, customRepeatDays: days })}
                      />
                    )}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="location"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="space-y-4 mb-6"
                >
                  {/* Trigger Type */}
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: COLORS.text.secondary }}>
                      When
                    </label>
                    <div className="flex rounded-full p-1" style={{ background: COLORS.surface.card }}>
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        onClick={async () => {
                          await triggerHaptic();
                          setFormData({ ...formData, triggerType: "arrive" });
                        }}
                        className="flex-1 py-2.5 rounded-full text-sm font-medium transition-all"
                        style={{
                          background: formData.triggerType === "arrive" ? COLORS.teal.primary : "transparent",
                          color: formData.triggerType === "arrive" ? COLORS.text.primary : COLORS.text.muted,
                        }}
                      >
                        When I arrive
                      </motion.button>
                      <motion.button
                        whileTap={{ scale: 0.96 }}
                        onClick={async () => {
                          await triggerHaptic();
                          setFormData({ ...formData, triggerType: "leave" });
                        }}
                        className="flex-1 py-2.5 rounded-full text-sm font-medium transition-all"
                        style={{
                          background: formData.triggerType === "leave" ? COLORS.teal.primary : "transparent",
                          color: formData.triggerType === "leave" ? COLORS.text.primary : COLORS.text.muted,
                        }}
                      >
                        When I leave
                      </motion.button>
                    </div>
                  </div>

                  {/* Location Picker */}
                  <div>
                    <label className="block text-sm font-medium mb-2" style={{ color: COLORS.text.secondary }}>
                      Location
                    </label>
                    <motion.button
                      whileTap={{ scale: 0.98 }}
                      onClick={async () => {
                        await triggerHaptic();
                        setShowLocationPicker(true);
                      }}
                      className="w-full px-4 py-3 rounded-xl flex items-center justify-between"
                      style={{
                        background: COLORS.surface.card,
                        border: `1px solid ${COLORS.surface.border}`,
                      }}
                    >
                      <div className="flex items-center gap-3">
                        <MapPin className="w-5 h-5" style={{ color: COLORS.text.muted }} />
                        <span style={{ color: formData.location ? COLORS.text.primary : COLORS.text.muted }}>
                          {formData.location ? formData.location.name : "Add location"}
                        </span>
                      </div>
                      <ChevronDown className="w-4 h-4" style={{ color: COLORS.text.muted }} />
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Optional Settings */}
            <div className="space-y-4 mb-6 pt-4 border-t" style={{ borderColor: COLORS.surface.border }}>
              {/* Category */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: COLORS.text.secondary }}>
                  Category (optional)
                </label>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(COLORS.category).map(([key, color]) => (
                    <motion.button
                      key={key}
                      whileTap={{ scale: 0.96 }}
                      onClick={async () => {
                        await triggerHaptic();
                        setFormData({
                          ...formData,
                          category: formData.category === key ? undefined : (key as any),
                        });
                      }}
                      className="px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-2"
                      style={{
                        background:
                          formData.category === key
                            ? `${color}20`
                            : COLORS.surface.card,
                        border: `1px solid ${formData.category === key ? color : COLORS.surface.border}`,
                        color: formData.category === key ? color : COLORS.text.secondary,
                      }}
                    >
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{ background: color }}
                      />
                      {key.charAt(0).toUpperCase() + key.slice(1)}
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Priority */}
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: COLORS.text.secondary }}>
                  Priority (optional)
                </label>
                <div className="flex gap-2">
                  {(["low", "normal", "high"] as const).map((priority) => (
                    <motion.button
                      key={priority}
                      whileTap={{ scale: 0.96 }}
                      onClick={async () => {
                        await triggerHaptic();
                        setFormData({ ...formData, priority });
                      }}
                      className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium capitalize"
                      style={{
                        background:
                          formData.priority === priority
                            ? COLORS.surface.elevated
                            : COLORS.surface.card,
                        border: `1px solid ${COLORS.surface.border}`,
                        color:
                          formData.priority === priority
                            ? COLORS.text.primary
                            : COLORS.text.secondary,
                      }}
                    >
                      {priority}
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>

            {/* Delete Button (Edit Mode) */}
            {isEditing && (
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={handleDelete}
                className="w-full py-3 rounded-xl text-sm font-medium"
                style={{
                  background: "rgba(239, 68, 68, 0.1)",
                  border: "1px solid rgba(239, 68, 68, 0.3)",
                  color: "#EF4444",
                }}
              >
                Delete Reminder
              </motion.button>
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* Date Picker Modal */}
      {showDatePicker && (
        <DatePickerModal
          selectedDate={formData.date || new Date()}
          onSelect={(date) => {
            setFormData({ ...formData, date });
            setShowDatePicker(false);
          }}
          onClose={() => setShowDatePicker(false)}
        />
      )}

      {/* Time Picker Modal */}
      {showTimePicker && (
        <TimePickerModal
          selectedTime={formData.time || new Date()}
          onSelect={(time) => {
            setFormData({ ...formData, time });
            setShowTimePicker(false);
          }}
          onClose={() => setShowTimePicker(false)}
        />
      )}

      {/* Location Picker Modal */}
      {showLocationPicker && (
        <LocationPickerModal
          selectedLocation={formData.location}
          onSelect={(location) => {
            setFormData({ ...formData, location });
            setShowLocationPicker(false);
          }}
          onClose={() => setShowLocationPicker(false)}
        />
      )}
    </>
  );
}

// Custom Repeat Selector Component
function CustomRepeatSelector({
  selectedDays,
  onSelectDays,
}: {
  selectedDays: number[];
  onSelectDays: (days: number[]) => void;
}) {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const toggleDay = (dayIndex: number) => {
    if (selectedDays.includes(dayIndex)) {
      onSelectDays(selectedDays.filter((d) => d !== dayIndex));
    } else {
      onSelectDays([...selectedDays, dayIndex].sort());
    }
  };

  return (
    <div className="mt-2 flex gap-2">
      {days.map((day, index) => (
        <motion.button
          key={day}
          whileTap={{ scale: 0.9 }}
          onClick={async () => {
            await triggerHaptic();
            toggleDay(index);
          }}
          className="flex-1 py-2 rounded-lg text-xs font-medium"
          style={{
            background: selectedDays.includes(index)
              ? `linear-gradient(135deg, ${COLORS.teal.primary}, ${COLORS.teal.deep})`
              : COLORS.surface.card,
            border: `1px solid ${COLORS.surface.border}`,
            color: selectedDays.includes(index) ? COLORS.text.primary : COLORS.text.secondary,
            boxShadow: selectedDays.includes(index) ? `0 0 8px ${COLORS.teal.glow}` : "none",
          }}
        >
          {day}
        </motion.button>
      ))}
    </div>
  );
}

// Date Picker Modal Component
function DatePickerModal({
  selectedDate,
  onSelect,
  onClose,
}: {
  selectedDate: Date;
  onSelect: (date: Date) => void;
  onClose: () => void;
}) {
  const [currentMonth, setCurrentMonth] = useState(selectedDate);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  return (
    <div className="fixed inset-0 z-50 flex items-end">
      <div
        className="fixed inset-0 bg-black/20"
        onClick={onClose}
      />
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ duration: 0.24 }}
        className="relative w-full max-h-[60vh] rounded-t-3xl p-5"
        style={{
          background: COLORS.background.base,
          borderTop: `1px solid ${COLORS.surface.border}`,
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className="p-2 rounded-full"
            style={{ background: COLORS.surface.card, color: COLORS.text.secondary }}
          >
            ‹
          </button>
          <h3 className="text-lg font-semibold" style={{ color: COLORS.text.primary }}>
            {format(currentMonth, "MMMM yyyy")}
          </h3>
          <button
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className="p-2 rounded-full"
            style={{ background: COLORS.surface.card, color: COLORS.text.secondary }}
          >
            ›
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 mb-2">
          {["S", "M", "T", "W", "T", "F", "S"].map((day, i) => (
            <div key={`${day}-${i}`} className="text-center text-xs font-medium py-2" style={{ color: COLORS.text.muted }}>
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-1">
          {calendarDays.map((day: Date) => {
            const isSelected = isSameDay(day, selectedDate);
            const isCurrentMonth = isSameMonth(day, currentMonth);
            return (
              <motion.button
                key={day.toISOString()}
                whileTap={{ scale: 0.9 }}
                onClick={async () => {
                  await triggerHaptic();
                  onSelect(day);
                }}
                className="aspect-square rounded-lg flex items-center justify-center"
                style={{
                  background: isSelected
                    ? `linear-gradient(135deg, ${COLORS.teal.primary}, ${COLORS.teal.deep})`
                    : "transparent",
                  border: isSelected ? `2px solid ${COLORS.teal.primary}` : "none",
                  opacity: isCurrentMonth ? 1 : 0.3,
                  color: isSelected ? COLORS.text.primary : COLORS.text.secondary,
                }}
              >
                {format(day, "d")}
              </motion.button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}

// Time Picker Modal Component
function TimePickerModal({
  selectedTime,
  onSelect,
  onClose,
}: {
  selectedTime: Date;
  onSelect: (time: Date) => void;
  onClose: () => void;
}) {
  const [hours, setHours] = useState(selectedTime.getHours() % 12 || 12);
  const [minutes, setMinutes] = useState(selectedTime.getMinutes());
  const [isAM, setIsAM] = useState(selectedTime.getHours() < 12);

  const handleConfirm = () => {
    const newTime = new Date();
    let h = hours % 12;
    if (!isAM) h += 12;
    newTime.setHours(h);
    newTime.setMinutes(minutes);
    newTime.setSeconds(0);
    onSelect(newTime);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end">
      <div className="fixed inset-0 bg-black/20" onClick={onClose} />
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ duration: 0.24 }}
        className="relative w-full rounded-t-3xl p-5"
        style={{
          background: COLORS.background.base,
          borderTop: `1px solid ${COLORS.surface.border}`,
        }}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold" style={{ color: COLORS.text.primary }}>
            Select Time
          </h3>
          <button onClick={onClose} style={{ color: COLORS.text.secondary }}>
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="flex items-center justify-center gap-4 mb-6">
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="1"
              max="12"
              value={hours}
              onChange={(e) => setHours(Math.max(1, Math.min(12, parseInt(e.target.value) || 1)))}
              className="w-16 text-center text-2xl font-bold rounded-lg py-2"
              style={{
                background: COLORS.surface.card,
                border: `1px solid ${COLORS.surface.border}`,
                color: COLORS.text.primary,
              }}
            />
            <span className="text-2xl" style={{ color: COLORS.text.primary }}>
              :
            </span>
            <input
              type="number"
              min="0"
              max="59"
              step="5"
              value={minutes}
              onChange={(e) => setMinutes(Math.max(0, Math.min(59, parseInt(e.target.value) || 0)))}
              className="w-16 text-center text-2xl font-bold rounded-lg py-2"
              style={{
                background: COLORS.surface.card,
                border: `1px solid ${COLORS.surface.border}`,
                color: COLORS.text.primary,
              }}
            />
            <div className="flex flex-col gap-1">
              <button
                onClick={() => setIsAM(true)}
                className="px-3 py-1 rounded text-sm font-medium"
                style={{
                  background: isAM ? COLORS.teal.primary : COLORS.surface.card,
                  color: isAM ? COLORS.text.primary : COLORS.text.secondary,
                }}
              >
                AM
              </button>
              <button
                onClick={() => setIsAM(false)}
                className="px-3 py-1 rounded text-sm font-medium"
                style={{
                  background: !isAM ? COLORS.teal.primary : COLORS.surface.card,
                  color: !isAM ? COLORS.text.primary : COLORS.text.secondary,
                }}
              >
                PM
              </button>
            </div>
          </div>
        </div>
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={async () => {
            await triggerHaptic();
            handleConfirm();
          }}
          className="w-full py-3 rounded-xl font-medium"
          style={{
            background: `linear-gradient(135deg, ${COLORS.teal.primary}, ${COLORS.teal.deep})`,
            color: COLORS.text.primary,
          }}
        >
          Confirm
        </motion.button>
      </motion.div>
    </div>
  );
}

// Location Picker Modal Component
function LocationPickerModal({
  selectedLocation,
  onSelect,
  onClose,
}: {
  selectedLocation?: { name: string; address?: string };
  onSelect: (location: { name: string; address?: string }) => void;
  onClose: () => void;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const recentLocations = [
    { name: "Home", address: "123 Main St" },
    { name: "Work", address: "456 Business Ave" },
    { name: "Gym", address: "789 Fitness Blvd" },
  ];

  const handleSelectLocation = async (location: { name: string; address?: string }) => {
    await triggerHaptic();
    onSelect(location);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end">
      <div className="fixed inset-0 bg-black/20" onClick={onClose} />
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ duration: 0.24 }}
        className="relative w-full max-h-[80vh] rounded-t-3xl p-5"
        style={{
          background: COLORS.background.base,
          borderTop: `1px solid ${COLORS.surface.border}`,
        }}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold" style={{ color: COLORS.text.primary }}>
            Select Location
          </h3>
          <button onClick={onClose} style={{ color: COLORS.text.secondary }}>
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative mb-6">
          <input
            type="text"
            placeholder="Search a place or address"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-xl text-sm"
            style={{
              background: COLORS.surface.card,
              border: `1px solid ${COLORS.surface.border}`,
              color: COLORS.text.primary,
            }}
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: COLORS.text.muted }} />
        </div>

        {/* Recent Locations */}
        <div className="mb-4">
          <h4 className="text-sm font-medium mb-3" style={{ color: COLORS.text.secondary }}>
            Recent locations
          </h4>
          <div className="space-y-2">
            {recentLocations.map((location) => (
              <motion.button
                key={location.name}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleSelectLocation(location)}
                className="w-full px-4 py-3 rounded-xl flex items-center justify-between"
                style={{
                  background: COLORS.surface.card,
                  border: `1px solid ${COLORS.surface.border}`,
                }}
              >
                <div className="flex items-center gap-3">
                  <MapPin className="w-5 h-5" style={{ color: COLORS.teal.primary }} />
                  <div className="text-left">
                    <p className="text-sm font-medium" style={{ color: COLORS.text.primary }}>
                      {location.name}
                    </p>
                    {location.address && (
                      <p className="text-xs" style={{ color: COLORS.text.muted }}>
                        {location.address}
                      </p>
                    )}
                  </div>
                </div>
                <Star className="w-4 h-4" style={{ color: COLORS.text.muted }} />
              </motion.button>
            ))}
          </div>
        </div>

        {/* Note: In a real app, this would integrate with Google Places API or similar */}
        {searchQuery && (
          <div className="text-center py-4">
            <p className="text-sm" style={{ color: COLORS.text.muted }}>
              Location search would integrate with a mapping service
            </p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
