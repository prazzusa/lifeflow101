import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";
import { Capacitor } from "@capacitor/core";
import { App as CapacitorApp } from "@capacitor/app";
import { supabase } from "@/integrations/supabase/client";
import WelcomePage from "./pages/WelcomePage";
import AuthPage from "./pages/AuthPage";
import OnboardingPage from "./pages/OnboardingPage";
import HomePage from "./pages/HomePage";
import FitnessPage from "./pages/FitnessPage";
import CheckInPage from "./pages/CheckInPage";
import InsightsPage from "./pages/InsightsPage";
import WorkoutDetailPage from "./pages/insights/WorkoutDetailPage";
import NutritionDetailPage from "./pages/insights/NutritionDetailPage";
import WeightDetailPage from "./pages/insights/WeightDetailPage";
import HabitsDetailPage from "./pages/insights/HabitsDetailPage";
import MoodDetailPage from "./pages/insights/MoodDetailPage";
import RemindersDetailPage from "./pages/insights/RemindersDetailPage";
import BehavioralAnalysisPage from "./pages/insights/BehavioralAnalysisPage";
import DiscoverPage from "./pages/DiscoverPage";
import ReflectPage from "./pages/ReflectPage";
import AddHabitPage from "./pages/AddHabitPage";
import SettingsPage from "./pages/SettingsPage";
import MorePage from "./pages/MorePage";
import UpgradePage from "./pages/UpgradePage";
import JournalHomePage from "./pages/JournalHomePage";
import JournalGoalsPage from "./pages/JournalGoalsPage";
import JournalReflectPage from "./pages/JournalReflectPage";
import GoalsPeriodPage from "./pages/journal/GoalsPeriodPage";
import ReflectPeriodPage from "./pages/journal/ReflectPeriodPage";
import JournalInsightsPage from "./pages/journal/JournalInsightsPage";
import MorningMindsetPage from "./pages/journal/MorningMindsetPage";
import ConnectHealthPage from "./pages/ConnectHealthPage";
import BadgesPage from "./pages/BadgesPage";
import StoriesPage from "./pages/StoriesPage";
import MemoryLanePage from "./pages/MemoryLanePage";
import ProfileScreen from "./pages/more/ProfileScreen";
import NotificationsScreen from "./pages/more/NotificationsScreen";
import PrivacyScreen from "./pages/more/PrivacyScreen";
import PrivacyPolicyPage from "./pages/more/PrivacyPolicyPage";
import TermsOfServicePage from "./pages/more/TermsOfServicePage";
import SettingsScreen from "./pages/more/SettingsScreen";
import HelpScreen from "./pages/more/HelpScreen";
import RateScreen from "./pages/more/RateScreen";
import LogWorkoutPage from "./pages/LogWorkoutPage";
import LogCardioPage from "./pages/LogCardioPage";
import LogStrengthPage from "./pages/LogStrengthPage";
import LogFoodPage from "./pages/LogFoodPage";
import LogWeightPage from "./pages/LogWeightPage";
import AlcoholTrackerPage from "./pages/AlcoholTrackerPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import NotFound from "./pages/NotFound";
import AppStorePreviewPage from "./pages/AppStorePreviewPage";
import { ScrollToTop } from "./components/ScrollToTop";

const queryClient = new QueryClient();

// Check if user has completed onboarding
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const hasOnboarded = localStorage.getItem("goals360_onboarded") === "true";
  return hasOnboarded ? <>{children}</> : <Navigate to="/welcome" replace />;
};

