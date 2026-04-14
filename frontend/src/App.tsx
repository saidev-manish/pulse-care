import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import Landing from "./pages/Landing";
import Auth from "./pages/Auth";
import Onboarding from "./pages/Onboarding";
import Dashboard from "./pages/Dashboard";
import PeriodTracker from "./pages/PeriodTracker";
import DailyLog from "./pages/DailyLog";
import Insights from "./pages/Insights";
import Remedies from "./pages/Remedies";
import Education from "./pages/Education";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
import AdminDashboard from "./pages/AdminDashboard";
import ResetPassword from "./pages/ResetPassword";
import AppLayout from "./components/layout/AppLayout";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const LoadingScreen = () => (
  <div className="min-h-screen flex items-center justify-center bg-surface">
    <div className="animate-pulse-soft text-muted-foreground">Loading...</div>
  </div>
);

const getOnboardingRoute = (
  profile: ReturnType<typeof useProfile>["profile"],
  healthProfile: ReturnType<typeof useProfile>["healthProfile"]
) => {
  const onboardingCompleted = Boolean(
    profile?.onboarding_completed ?? profile?.onboarding_complete
  );
  if (!onboardingCompleted) return "/onboarding/language";

  if (!profile?.language_preference) return "/onboarding/language";

  if (!healthProfile?.health_focus) return "/onboarding/select-option";

  if (
    healthProfile.health_focus === "pcos" &&
    !healthProfile.pcos_duration_category
  ) {
    return "/onboarding/pcos-duration";
  }

  return "/dashboard";
};

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/auth" replace />;
  return <>{children}</>;
};

const OnboardingGuard = ({ children }: { children: React.ReactNode }) => {
  const { profile, healthProfile, loading } = useProfile();
  if (loading) return <LoadingScreen />;
  const route = getOnboardingRoute(profile, healthProfile);
  if (route !== "/dashboard") return <Navigate to={route} replace />;
  return <AppLayout>{children}</AppLayout>;
};

const PostAuthRedirect = () => {
  const { profile, healthProfile, loading } = useProfile();

  if (loading) return <LoadingScreen />;

  return (
    <Navigate
      to={getOnboardingRoute(profile, healthProfile)}
      replace
    />
  );
};

const OnboardingRoute = () => {
  const { profile, healthProfile, loading } = useProfile();
  const location = useLocation();

  if (loading) return <LoadingScreen />;

  const route = getOnboardingRoute(profile, healthProfile);
  if (route === "/dashboard") return <Navigate to="/dashboard" replace />;
  if (location.pathname !== route) return <Navigate to={route} replace />;

  return <Onboarding />;
};

const AppRoutes = () => {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen />;

  return (
    <Routes>
      <Route path="/" element={user ? <PostAuthRedirect /> : <Landing />} />
      <Route path="/auth" element={user ? <PostAuthRedirect /> : <Auth />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/onboarding" element={<ProtectedRoute><OnboardingRoute /></ProtectedRoute>} />
      <Route path="/onboarding/:stage" element={<ProtectedRoute><OnboardingRoute /></ProtectedRoute>} />
      <Route path="/dashboard" element={<ProtectedRoute><OnboardingGuard><Dashboard /></OnboardingGuard></ProtectedRoute>} />
      <Route path="/tracker" element={<ProtectedRoute><OnboardingGuard><PeriodTracker /></OnboardingGuard></ProtectedRoute>} />
      <Route path="/daily-log" element={<ProtectedRoute><OnboardingGuard><DailyLog /></OnboardingGuard></ProtectedRoute>} />
      <Route path="/insights" element={<ProtectedRoute><OnboardingGuard><Insights /></OnboardingGuard></ProtectedRoute>} />
      <Route path="/remedies" element={<ProtectedRoute><OnboardingGuard><Remedies /></OnboardingGuard></ProtectedRoute>} />
      <Route path="/education" element={<ProtectedRoute><OnboardingGuard><Education /></OnboardingGuard></ProtectedRoute>} />
      <Route path="/notifications" element={<ProtectedRoute><OnboardingGuard><Notifications /></OnboardingGuard></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><OnboardingGuard><Profile /></OnboardingGuard></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute><OnboardingGuard><AdminDashboard /></OnboardingGuard></ProtectedRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
