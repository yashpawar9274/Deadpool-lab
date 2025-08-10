
import React, { useEffect, useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';

interface LoadingScreenProps {
  onLoadingComplete: () => void;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ onLoadingComplete }) => {
  const { theme } = useTheme();
  const [progress, setProgress] = useState(0);
  const [showDeadpool, setShowDeadpool] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setTimeout(() => {
            setShowDeadpool(false);
            setTimeout(onLoadingComplete, 500);
          }, 500);
          return 100;
        }
        return prev + 2;
      });
    }, 50);

    return () => clearInterval(timer);
  }, [onLoadingComplete]);

  if (!showDeadpool) {
    return (
      <div className="fixed inset-0 z-50 bg-deadpool-black opacity-0 transition-opacity duration-500 pointer-events-none" />
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-deadpool-black to-deadpool-gray">
      <div className="text-center">
        <div className="mb-8">
          <img 
            src="/lovable-uploads/3986b748-667b-4021-8c1e-750fd616de62.png"
            alt="Deadpool Loading"
            className="w-32 h-32 mx-auto animate-bounce filter drop-shadow-lg"
            style={{
              animation: 'bounce 1s infinite, pulse-deadpool 2s infinite'
            }}
          />
        </div>
        
        <h2 className="text-3xl font-bold text-white mb-4 animate-pulse">
          <span style={{ color: 'var(--accent-color-primary)' }}>Deadpool 3.0</span> LAB
        </h2>
        
        <p className="text-gray-300 mb-6 animate-fade-in">Loading maximum effort...</p>
        
        <div className="w-80 bg-deadpool-gray rounded-full h-3 mb-4 overflow-hidden">
          <div 
            className="h-full rounded-full transition-all duration-300 ease-out"
            style={{ 
              width: `${progress}%`,
              backgroundColor: 'var(--accent-color-primary)',
              boxShadow: '0 0 10px var(--accent-color-light)'
            }}
          />
        </div>
        
        <p className="text-sm text-gray-400">{progress}% Complete</p>
      </div>
    </div>
  );
};

export default LoadingScreen;
