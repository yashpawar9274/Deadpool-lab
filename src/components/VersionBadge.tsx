
import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useTheme } from "@/contexts/ThemeContext";

const VersionBadge = () => {
  const { accent } = useTheme();
  const [showTooltip, setShowTooltip] = useState(false);
  
  const releaseDate = new Date(2025, 4, 23); // May 23, 2025
  const today = new Date();
  const timeSinceRelease = Math.floor((today.getTime() - releaseDate.getTime()) / (1000 * 60 * 60 * 24));
  
  return (
    <TooltipProvider>
      <Tooltip open={showTooltip} onOpenChange={setShowTooltip}>
        <TooltipTrigger asChild>
          <Badge 
            className="cursor-pointer animate-pulse-deadpool"
            style={{ backgroundColor: `var(--accent-color-primary)` }}
            onClick={() => setShowTooltip(!showTooltip)}
          >
            v3.0
          </Badge>
        </TooltipTrigger>
        <TooltipContent>
          <div className="text-sm">
            <p className="font-bold mb-1">Deadpool LAB 3.0</p>
            <p>Released: May 23, 2025</p>
            <p>{timeSinceRelease} days since release</p>
            <p className="italic mt-1">Multiple themes, new features!</p>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default VersionBadge;
