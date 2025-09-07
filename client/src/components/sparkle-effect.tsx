import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";

interface Sparkle {
  id: string;
  x: number;
  y: number;
  size: number;
  opacity: number;
  delay: number;
  color: string;
}

interface SparkleEffectProps {
  isActive: boolean;
  intensity?: 'low' | 'medium' | 'high';
  color?: string;
  colors?: string[];
  duration?: number;
  particleCount?: number;
  children?: React.ReactNode;
}

export function SparkleEffect({ 
  isActive, 
  intensity = 'medium', 
  color = '#FFD700', 
  colors,
  duration = 2000, 
  particleCount,
  children = null
}: SparkleEffectProps) {
  const [sparkles, setSparkles] = useState<Sparkle[]>([]);

  const count = particleCount || {
    low: 3,
    medium: 6,
    high: 10
  }[intensity];

  useEffect(() => {
    if (!isActive) {
      setSparkles([]);
      return;
    }

    const generateSparkles = () => {
      const newSparkles: Sparkle[] = [];
      for (let i = 0; i < count; i++) {
        newSparkles.push({
          id: `sparkle-${i}-${Date.now()}`,
          x: Math.random() * 100,
          y: Math.random() * 100,
          size: Math.random() * 8 + 4,
          opacity: Math.random() * 0.5 + 0.5,
          delay: Math.random() * 1000,
          color: colors ? colors[Math.floor(Math.random() * colors.length)] : color,
        });
      }
      setSparkles(newSparkles);
    };

    generateSparkles();
    const interval = setInterval(generateSparkles, duration / 2);

    const timeout = setTimeout(() => {
      setSparkles([]);
      clearInterval(interval);
    }, duration);

    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [isActive, count, duration, colors, color]);

  return (
    <div className="relative inline-block">
      {children}
      {sparkles.map((sparkle) => (
        <div
          key={sparkle.id}
          className="absolute pointer-events-none animate-pulse"
          style={{
            left: `${sparkle.x}%`,
            top: `${sparkle.y}%`,
            transform: 'translate(-50%, -50%)',
            animationDelay: `${sparkle.delay}ms`,
            animationDuration: '1.5s'
          }}
        >
          <Sparkles
            size={sparkle.size}
            style={{
              color: sparkle.color,
              opacity: sparkle.opacity,
              filter: 'drop-shadow(0 0 2px currentColor)'
            }}
            className="animate-spin"
          />
        </div>
      ))}
    </div>
  );
}

// Hook for triggering sparkle effects on intelligent suggestions
export function useSparkleOnSuggestion() {
  const [isSparkleActive, setIsSparkleActive] = useState(false);

  const triggerSparkle = (intensity: 'low' | 'medium' | 'high' = 'medium') => {
    setIsSparkleActive(true);
    setTimeout(() => setIsSparkleActive(false), 100);
  };

  return { isSparkleActive, triggerSparkle };
}