import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "@/components/ThemeProvider";
import { AuthProvider } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Itineraries from "./pages/Itineraries";
import HiddenGems from "./pages/HiddenGems";
import Admin from "./pages/Admin";
import Login from "./pages/Login";
import TravelSafe from "./pages/TravelSafe";
import EmergencyContacts from "./pages/EmergencyContacts";
import HealthAdvisories from "./pages/HealthAdvisories";
import RealTimeAlerts from "./pages/RealTimeAlerts";
import Maintenance from "./pages/Maintenance";
import TransitHub from "./pages/TransitHub";
import PackingAssistance from "./pages/PackingAssistance";
import LandmarkRecognition from "./pages/LandmarkRecognition";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Support from "./pages/Support";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Index />} />
              <Route path="/login" element={<Login />} />

              {/* Protected Account Routes */}
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <Profile />
                  </ProtectedRoute>
                }
              />

              {/* Protected Feature Routes */}
              <Route
                path="/itineraries"
                element={
                  <ProtectedRoute>
                    <Itineraries />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/hidden-gems"
                element={
                  <ProtectedRoute>
                    <HiddenGems />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/travel-safe"
                element={
                  <ProtectedRoute>
                    <TravelSafe />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/emergency-contacts"
                element={
                  <ProtectedRoute>
                    <EmergencyContacts />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/health-advisories"
                element={
                  <ProtectedRoute>
                    <HealthAdvisories />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/real-time-alerts"
                element={
                  <ProtectedRoute>
                    <RealTimeAlerts />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/packing-assistance"
                element={
                  <ProtectedRoute>
                    <PackingAssistance />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/landmark-recognition"
                element={
                  <ProtectedRoute>
                    <LandmarkRecognition />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/transit-hub"
                element={
                  <ProtectedRoute>
                    <TransitHub />
                  </ProtectedRoute>
                }
              />
              {/* Admin Protected Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute adminOnly>
                    <Admin />
                  </ProtectedRoute>
                }
              />

              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/support" element={<Support />} />
              <Route path="/privacy" element={<Support />} />
              <Route path="/terms" element={<Support />} />
              <Route path="/help" element={<Support />} />

              {/* Fallback */}
              <Route path="/maintenance" element={<Maintenance />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
