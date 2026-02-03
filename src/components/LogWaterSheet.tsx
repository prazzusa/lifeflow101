import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { GlassWater, Droplets } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

interface LogWaterSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PRESET_AMOUNTS = [
  { label: "Small Glass", amount: 200, icon: "🥛" },
  { label: "Regular Glass", amount: 250, icon: "🥤" },
  { label: "Large Glass", amount: 350, icon: "🍶" },
  { label: "Bottle", amount: 500, icon: "🍼" },
];

export function LogWaterSheet({ open, onOpenChange }: LogWaterSheetProps) {
  const [amount, setAmount] = useState(250);
  const [isLogging, setIsLogging] = useState(false);
  const queryClient = useQueryClient();

  const handleLogWater = async () => {
    setIsLogging(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Please sign in to log water intake");
        return;
      }

      const { error } = await supabase
        .from("water_logs")
        .insert({
          user_id: user.id,
          amount_ml: amount,
          log_date: new Date().toISOString().split('T')[0],
        });

      if (error) throw error;

      toast.success(`💧 ${amount}ml logged!`, {
        description: "Keep up the hydration!",
      });

      queryClient.invalidateQueries({ queryKey: ["water-logs"] });
      onOpenChange(false);
    } catch (error) {
      console.error("Error logging water:", error);
      toast.error("Failed to log water intake");
    } finally {
      setIsLogging(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-3xl">
        <SheetHeader className="text-left pb-4">
          <SheetTitle className="flex items-center gap-2">
            <Droplets className="w-5 h-5 text-sky-400" />
            Log Water Intake
          </SheetTitle>
        </SheetHeader>

        <div className="space-y-6 pb-6">
          {/* Preset amounts */}
          <div className="grid grid-cols-4 gap-2">
            {PRESET_AMOUNTS.map((preset) => (
              <button
                key={preset.amount}
                onClick={() => setAmount(preset.amount)}
                className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-all ${
                  amount === preset.amount
                    ? "bg-sky-500/20 border-2 border-sky-400"
                    : "bg-muted/50 border-2 border-transparent"
                }`}
              >
                <span className="text-2xl">{preset.icon}</span>
                <span className="text-xs text-muted-foreground">{preset.amount}ml</span>
              </button>
            ))}
          </div>

          {/* Custom amount slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-muted-foreground">Custom amount</Label>
              <span className="text-lg font-semibold text-sky-400">{amount}ml</span>
            </div>
            <Slider
              value={[amount]}
              onValueChange={(value) => setAmount(value[0])}
              min={50}
              max={1000}
              step={50}
              className="[&_[role=slider]]:bg-sky-400 [&_[role=slider]]:border-sky-400 [&>.bg-primary]:bg-sky-400"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>50ml</span>
              <span>1000ml</span>
            </div>
          </div>

          {/* Log button */}
          <Button
            onClick={handleLogWater}
            disabled={isLogging}
            className="w-full bg-sky-500 hover:bg-sky-600 text-white"
            size="lg"
          >
            <GlassWater className="w-5 h-5 mr-2" />
            {isLogging ? "Logging..." : `Log ${amount}ml`}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
