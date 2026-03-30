import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "@/pages/Home";
import Jobs from "@/pages/Jobs";
import JobDetail from "@/pages/JobDetail";
import CVAnalyzer from "@/pages/CVAnalyzer";
import Pricing from "@/pages/Pricing";
import CompanyDashboard from "@/pages/CompanyDashboard";
import CandidateDashboard from "@/pages/CandidateDashboard";
import AdminDashboard from "@/pages/AdminDashboard";
import MarketInsights from "@/pages/MarketInsights";
import Auth from "@/pages/Auth";
import PaymentSuccess from "@/pages/PaymentSuccess";
import AuthConfirm from "@/pages/AuthConfirm";
import { useEffect } from "react";
import { useLocation } from "wouter";

// ─── Protected Route ─────────────────────────────────────────────────────────
function ProtectedRoute({ component: Component, requiredRole }: { component: React.ComponentType; requiredRole?: string }) {
  const [, navigate] = useLocation();
  const token = localStorage.getItem("wazafni_access_token");
  const expiresAt = Number(localStorage.getItem("wazafni_expires_at") || 0);
  const user = JSON.parse(localStorage.getItem("wazafni_user") || "{}");

  useEffect(() => {
    if (!token || expiresAt <= Date.now()) {
      navigate("/auth");
    } else if (requiredRole && user.role !== requiredRole) {
      navigate(user.role === "company" ? "/company" : "/candidate");
    }
  }, [token, expiresAt, navigate, requiredRole, user.role]);

  if (!token || expiresAt <= Date.now()) return null;
  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/jobs"} component={Jobs} />
      <Route path={"/jobs/:id"} component={JobDetail} />
      <Route path={"/cv-analyzer"} component={CVAnalyzer} />
      <Route path={"/pricing"} component={Pricing} />
      <Route path={"/market-insights"} component={MarketInsights} />
      <Route path={"/auth"} component={Auth} />
      <Route path={"/payment/success"} component={PaymentSuccess} />
      <Route path={"/auth/confirm"} component={AuthConfirm} />
      <Route path={"/company"}>
        <ProtectedRoute component={CompanyDashboard} requiredRole="company" />
      </Route>
      <Route path={"/candidate"}>
        <ProtectedRoute component={CandidateDashboard} requiredRole="candidate" />
      </Route>
      <Route path={"/admin"}>
        <ProtectedRoute component={AdminDashboard} />
      </Route>
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
