import { useEffect, useState } from "react";

interface ConfettiPiece {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  rotation: number;
  rotationSpeed: number;
}

interface ConfettiBurstProps {
  isActive: boolean;
  duration?: number;
  particleCount?: number;
  colors?: string[];
  origin?: { x: number; y: number };
}

export function ConfettiBurst({ 
  isActive, 
  duration = 3000, 
  particleCount = 50,
  colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'],
  origin = { x: 50, y: 50 }
}: ConfettiBurstProps) {
  const [confetti, setConfetti] = useState<ConfettiPiece[]>([]);

  useEffect(() => {
    if (!isActive) {
      setConfetti([]);
      return;
    }

    const generateConfetti = () => {
      const pieces: ConfettiPiece[] = [];
      for (let i = 0; i < particleCount; i++) {
        const angle = (Math.PI * 2 * i) / particleCount + Math.random() * 0.5;
        const velocity = Math.random() * 8 + 4;
        
        pieces.push({
          id: `confetti-${i}-${Date.now()}`,
          x: origin.x,
          y: origin.y,
          vx: Math.cos(angle) * velocity,
          vy: Math.sin(angle) * velocity - Math.random() * 2,
          color: colors[Math.floor(Math.random() * colors.length)],
          size: Math.random() * 6 + 3,
          rotation: Math.random() * 360,
          rotationSpeed: (Math.random() - 0.5) * 10
        });
      }
      setConfetti(pieces);
    };

    generateConfetti();

    const animationFrame = setInterval(() => {
      setConfetti(prev => 
        prev.map(piece => ({
          ...piece,
          x: piece.x + piece.vx,
          y: piece.y + piece.vy,
          vy: piece.vy + 0.3, // gravity
          vx: piece.vx * 0.99, // air resistance
          rotation: piece.rotation + piece.rotationSpeed
        })).filter(piece => piece.y < 120) // remove pieces that fall off screen
      );
    }, 16);

    const timeout = setTimeout(() => {
      setConfetti([]);
      clearInterval(animationFrame);
    }, duration);

    return () => {
      clearInterval(animationFrame);
      clearTimeout(timeout);
    };
  }, [isActive, duration, particleCount, colors, origin.x, origin.y]);

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {confetti.map((piece) => (
        <div
          key={piece.id}
          className="absolute rounded-sm"
          style={{
            left: `${piece.x}%`,
            top: `${piece.y}%`,
            width: `${piece.size}px`,
            height: `${piece.size}px`,
            backgroundColor: piece.color,
            transform: `rotate(${piece.rotation}deg)`,
            transition: 'transform 0.016s linear'
          }}
        />
      ))}
    </div>
  );
}

// Hook for triggering confetti on writing milestones
export function useConfettiOnMilestone() {
  const [isConfettiActive, setIsConfettiActive] = useState(false);

  const triggerConfetti = () => {
    setIsConfettiActive(true);
    setTimeout(() => setIsConfettiActive(false), 100);
  };

  return { isConfettiActive, triggerConfetti };
}