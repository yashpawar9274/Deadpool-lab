
import React, { createContext, useContext, useEffect, useState } from "react";

// Define theme types
type ThemeMode = "light" | "dark";
type ThemeAccent = "classic" | "bloodpool" | "xforce" | "deadpool3";

interface ThemeSettings {
  mode: ThemeMode;
  accent: ThemeAccent;
}

interface ThemeContextType {
  theme: ThemeMode;
  accent: ThemeAccent;
  themeSettings: ThemeSettings;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  setAccent: (accent: ThemeAccent) => void;
  setThemeSettings: (settings: ThemeSettings) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const DEFAULT_ACCENT = "classic";

// Theme accent colors mapping
export const accentColors = {
  classic: {
    primary: "#E30022",
    secondary: "#9A0000",
    light: "#FF3347",
  },
  bloodpool: {
    primary: "#8B0000",
    secondary: "#590000",
    light: "#C00000",
  },
  xforce: {
    primary: "#4A0080",
    secondary: "#2E0050",
    light: "#6A00B3",
  },
  deadpool3: {
    primary: "#008B8B",
    secondary: "#006666",
    light: "#00AEAE",
  },
};

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [themeSettings, setThemeSettings] = useState<ThemeSettings>(() => {
    // Check if theme settings are stored in localStorage
    const savedSettings = localStorage.getItem("deadpool-theme-settings");
    
    if (savedSettings) {
      try {
        return JSON.parse(savedSettings) as ThemeSettings;
      } catch {
        // If invalid JSON, use default settings
      }
    }
    
    // Check if user prefers dark mode
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    
    // Return default settings
    return {
      mode: prefersDark ? "dark" : "light",
      accent: DEFAULT_ACCENT,
    };
  });

  // For backward compatibility
  const theme = themeSettings.mode;
  const accent = themeSettings.accent;

  const toggleTheme = () => {
    const newMode = theme === "dark" ? "light" : "dark";
    setThemeSettings({
      ...themeSettings,
      mode: newMode,
    });
  };

  const setTheme = (mode: ThemeMode) => {
    setThemeSettings({
      ...themeSettings,
      mode,
    });
  };

  const setAccent = (accent: ThemeAccent) => {
    setThemeSettings({
      ...themeSettings,
      accent,
    });
  };

  // Save theme settings to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("deadpool-theme-settings", JSON.stringify(themeSettings));
    
    // Apply theme to document
    document.documentElement.classList.toggle("dark", theme === "dark");
    
    // Apply accent color as CSS variables
    const accentColor = accentColors[accent];
    document.documentElement.style.setProperty('--accent-color-primary', accentColor.primary);
    document.documentElement.style.setProperty('--accent-color-secondary', accentColor.secondary);
    document.documentElement.style.setProperty('--accent-color-light', accentColor.light);
    
    // Update meta theme-color for mobile browsers
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute(
        "content", 
        theme === "dark" ? accentColor.secondary : accentColor.light
      );
    }
  }, [themeSettings]);

  // Handle system theme changes
  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    
    const handleChange = (e: MediaQueryListEvent) => {
      // Only update if there's no user preference stored
      if (!localStorage.getItem("deadpool-theme-settings")) {
        setThemeSettings({
          ...themeSettings,
          mode: e.matches ? "dark" : "light"
        });
      }
    };
    
    mediaQuery.addEventListener("change", handleChange);
    
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, [themeSettings]);

  return (
    <ThemeContext.Provider value={{ 
      theme, 
      accent, 
      themeSettings, 
      toggleTheme, 
      setTheme, 
      setAccent, 
      setThemeSettings 
    }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