const App = () => {
  // Handle OAuth callback and mobile deep linking
  useEffect(() => {
    const handleAuthCallback = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error("Error getting session:", error);
        return;
      }

      // If we have a session and user just signed in via OAuth
      if (session?.user) {
        // Check if user has completed onboarding
        const hasOnboarded = localStorage.getItem("goals360_onboarded") === "true";
        
        // If coming from OAuth redirect, handle appropriately
        const urlParams = new URLSearchParams(window.location.search);
        if (urlParams.get("code") || window.location.hash.includes("access_token")) {
          // OAuth callback detected
          if (!hasOnboarded) {
            // Redirect to onboarding if not completed
            window.history.replaceState({}, "", "/onboarding");
          } else {
            // Redirect to home if already onboarded
            window.history.replaceState({}, "", "/");
          }
        }
      }
    };

    handleAuthCallback();

    // Handle mobile deep linking for OAuth callbacks
    if (Capacitor.isNativePlatform()) {
      CapacitorApp.addListener('appUrlOpen', (data) => {
        const url = new URL(data.url);
        const code = url.searchParams.get('code');
        const accessToken = url.hash.match(/access_token=([^&]+)/)?.[1];
        
        if (code || accessToken) {
          // Handle OAuth callback
          handleAuthCallback();
        }
      });

      // Handle app state changes
      CapacitorApp.addListener('appStateChange', ({ isActive }) => {
        if (isActive) {
          // Check auth state when app becomes active
          handleAuthCallback();
        }
      });
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/welcome" element={<WelcomePage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
            <Route path="/fitness" element={<FitnessPage />} />
            <Route path="/check-in" element={<CheckInPage />} />
            <Route path="/insights" element={<InsightsPage />} />
            <Route path="/insights/workout" element={<WorkoutDetailPage />} />
            <Route path="/insights/nutrition" element={<NutritionDetailPage />} />
            <Route path="/insights/weight" element={<WeightDetailPage />} />
            <Route path="/insights/habits" element={<HabitsDetailPage />} />
            <Route path="/insights/mood" element={<MoodDetailPage />} />
            <Route path="/insights/reminders" element={<RemindersDetailPage />} />
            <Route path="/insights/behavioral" element={<BehavioralAnalysisPage />} />
            <Route path="/discover" element={<DiscoverPage />} />
            <Route path="/reflect" element={<ReflectPage />} />
            <Route path="/add-habit" element={<AddHabitPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/more" element={<MorePage />} />
            <Route path="/journal" element={<JournalHomePage />} />
            <Route path="/journal/goals" element={<JournalGoalsPage />} />
            <Route path="/journal/goals/:period" element={<GoalsPeriodPage />} />
            <Route path="/journal/reflect" element={<JournalReflectPage />} />
            <Route path="/journal/reflect/:period" element={<ReflectPeriodPage />} />
            <Route path="/journal/morning-mindset" element={<MorningMindsetPage />} />
            <Route path="/journal/insights" element={<JournalInsightsPage />} />
            <Route path="/more/connect-health" element={<ConnectHealthPage />} />
            <Route path="/more/badges" element={<BadgesPage />} />
            <Route path="/more/stories" element={<StoriesPage />} />
            <Route path="/more/memory-lane" element={<MemoryLanePage />} />
            <Route path="/more/profile" element={<ProfileScreen />} />
            <Route path="/more/notifications" element={<NotificationsScreen />} />
            <Route path="/more/privacy" element={<PrivacyScreen />} />
            <Route path="/more/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/more/terms-of-service" element={<TermsOfServicePage />} />
            <Route path="/more/settings" element={<SettingsScreen />} />
            <Route path="/more/help" element={<HelpScreen />} />
            <Route path="/more/rate" element={<RateScreen />} />
            <Route path="/log-workout" element={<Navigate to="/fitness/log-workout" replace />} />
            <Route path="/fitness/log-workout" element={<LogWorkoutPage />} />
            <Route path="/fitness/log-cardio" element={<LogCardioPage />} />
            <Route path="/fitness/log-strength" element={<LogStrengthPage />} />
            <Route path="/log-food" element={<Navigate to="/fitness/log-food" replace />} />
            <Route path="/fitness/log-food" element={<LogFoodPage />} />
            <Route path="/fitness/log-weight" element={<LogWeightPage />} />
            <Route path="/tools/alcohol-tracker" element={<AlcoholTrackerPage />} />
            <Route path="/upgrade" element={<UpgradePage />} />
            <Route path="/app-preview" element={<AppStorePreviewPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
