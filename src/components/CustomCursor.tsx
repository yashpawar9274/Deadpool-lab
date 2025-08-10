
import React, { useEffect, useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';

const CustomCursor: React.FC = () => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const { theme } = useTheme();

  useEffect(() => {
    const updatePosition = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
      setIsVisible(true);
    };

    const handleMouseEnter = () => setIsHovering(true);
    const handleMouseLeave = () => setIsHovering(false);
    const handleMouseOut = () => setIsVisible(false);

    document.addEventListener('mousemove', updatePosition);
    document.addEventListener('mouseout', handleMouseOut);

    // Add hover listeners to interactive elements
    const interactiveElements = document.querySelectorAll('button, a, [role="button"], .cursor-pointer');
    
    interactiveElements.forEach(el => {
      el.addEventListener('mouseenter', handleMouseEnter);
      el.addEventListener('mouseleave', handleMouseLeave);
    });

    return () => {
      document.removeEventListener('mousemove', updatePosition);
      document.removeEventListener('mouseout', handleMouseOut);
      
      interactiveElements.forEach(el => {
        el.removeEventListener('mouseenter', handleMouseEnter);
        el.removeEventListener('mouseleave', handleMouseLeave);
      });
    };
  }, []);

  if (!isVisible) return null;

  return (
    <>
      {/* Main cursor */}
      <div
        className="fixed pointer-events-none z-50 transition-all duration-150 ease-out"
        style={{
          left: position.x - 10,
          top: position.y - 10,
          transform: `scale(${isHovering ? 1.5 : 1})`,
        }}
      >
        <div 
          className="w-5 h-5 rounded-full border-2 transition-all duration-150"
          style={{
            borderColor: isHovering ? 'var(--accent-color-light)' : 'var(--accent-color-primary)',
            backgroundColor: isHovering ? 'var(--accent-color-primary)' : 'transparent',
          }}
        />
      </div>
      
      {/* Trail cursor */}
      <div
        className="fixed pointer-events-none z-40 transition-all duration-300 ease-out"
        style={{
          left: position.x - 2,
          top: position.y - 2,
          transform: `scale(${isHovering ? 0.8 : 1})`,
        }}
      >
        <div 
          className="w-1 h-1 rounded-full transition-all duration-300"
          style={{
            backgroundColor: 'var(--accent-color-secondary)',
            opacity: 0.6,
          }}
        />
      </div>
    </>
  );
};

export default CustomCursor;
