
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Beaker, Shield, CloudOff, Palette, Code } from "lucide-react";
import { getRandomWelcomeMessage } from "@/services/welcomeService";
import { useTheme } from "@/contexts/ThemeContext";
import VersionBadge from "@/components/VersionBadge";
import ThemeSelector from "@/components/ThemeSelector";

const Home = () => {
  const [welcomeMessage, setWelcomeMessage] = useState<string>("");
  const [currentImageIndex, setCurrentImageIndex] = useState<number>(0);
  const { theme, accent } = useTheme();
  
  const deadpoolImages = [
    "/lovable-uploads/3986b748-667b-4021-8c1e-750fd616de62.png",
    "/lovable-uploads/8982e970-6888-4125-aa37-e1551546e65e.png",
  ];

  useEffect(() => {
    // Fetch random welcome message
    const fetchWelcomeMessage = async () => {
      const message = await getRandomWelcomeMessage();
      setWelcomeMessage(message);
    };
    
    fetchWelcomeMessage();
    
    // Preload images to prevent them from disappearing
    deadpoolImages.forEach(src => {
      const img = new Image();
      img.src = src;
    });
    
    // Rotate Deadpool images every 7 seconds
    const imageInterval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % deadpoolImages.length);
    }, 7000);
    
    return () => clearInterval(imageInterval);
  }, []);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-deadpool-black text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 flex flex-col md:flex-row items-center">
          <div className="md:w-1/2 mb-10 md:mb-0">
            <div className="flex items-center gap-2 mb-2">
              <VersionBadge />
              <span className="text-sm text-gray-400">New features & themes!</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-bold mb-4">
              <span style={{ color: `var(--accent-color-primary)` }}>Deadpool 3.0</span> LAB
            </h1>
            <div className="text-xl mb-6 border-l-4 pl-4 italic bg-deadpool-black/50 p-3 rounded"
              style={{ borderColor: `var(--accent-color-primary)` }}>
              "{welcomeMessage}"
            </div>
            <div className="flex flex-wrap gap-4">
              <Link to="/practicals">
                <Button className="text-lg px-6 py-2 text-white" 
                  style={{ backgroundColor: `var(--accent-color-primary)` }}
                  onMouseOver={(e) => e.currentTarget.style.backgroundColor = `var(--accent-color-secondary)`}
                  onMouseOut={(e) => e.currentTarget.style.backgroundColor = `var(--accent-color-primary)`}
                >
                  View Practicals <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <div className="flex items-center gap-2 bg-deadpool-black/30 px-3 py-2 rounded-md border border-gray-700">
                <span>Theme:</span>
                <ThemeSelector />
              </div>
            </div>
          </div>
          <div className="md:w-1/2 flex justify-center">
            <img 
              key={deadpoolImages[currentImageIndex]}
              src={deadpoolImages[currentImageIndex]} 
              alt="Deadpool" 
              className="max-w-full h-auto rounded-lg shadow-lg border-2"
              style={{ 
                maxHeight: '400px', 
                objectFit: 'cover',
                animation: 'pulse-deadpool 2s infinite',
                borderColor: `var(--accent-color-primary)`
              }}
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-gradient-to-b from-deadpool-black to-deadpool-gray py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
              Features and <span style={{ color: `var(--accent-color-primary)` }}>Capabilities</span>
            </h2>
            <p className="text-lg text-gray-300 max-w-3xl mx-auto">
              Deadpool 3.0 LAB includes exciting new features to enhance your practical experience.
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            <div className="lab-container border-l-4 border-t-4" 
              style={{ borderColor: `var(--accent-color-primary)` }}
            >
              <div className="mb-4 flex justify-center">
                <div className="p-3 rounded-full" style={{ backgroundColor: `var(--accent-color-primary)` }}>
                  <Beaker className="h-8 w-8 text-white" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-white text-center mb-2">
                Practical Lab
              </h3>
              <p className="text-gray-300 text-center">
                Add your practicals here and run them easily. All your code in one place.
              </p>
            </div>

            <div className="lab-container border-l-4 border-t-4" 
              style={{ borderColor: `var(--accent-color-primary)` }}
            >
              <div className="mb-4 flex justify-center">
                <div className="p-3 rounded-full" style={{ backgroundColor: `var(--accent-color-primary)` }}>
                  <Palette className="h-8 w-8 text-white" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-white text-center mb-2">
                Theme System
              </h3>
              <p className="text-gray-300 text-center">
                Multiple themes inspired by Deadpool, plus system-aware dark/light mode.
              </p>
            </div>

            <div className="lab-container border-l-4 border-t-4" 
              style={{ borderColor: `var(--accent-color-primary)` }}
            >
              <div className="mb-4 flex justify-center">
                <div className="p-3 rounded-full" style={{ backgroundColor: `var(--accent-color-primary)` }}>
                  <Shield className="h-8 w-8 text-white" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-white text-center mb-2">
                PWA Support
              </h3>
              <p className="text-gray-300 text-center">
                Install on your device and work even without internet access.
              </p>
            </div>

            <div className="lab-container border-l-4 border-t-4" 
              style={{ borderColor: `var(--accent-color-primary)` }}
            >
              <div className="mb-4 flex justify-center">
                <div className="p-3 rounded-full" style={{ backgroundColor: `var(--accent-color-primary)` }}>
                  <Code className="h-8 w-8 text-white" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-white text-center mb-2">
                Advanced Code Tools
              </h3>
              <p className="text-gray-300 text-center">
                Enhanced code editor, templates, and tools for a better coding experience.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-deadpool-black py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready for <span style={{ color: `var(--accent-color-primary)` }}>Deadpool 3.0 LAB</span>?
          </h2>
          <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
            Start managing your practicals with our upgraded features and theme system!
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/practicals">
              <Button 
                className="text-lg px-8 py-3 text-white" 
                style={{ backgroundColor: `var(--accent-color-primary)` }}
                onMouseOver={(e) => e.currentTarget.style.backgroundColor = `var(--accent-color-secondary)`}
                onMouseOut={(e) => e.currentTarget.style.backgroundColor = `var(--accent-color-primary)`}
              >
                View Practicals
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
