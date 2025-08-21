import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sun, Moon, Stars, Sparkles } from 'lucide-react';
import { useTheme } from './theme-provider';

export function PlayfulThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [isToggling, setIsToggling] = useState(false);
  const [sparkles, setSparkles] = useState<Array<{ id: number; x: number; y: number }>>([]);

  const isDark = theme === 'dark';

  const handleToggle = () => {
    setIsToggling(true);
    
    // Create sparkle effects
    const newSparkles = Array.from({ length: 6 }, (_, i) => ({
      id: Date.now() + i,
      x: Math.random() * 60 - 30,
      y: Math.random() * 60 - 30
    }));
    setSparkles(newSparkles);
    
    // Toggle theme
    setTheme(isDark ? 'light' : 'dark');
    
    // Reset animation states
    setTimeout(() => {
      setIsToggling(false);
      setSparkles([]);
    }, 1000);
  };

  return (
    <div className="relative">
      <motion.button
        onClick={handleToggle}
        className="relative w-16 h-8 rounded-full bg-gradient-to-r from-blue-400 to-purple-500 dark:from-purple-600 dark:to-blue-800 p-1 cursor-pointer shadow-lg hover:shadow-xl transition-shadow duration-300"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {/* Toggle Track */}
        <motion.div
          className="w-full h-full rounded-full relative overflow-hidden"
          animate={{
            background: isDark 
              ? "linear-gradient(45deg, #1e1b4b, #312e81)" 
              : "linear-gradient(45deg, #dbeafe, #bfdbfe)"
          }}
          transition={{ duration: 0.5 }}
        >
          {/* Background Stars for Dark Mode */}
          <AnimatePresence>
            {isDark && (
              <>
                {[...Array(8)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 0.6, scale: 1 }}
                    exit={{ opacity: 0, scale: 0 }}
                    className="absolute w-1 h-1 bg-white rounded-full"
                    style={{
                      left: `${20 + i * 8}%`,
                      top: `${20 + (i % 2) * 40}%`
                    }}
                    transition={{
                      delay: i * 0.1,
                      duration: 0.3
                    }}
                  />
                ))}
              </>
            )}
          </AnimatePresence>

          {/* Background Clouds for Light Mode */}
          <AnimatePresence>
            {!isDark && (
              <>
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 0.3, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="absolute w-3 h-2 bg-white rounded-full top-1 left-2"
                  transition={{ duration: 0.4 }}
                />
                <motion.div
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 0.2, x: 0 }}
                  exit={{ opacity: 0, x: 15 }}
                  className="absolute w-2 h-1 bg-white rounded-full top-4 right-3"
                  transition={{ duration: 0.4, delay: 0.1 }}
                />
              </>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Toggle Handle */}
        <motion.div
          className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-md flex items-center justify-center"
          animate={{
            x: isDark ? 32 : 4,
            rotate: isToggling ? 360 : 0
          }}
          transition={{
            x: { type: "spring", stiffness: 500, damping: 30 },
            rotate: { duration: 0.6, ease: "easeInOut" }
          }}
        >
          <AnimatePresence mode="wait">
            {isDark ? (
              <motion.div
                key="moon"
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 180 }}
                transition={{ duration: 0.3 }}
              >
                <Moon className="w-4 h-4 text-purple-600" />
              </motion.div>
            ) : (
              <motion.div
                key="sun"
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 180 }}
                transition={{ duration: 0.3 }}
              >
                <Sun className="w-4 h-4 text-yellow-500" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.button>

      {/* Sparkle Effects */}
      <AnimatePresence>
        {sparkles.map(sparkle => (
          <motion.div
            key={sparkle.id}
            initial={{ 
              opacity: 0, 
              scale: 0,
              x: sparkle.x,
              y: sparkle.y
            }}
            animate={{ 
              opacity: [0, 1, 0], 
              scale: [0, 1, 0],
              rotate: 180
            }}
            exit={{ opacity: 0, scale: 0 }}
            transition={{ duration: 0.8 }}
            className="absolute top-1/2 left-1/2 pointer-events-none"
            style={{
              transform: `translate(-50%, -50%) translate(${sparkle.x}px, ${sparkle.y}px)`
            }}
          >
            <Sparkles className="w-3 h-3 text-yellow-400" />
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Toggle State Label */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-xs font-medium text-gray-600 dark:text-gray-400"
      >
        {isDark ? '🌙 Dark' : '☀️ Light'}
      </motion.div>
    </div>
  );
}

// Alternative compact version for headers/navbars
export function CompactThemeToggle() {
  const { theme, setTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <motion.button
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className="p-2 rounded-full bg-white/10 dark:bg-white/10 backdrop-blur-sm hover:bg-white/20 dark:hover:bg-white/20 transition-colors"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
    >
      <AnimatePresence mode="wait">
        {isDark ? (
          <motion.div
            key="sun"
            initial={{ rotate: -90, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
            exit={{ rotate: 90, scale: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Sun className="w-5 h-5 text-yellow-400" />
          </motion.div>
        ) : (
          <motion.div
            key="moon"
            initial={{ rotate: 90, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
            exit={{ rotate: -90, scale: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Moon className="w-5 h-5 text-purple-300" />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
}