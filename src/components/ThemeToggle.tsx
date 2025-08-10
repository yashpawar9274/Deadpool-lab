
import React from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";
import { Moon, Sun } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className={`rounded-full transition-all duration-300 transform hover:scale-110 active:scale-95 ${
              theme === "dark" 
                ? "bg-deadpool-black/50 hover:bg-deadpool/20" 
                : "bg-white/50 hover:bg-deadpool/20"
            }`}
          >
            <div className="relative w-5 h-5">
              {theme === "dark" ? (
                <Sun 
                  className="h-5 w-5 text-yellow-400 animate-pulse transition-all duration-300 transform rotate-0 scale-100" 
                />
              ) : (
                <Moon 
                  className="h-5 w-5 text-deadpool-gray transition-all duration-300 transform rotate-0 scale-100" 
                />
              )}
            </div>
            <span className="sr-only">Toggle theme</span>
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          <p>Switch to {theme === "dark" ? "Light" : "Dark"} Mode</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default ThemeToggle;
