import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Ripple effect component for button interactions
export function RippleEffect({ 
  children, 
  className = "",
  disabled = false 
}: { 
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}) {
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>([]);

  const createRipple = (event: React.MouseEvent<HTMLElement>) => {
    if (disabled) return;
    
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    const newRipple = {
      id: Date.now(),
      x,
      y
    };
    
    setRipples(prev => [...prev, newRipple]);
    
    // Remove ripple after animation
    setTimeout(() => {
      setRipples(prev => prev.filter(ripple => ripple.id !== newRipple.id));
    }, 600);
  };

  return (
    <div 
      className={`relative overflow-hidden ${className}`}
      onMouseDown={createRipple}
    >
      {children}
      <AnimatePresence>
        {ripples.map(ripple => (
          <motion.div
            key={ripple.id}
            className="absolute rounded-full bg-white/30 pointer-events-none"
            style={{
              left: ripple.x - 10,
              top: ripple.y - 10,
              width: 20,
              height: 20,
            }}
            initial={{ scale: 0, opacity: 1 }}
            animate={{ scale: 4, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

// Enhanced button with micro-interactions
export function InteractiveButton({
  children,
  className = "",
  variant = "default",
  size = "medium",
  disabled = false,
  loading = false,
  ...props
}: {
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "outline" | "ghost" | "destructive";
  size?: "small" | "medium" | "large";
  disabled?: boolean;
  loading?: boolean;
  [key: string]: any;
}) {
  const [isPressed, setIsPressed] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const baseClasses = "relative inline-flex items-center justify-center font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";
  
  const variantClasses = {
    default: "bg-primary text-primary-foreground hover:bg-primary/90",
    outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
    ghost: "hover:bg-accent hover:text-accent-foreground",
    destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90"
  };

  const sizeClasses = {
    small: "h-8 px-3 text-sm rounded-md",
    medium: "h-10 px-4 py-2 rounded-md",
    large: "h-12 px-6 py-3 text-lg rounded-lg"
  };

  return (
    <RippleEffect disabled={disabled || loading}>
      <motion.button
        className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
        disabled={disabled || loading}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onMouseDown={() => setIsPressed(true)}
        onMouseUp={() => setIsPressed(false)}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        animate={{
          boxShadow: isHovered 
            ? "0 10px 25px rgba(0, 0, 0, 0.1)" 
            : "0 2px 8px rgba(0, 0, 0, 0.05)"
        }}
        {...props}
      >
        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
            </motion.div>
          )}
        </AnimatePresence>
        <motion.span
          animate={{ opacity: loading ? 0 : 1 }}
          className="flex items-center gap-2"
        >
          {children}
        </motion.span>
      </motion.button>
    </RippleEffect>
  );
}

// Floating action feedback
export function FloatingFeedback({ 
  message, 
  type = "success",
  duration = 3000,
  onClose
}: {
  message: string;
  type?: "success" | "error" | "info" | "warning";
  duration?: number;
  onClose?: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose?.();
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const typeStyles = {
    success: "bg-green-500 text-white",
    error: "bg-red-500 text-white",
    info: "bg-blue-500 text-white",
    warning: "bg-yellow-500 text-black"
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -50, scale: 0.8 }}
      className={`fixed bottom-4 right-4 px-4 py-2 rounded-lg shadow-lg z-50 ${typeStyles[type]}`}
    >
      {message}
    </motion.div>
  );
}

// Enhanced hover effects for cards
export function HoverCard({ 
  children, 
  className = "",
  hoverScale = 1.02,
  ...props 
}: {
  children: React.ReactNode;
  className?: string;
  hoverScale?: number;
  [key: string]: any;
}) {
  return (
    <motion.div
      className={`cursor-pointer ${className}`}
      whileHover={{ 
        scale: hoverScale,
        boxShadow: "0 20px 40px rgba(0, 0, 0, 0.1)"
      }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      {...props}
    >
      {children}
    </motion.div>
  );
}