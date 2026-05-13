import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Sparkles, Star } from 'lucide-react';
import Markdown from 'react-markdown';

export interface FinnMascotProps {
  expression?: "happy" | "excited" | "thinking" | "worried" | "celebrating";
  size?: number;
  message?: string;
  animate?: boolean;
  className?: string;
  hideBubble?: boolean;
}

export function FinnMascot({
  expression = "happy",
  size = 64,
  message,
  animate = true,
  className = "",
  hideBubble = false,
}: FinnMascotProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [pupilOffset, setPupilOffset] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      
      const dx = e.clientX - centerX;
      const dy = e.clientY - centerY;
      
      const angle = Math.atan2(dy, dx);
      const distance = Math.min(Math.sqrt(dx * dx + dy * dy) / 10, 2); // max offset 2
      
      setPupilOffset({
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const getEyebrows = () => {
    switch (expression) {
      case "excited":
      case "celebrating":
        return (
          <>
            <path d="M 34 40 Q 42 34 50 40" stroke="hsl(30 80% 20%)" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M 70 40 Q 78 34 86 40" stroke="hsl(30 80% 20%)" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </>
        );
      case "thinking":
        return (
          <>
            <path d="M 34 44 Q 42 40 50 44" stroke="hsl(30 80% 20%)" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M 70 40 Q 78 34 86 40" stroke="hsl(30 80% 20%)" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </>
        );
      case "worried":
        return (
          <>
            <path d="M 34 40 Q 42 46 50 46" stroke="hsl(30 80% 20%)" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M 70 46 Q 78 46 86 40" stroke="hsl(30 80% 20%)" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </>
        );
      case "happy":
      default:
        return (
          <>
            <path d="M 34 44 Q 42 40 50 44" stroke="hsl(30 80% 20%)" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <path d="M 70 44 Q 78 40 86 44" stroke="hsl(30 80% 20%)" strokeWidth="3.5" strokeLinecap="round" fill="none" />
          </>
        );
    }
  };

  const getMouth = () => {
    switch (expression) {
      case "excited":
      case "celebrating":
        return (
          <g>
            <path d="M 46 72 Q 60 80 74 72" fill="white" />
            <path d="M 42 70 Q 60 86 78 70" stroke="hsl(30 80% 20%)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </g>
        );
      case "thinking":
        return <path d="M 46 74 Q 58 72 72 76" stroke="hsl(30 80% 20%)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />;
      case "worried":
        return <path d="M 44 76 Q 60 70 76 76" stroke="hsl(30 80% 20%)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />;
      case "happy":
      default:
        return <path d="M 44 72 Q 60 82 76 72" stroke="hsl(30 80% 20%)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />;
    }
  };

  const showCheeks = expression === "happy" || expression === "excited" || expression === "celebrating";
  const cheekOpacity = showCheeks ? 0.35 : (expression === "thinking" ? 0.15 : 0);

  const isExcited = expression === "excited" || expression === "celebrating";

  return (
    <div 
      ref={containerRef}
      className={`relative flex flex-col items-center justify-center gap-2 ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Speech Bubble */}
      {message && !hideBubble && (
        <div className="relative max-w-[200px] animate-pop-in">
          <div className="bg-white border border-primary/20 rounded-2xl shadow-sm px-3.5 py-2.5 text-sm font-medium text-foreground leading-snug text-center">
            <div className="markdown-body my-[-1em]">
              <Markdown components={{ p: ({node, ...props}) => <span {...props} /> }}>{message}</Markdown>
            </div>
          </div>
          {/* Tail */}
          <div className="absolute -bottom-[7px] left-1/2 -translate-x-1/2 w-0 h-0
            border-l-[7px] border-r-[7px] border-t-[7px]
            border-l-transparent border-r-transparent border-t-white
            drop-shadow-[0_1px_0px_rgba(59,130,246,0.2)]" />
        </div>
      )}

      {/* Mascot Container */}
      <motion.div
        className={`relative ${animate ? 'animate-float' : ''} ${isHovered ? 'animate-[wiggle_0.5s_ease-in-out]' : ''}`}
        style={{ width: size, height: size }}
        initial={isExcited ? { scale: 0.8, y: 20 } : false}
        animate={isExcited ? { scale: 1, y: 0 } : false}
        transition={{ type: "spring", stiffness: 300, damping: 15 }}
      >
        {/* Particles for excited/celebrating */}
        {expression === "excited" && (
          <>
            <motion.div animate={{ opacity: [0, 1, 0], scale: [0.5, 1, 0.5], y: [0, -10, -20] }} transition={{ repeat: Infinity, duration: 2 }} className="absolute -top-2 -left-2 text-yellow-400 z-10"><Sparkles size={size * 0.25} /></motion.div>
            <motion.div animate={{ opacity: [0, 1, 0], scale: [0.5, 1, 0.5], y: [0, -15, -30] }} transition={{ repeat: Infinity, duration: 3, delay: 0.5 }} className="absolute top-4 -right-4 text-primary"><Star size={size * 0.2} fill="currentColor" /></motion.div>
            <motion.div animate={{ opacity: [0, 1, 0], scale: [0.5, 1, 0.5], y: [0, -5, -15] }} transition={{ repeat: Infinity, duration: 2.5, delay: 1 }} className="absolute bottom-4 -left-4 text-yellow-500"><Star size={size * 0.15} fill="currentColor" /></motion.div>
          </>
        )}

        {/* Confetti and Arms for celebrating */}
        {expression === "celebrating" && (
          <>
            {[...Array(8)].map((_, i) => {
              const colors = ['bg-blue-400', 'bg-yellow-400', 'bg-green-400', 'bg-pink-400'];
              return (
                <motion.div
                  key={i}
                  className={`absolute w-2 h-3 rounded-sm z-10 ${colors[i % 4]}`}
                  initial={{ x: size / 2, y: size / 2, opacity: 1, scale: 0 }}
                  animate={{ 
                    x: size / 2 + (Math.random() - 0.5) * size * 2.5, 
                    y: size / 2 + (Math.random() - 0.5) * size * 2.5 - size * 0.5,
                    opacity: [1, 1, 0],
                    rotate: Math.random() * 360,
                    scale: [0, 1, 1]
                  }}
                  transition={{ repeat: Infinity, duration: 1.5 + Math.random(), delay: Math.random() }}
                />
              );
            })}
            {/* Arms */}
            <svg className="absolute inset-0 w-full h-full overflow-visible z-0" viewBox="0 0 120 120">
              <path d="M 20 60 Q 0 40 10 20" stroke="hsl(43, 96%, 62%)" strokeWidth="8" strokeLinecap="round" fill="none" />
              <path d="M 100 60 Q 120 40 110 20" stroke="hsl(43, 96%, 62%)" strokeWidth="8" strokeLinecap="round" fill="none" />
            </svg>
          </>
        )}

        <svg viewBox="0 0 120 120" className="w-full h-full relative z-10 drop-shadow-md">
          {/* Shadow */}
          <ellipse cx="60" cy="112" rx="28" ry="6" fill="hsl(180 60% 15%)" opacity={isHovered ? 0.25 : 0.15} className="transition-opacity duration-300" />

          {/* Coin Body */}
          {/* Outer Rim */}
          <circle cx="60" cy="60" r="50" fill="url(#rim-grad)" />
          <circle cx="60" cy="60" r="49.5" stroke="white" strokeWidth="1" fill="none" opacity="0.4" />
          {/* Ridges */}
          <circle cx="60" cy="60" r="48" stroke="url(#gold-grad)" strokeWidth="4" strokeDasharray="3 4" fill="none" />
          {/* Inner Rim */}
          <circle cx="60" cy="60" r="46" fill="url(#gold-grad)" />
          <circle cx="60" cy="60" r="46.5" stroke="#4D2E00" strokeWidth="0.5" fill="none" opacity="0.5" />
          
          {/* Coin Text around the rim */}
          <text fontSize="7" fontWeight="900" fill="#B36B00" opacity="0.6" letterSpacing="1.5">
            <textPath href="#coin-text-path" startOffset="50%" textAnchor="middle">
              • AMAN COIN • IN FINN WE TRUST •
            </textPath>
          </text>

          {/* Face */}
          <circle cx="60" cy="60" r="38" fill="url(#face-grad)" />

          {/* Inner Shadow / Bevel for Face */}
          <circle cx="60" cy="60" r="38" stroke="#995C00" strokeWidth="1.5" fill="none" opacity="0.6" />
          <circle cx="60" cy="60" r="37.5" stroke="#FFF1A0" strokeWidth="1" fill="none" opacity="0.8" />

          {/* Faint Currency Symbol */}
          <text x="60" y="86" fontFamily="serif" fontSize="76" fontWeight="bold" fill="#B36B00" opacity="0.12" textAnchor="middle">$</text>

          {/* Details / Realism */}
          {/* Top-left shine */}
          <ellipse cx="35" cy="25" rx="22" ry="10" fill="white" opacity="0.4" transform="rotate(-35 35 25)" />
          {/* Bottom-right reflection */}
          <path d="M 85 85 A 35 35 0 0 0 95 60 A 35 35 0 0 1 80 95 Z" fill="#FFF1A0" opacity="0.3" />
          <circle cx="80" cy="85" r="4" fill="white" opacity="0.2" />
          
          {/* Inner Engraving */}
          <circle cx="60" cy="60" r="34" stroke="#B36B00" strokeWidth="1" strokeDasharray="1 4" fill="none" opacity="0.4" />
          <circle cx="60" cy="60" r="34.5" stroke="white" strokeWidth="1" strokeDasharray="1 4" fill="none" opacity="0.5" />

          {/* Cheeks */}
          <circle cx="30" cy="62" r="7" fill="hsl(10 90% 70%)" opacity={cheekOpacity} className="transition-opacity duration-300" />
          <circle cx="90" cy="62" r="7" fill="hsl(10 90% 70%)" opacity={cheekOpacity} className="transition-opacity duration-300" />

          {/* Nose */}
          <ellipse cx="60" cy="62" rx="2.5" ry="1.8" fill="hsl(32 70% 40%)" opacity="0.4" />

          {/* Eyebrows */}
          {getEyebrows()}

          {/* Mouth */}
          {getMouth()}

          {/* Eyes */}
          <g className="animate-[blink_4s_infinite]">
            {/* Left Eye */}
            <g transform="translate(42, 50)">
              <circle cx="0" cy="0" r="7" fill="white" stroke="hsl(30 80% 20%)" strokeWidth="0.5" />
              <circle cx={pupilOffset.x} cy={pupilOffset.y} r="5" fill="hsl(180 80% 25%)" />
              <circle cx={pupilOffset.x} cy={pupilOffset.y} r="3.2" fill="hsl(180 90% 10%)" />
              <circle cx={pupilOffset.x + 1.6} cy={pupilOffset.y - 1.6} r="1.6" fill="white" />
              <circle cx={pupilOffset.x - 1.5} cy={pupilOffset.y + 1.5} r="0.9" fill="white" />
              {/* Eyelashes */}
              <path d="M -6 -4 Q -4 -7 0 -7" stroke="hsl(30 80% 20%)" strokeWidth="1" fill="none" />
              <path d="M 6 -4 Q 4 -7 0 -7" stroke="hsl(30 80% 20%)" strokeWidth="1" fill="none" />
            </g>

            {/* Right Eye */}
            <g transform="translate(78, 50)">
              <circle cx="0" cy="0" r="7" fill="white" stroke="hsl(30 80% 20%)" strokeWidth="0.5" />
              <circle cx={pupilOffset.x} cy={pupilOffset.y} r="5" fill="hsl(180 80% 25%)" />
              <circle cx={pupilOffset.x} cy={pupilOffset.y} r="3.2" fill="hsl(180 90% 10%)" />
              <circle cx={pupilOffset.x + 1.6} cy={pupilOffset.y - 1.6} r="1.6" fill="white" />
              <circle cx={pupilOffset.x - 1.5} cy={pupilOffset.y + 1.5} r="0.9" fill="white" />
              {/* Eyelashes */}
              <path d="M -6 -4 Q -4 -7 0 -7" stroke="hsl(30 80% 20%)" strokeWidth="1" fill="none" />
              <path d="M 6 -4 Q 4 -7 0 -7" stroke="hsl(30 80% 20%)" strokeWidth="1" fill="none" />
            </g>
          </g>

          <defs>
            <linearGradient id="gold-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFF1A0" />
              <stop offset="20%" stopColor="#FFD633" />
              <stop offset="50%" stopColor="#F5B700" />
              <stop offset="80%" stopColor="#D08C00" />
              <stop offset="100%" stopColor="#995C00" />
            </linearGradient>
            <linearGradient id="rim-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D08C00" />
              <stop offset="30%" stopColor="#F5B700" />
              <stop offset="70%" stopColor="#995C00" />
              <stop offset="100%" stopColor="#4D2E00" />
            </linearGradient>
            <linearGradient id="face-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFEA80" />
              <stop offset="50%" stopColor="#FFD633" />
              <stop offset="100%" stopColor="#E6A800" />
            </linearGradient>
            <path id="coin-text-path" d="M 18,60 A 42,42 0 1,1 102,60 A 42,42 0 1,1 18,60" />
          </defs>
        </svg>
      </motion.div>
    </div>
  );
}
