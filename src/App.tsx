import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import WelcomePage from "./pages/WelcomePage";
import OnboardingPage from "./pages/OnboardingPage";
import HomePage from "./pages/HomePage";
import FitnessPage from "./pages/FitnessPage";
import FinancePage from "./pages/FinancePage";
import InsightsPage from "./pages/InsightsPage";
import ScreenTimePage from "./pages/ScreenTimePage";
import ReflectPage from "./pages/ReflectPage";
import AddHabitPage from "./pages/AddHabitPage";
import SettingsPage from "./pages/SettingsPage";
import MorePage from "./pages/MorePage";
import LogWorkoutPage from "./pages/LogWorkoutPage";
import LogCardioPage from "./pages/LogCardioPage";
import LogStrengthPage from "./pages/LogStrengthPage";
import LogFoodPage from "./pages/LogFoodPage";
import LogWeightPage from "./pages/LogWeightPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

// Check if user has completed onboarding
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const hasOnboarded = localStorage.getItem("lifeflow_onboarded") === "true";
  return hasOnboarded ? <>{children}</> : <Navigate to="/welcome" replace />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/welcome" element={<WelcomePage />} />
          <Route path="/onboarding" element={<OnboardingPage />} />
          <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
          <Route path="/fitness" element={<FitnessPage />} />
          <Route path="/finance" element={<FinancePage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/screen-time" element={<ScreenTimePage />} />
          <Route path="/reflect" element={<ReflectPage />} />
          <Route path="/add-habit" element={<AddHabitPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/more" element={<MorePage />} />
          <Route path="/fitness/log-workout" element={<LogWorkoutPage />} />
          <Route path="/fitness/log-cardio" element={<LogCardioPage />} />
          <Route path="/fitness/log-strength" element={<LogStrengthPage />} />
          <Route path="/fitness/log-food" element={<LogFoodPage />} />
          <Route path="/fitness/log-weight" element={<LogWeightPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
