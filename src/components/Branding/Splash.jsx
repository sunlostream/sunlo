import React, { useEffect } from 'react';
import { motion } from 'framer-motion';

const SunloLogo = ({ animated = false }) => {
  // Animation for the "S" icon (String pluck / Musical vibration)
  const iconVariants = {
    hidden: { pathLength: 0, opacity: 0, scale: 0.9 },
    visible: { 
      pathLength: 1, 
      opacity: 1, 
      scale: 1,
      transition: { 
        duration: 1.2, 
        ease: "easeInOut" 
      } 
    },
    hover: {
      scale: [1, 1.1, 0.95, 1.05, 1], // Elastic vibration
      transition: {
        duration: 0.6,
        ease: "easeInOut"
      }
    }
  };

  // Animation for the "SUNLO" text (Smooth fade + slide)
  const textVariants = {
    hidden: { opacity: 0, x: -10 },
    visible: { 
      opacity: 1, 
      x: 0,
      transition: { 
        delay: 0.8, 
        duration: 0.8,
        ease: "easeOut" 
      } 
    }
  };

  return (
    <svg 
      viewBox="0 0 140 40" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      className="w-full h-full overflow-visible"
    >
      {/* The "S" Icon - Stylized, Straight, Musical */}
      <motion.path
        d="M24 10 C 24 4, 12 4, 12 12 C 12 20, 28 20, 28 28 C 28 36, 16 36, 16 30"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={animated ? "hidden" : "visible"}
        animate={animated ? ["visible", "hover"] : "visible"}
        variants={iconVariants}
      />
      
      {/* "SUNLO" Text - Clean, Professional Typography */}
      <motion.text
        x="42"
        y="28"
        fill="white"
        fontSize="22"
        fontFamily="'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
        fontWeight="700"
        letterSpacing="2"
        initial={animated ? "hidden" : "visible"}
        animate="visible"
        variants={animated ? textVariants : {}}
        style={{ userSelect: 'none' }}
      >
        SUNLO
      </motion.text>
    </svg>
  );
};

const Splash = ({ onComplete }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete && onComplete();
    }, 2800); // Slightly longer for the premium feel
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
    >
      <div className="w-64 h-auto">
        <SunloLogo animated={true} />
      </div>
    </motion.div>
  );
};

export { SunloLogo, Splash };
