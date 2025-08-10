
import React, { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { TempAuthProvider } from "@/contexts/TempAuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Home from "@/pages/Home";
import Practicals from "@/pages/Practicals";
import About from "@/pages/About";
import Contact from "@/pages/Contact";
import Community from "@/pages/Community";
import NotFound from "@/pages/NotFound";
import Login from "@/pages/Login";
import Signup from "@/pages/Signup";
import TempLogin from "@/pages/TempLogin";
import TempSignup from "@/pages/TempSignup";
import ForgotPassword from "@/pages/ForgotPassword";
import LoadingScreen from "@/components/LoadingScreen";
import CustomCursor from "@/components/CustomCursor";
import PageTransition from "@/components/PageTransition";

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

const App = () => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading time and preload critical resources
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  const handleLoadingComplete = () => {
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <ThemeProvider>
        <LoadingScreen onLoadingComplete={handleLoadingComplete} />
      </ThemeProvider>
    );
  }

  return (
    <BrowserRouter>
      <ThemeProvider>
        <TempAuthProvider>
          <AuthProvider>
            <QueryClientProvider client={queryClient}>
              <TooltipProvider>
                <CustomCursor />
                <div className="flex flex-col min-h-screen transition-all duration-300 ease-in-out">
                  <Navbar />
                  <main className="flex-grow">
                    <PageTransition>
                      <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/index.html" element={<Navigate to="/" replace />} />
                        <Route path="/practicals" element={<Practicals />} />
                        <Route path="/about" element={<About />} />
                        <Route path="/contact" element={<Contact />} />
                        <Route path="/community" element={<Community />} />
                        <Route path="/login" element={<Login />} />
                        <Route path="/signup" element={<Signup />} />
                        <Route path="/temp-login" element={<TempLogin />} />
                        <Route path="/temp-signup" element={<TempSignup />} />
                        <Route path="/forgot-password" element={<ForgotPassword />} />
                        <Route path="*" element={<NotFound />} />
                      </Routes>
                    </PageTransition>
                  </main>
                  <Footer />
                </div>
                <Toaster />
                <Sonner />
              </TooltipProvider>
            </QueryClientProvider>
          </AuthProvider>
        </TempAuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
};

export default App;
