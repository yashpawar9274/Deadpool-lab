
import React from "react";
import { useTheme, accentColors } from "@/contexts/ThemeContext";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Palette } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const ThemeSelector = () => {
  const { accent, setAccent } = useTheme();
  
  const accentOptions = [
    { id: "classic", name: "Classic Red", color: accentColors.classic.primary },
    { id: "bloodpool", name: "Blood Pool", color: accentColors.bloodpool.primary },
    { id: "xforce", name: "X-Force", color: accentColors.xforce.primary },
    { id: "deadpool3", name: "Deadpool 3", color: accentColors.deadpool3.primary },
  ];

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full bg-white/50 dark:bg-deadpool-black/50 hover:bg-deadpool/20"
              >
                <div 
                  className="h-5 w-5 rounded-full border-2 border-current" 
                  style={{ backgroundColor: accentColors[accent].primary }}
                />
                <span className="sr-only">Change accent color</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {accentOptions.map((option) => (
                <DropdownMenuItem 
                  key={option.id} 
                  onClick={() => setAccent(option.id as any)}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <div 
                    className="h-4 w-4 rounded-full border border-gray-300 dark:border-gray-600"
                    style={{ backgroundColor: option.color }}
                  />
                  <span>{option.name}</span>
                  {accent === option.id && (
                    <span className="ml-auto">✓</span>
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </TooltipTrigger>
        <TooltipContent>
          <p>Change theme accent</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default ThemeSelector;
