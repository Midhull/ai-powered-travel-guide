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
import TransitHub from "./pages/TransitHub";
import PackingAssistance from "./pages/PackingAssistance";
import LandmarkRecognition from "./pages/LandmarkRecognition";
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

              {/* Fallback */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
