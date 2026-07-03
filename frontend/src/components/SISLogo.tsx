import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

const SISLogo: React.FC<LogoProps> = ({ className = '', size = 48 }) => {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 512 512" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Main Orbital Swoosh - Thicker and more dynamic */}
      <path 
        d="M60 310C40 260 80 180 180 140C280 100 420 140 450 200C480 260 440 340 340 380C240 420 80 360 60 310Z" 
        stroke="currentColor" 
        strokeWidth="28" 
        strokeLinecap="round"
        className="opacity-100"
      />
      
      {/* Inner Accent Ring */}
      <path 
        d="M100 290C90 250 120 190 200 165C280 140 380 170 400 215C420 260 390 320 310 345C230 370 110 330 100 290Z" 
        stroke="currentColor" 
        strokeWidth="8" 
        strokeDasharray="4 12"
        className="opacity-30"
      />
      
      {/* Text "SIS" - Bold, heavy font */}
      <text 
        x="52%" 
        y="58%" 
        textAnchor="middle" 
        fill="currentColor" 
        style={{ 
          fontFamily: "'Inter', 'system-ui', sans-serif", 
          fontWeight: 950, 
          fontSize: '160px',
          letterSpacing: '-8px'
        }}
      >
        SIS
      </text>
    </svg>
  );
};

export default SISLogo;
