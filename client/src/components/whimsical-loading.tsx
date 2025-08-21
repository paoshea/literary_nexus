import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Feather, Stars, Heart, Coffee, Lightbulb, Sparkles } from 'lucide-react';

interface WhimsicalLoadingProps {
  type?: 'books' | 'writing' | 'reading' | 'thinking' | 'magic';
  message?: string;
  size?: 'small' | 'medium' | 'large';
}

const loadingMessages = {
  books: [
    "Organizing your literary universe...",
    "Dusting off the digital shelves...",
    "Brewing some book magic...",
    "Gathering stories from around the world..."
  ],
  writing: [
    "Sharpening digital quills...",
    "Inspiring the muses...",
    "Warming up the creative engines...",
    "Preparing your writing sanctuary..."
  ],
  reading: [
    "Opening magical portals to new worlds...",
    "Preparing cozy reading nooks...",
    "Lighting candles for ambiance...",
    "Turning pages in the cloud..."
  ],
  thinking: [
    "AI neurons are sparkling...",
    "Deep thoughts in progress...",
    "Consulting the digital oracle...",
    "Brewing intelligent insights..."
  ],
  magic: [
    "Sprinkling digital fairy dust...",
    "Casting productivity spells...",
    "Summoning creative energy...",
    "Weaving dreams into reality..."
  ]
};

export function WhimsicalLoading({ 
  type = 'books', 
  message, 
  size = 'medium' 
}: WhimsicalLoadingProps) {
  const messages = loadingMessages[type];
  const randomMessage = message || messages[Math.floor(Math.random() * messages.length)];

  const sizeClasses = {
    small: { container: 'w-32 h-32', icon: 'w-8 h-8', text: 'text-sm' },
    medium: { container: 'w-48 h-48', icon: 'w-12 h-12', text: 'text-base' },
    large: { container: 'w-64 h-64', icon: 'w-16 h-16', text: 'text-lg' }
  };

  const currentSize = sizeClasses[size];

  const getMainIcon = () => {
    switch (type) {
      case 'books': return BookOpen;
      case 'writing': return Feather;
      case 'reading': return BookOpen;
      case 'thinking': return Lightbulb;
      case 'magic': return Sparkles;
      default: return BookOpen;
    }
  };

  const MainIcon = getMainIcon();

  return (
    <div className="flex flex-col items-center justify-center min-h-[200px] p-8">
      {/* Main Loading Animation */}
      <div className={`relative ${currentSize.container} mb-6`}>
        {/* Background Magic Circle */}
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-dashed border-blue-300 dark:border-blue-600"
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        />

        {/* Floating Particles */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 rounded-full bg-gradient-to-r from-purple-400 to-blue-400"
            style={{
              left: `${20 + (i * 60 / 6)}%`,
              top: `${20 + (i % 2) * 60}%`
            }}
            animate={{
              y: [-10, 10, -10],
              opacity: [0.3, 1, 0.3],
              scale: [0.8, 1.2, 0.8]
            }}
            transition={{
              duration: 2 + i * 0.3,
              repeat: Infinity,
              delay: i * 0.2
            }}
          />
        ))}

        {/* Central Icon */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          animate={{
            scale: [1, 1.1, 1],
            rotate: [0, 5, -5, 0]
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <div className="relative">
            <motion.div
              className={`${currentSize.icon} text-blue-600 dark:text-blue-400`}
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
            >
              <MainIcon className="w-full h-full" />
            </motion.div>
            
            {/* Sparkle Effect */}
            {[...Array(4)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 bg-yellow-400 rounded-full"
                style={{
                  left: `${-20 + i * 15}px`,
                  top: `${-20 + (i % 2) * 15}px`
                }}
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0, 1, 0]
                }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  delay: i * 0.3
                }}
              />
            ))}
          </div>
        </motion.div>

        {/* Orbiting Icons */}
        {type === 'books' && (
          <>
            <motion.div
              className="absolute w-6 h-6 text-purple-500"
              style={{ left: '10%', top: '30%' }}
              animate={{ rotate: 360 }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            >
              <Heart className="w-full h-full" />
            </motion.div>
            <motion.div
              className="absolute w-5 h-5 text-green-500"
              style={{ right: '15%', bottom: '25%' }}
              animate={{ rotate: -360 }}
              transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
            >
              <Stars className="w-full h-full" />
            </motion.div>
          </>
        )}

        {type === 'writing' && (
          <>
            <motion.div
              className="absolute w-5 h-5 text-amber-500"
              style={{ left: '15%', top: '20%' }}
              animate={{ 
                rotate: 360,
                y: [-5, 5, -5]
              }}
              transition={{ 
                rotate: { duration: 8, repeat: Infinity, ease: "linear" },
                y: { duration: 2, repeat: Infinity }
              }}
            >
              <Coffee className="w-full h-full" />
            </motion.div>
          </>
        )}
      </div>

      {/* Loading Message */}
      <motion.div
        className="text-center max-w-xs"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <motion.h3
          className={`font-medium text-gray-700 dark:text-gray-300 mb-2 ${currentSize.text}`}
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          {randomMessage}
        </motion.h3>
        
        {/* Loading Dots */}
        <div className="flex justify-center space-x-1">
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="w-2 h-2 bg-blue-500 rounded-full"
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.5, 1, 0.5]
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.2
              }}
            />
          ))}
        </div>
      </motion.div>
    </div>
  );
}

// Inline loading spinner for buttons and small spaces
export function InlineWhimsicalLoader({ 
  size = 16,
  color = "currentColor" 
}: { 
  size?: number;
  color?: string;
}) {
  return (
    <motion.div
      className="inline-flex items-center"
      style={{ width: size, height: size }}
    >
      <motion.div
        className="relative"
        style={{ width: size, height: size }}
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
      >
        <BookOpen 
          className="w-full h-full" 
          style={{ color }}
        />
        <motion.div
          className="absolute -top-1 -right-1 w-1 h-1 rounded-full"
          style={{ backgroundColor: color }}
          animate={{
            scale: [0, 1, 0],
            opacity: [0, 1, 0]
          }}
          transition={{
            duration: 1,
            repeat: Infinity,
            delay: 0.5
          }}
        />
      </motion.div>
    </motion.div>
  );
}

// Page transition loading overlay
export function PageTransitionLoader() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm flex items-center justify-center z-50"
    >
      <WhimsicalLoading type="magic" size="large" />
    </motion.div>
  );
}