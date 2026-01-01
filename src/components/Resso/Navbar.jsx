import React from 'react';
import { Home, Search, Library, User } from 'lucide-react';
import { motion } from 'framer-motion';
import { useYouTube } from 'context/YouTubeContext';

const Navbar = ({ activeTab = 'home', onTabChange }) => {
  const { setPlayerExpanded } = useYouTube();
  const navItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'search', icon: Search, label: 'Search' },
    { id: 'library', icon: Library, label: 'Library' },
    { id: 'profile', icon: User, label: 'Profile' },
  ];

  return (
    <motion.nav
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      className="fixed bottom-0 left-0 right-0 z-50 bg-gradient-to-t from-black to-[#121212] border-t border-white/10 pb-safe md:hidden"
    >
      <div className="flex justify-around items-center h-16 px-2">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => { setPlayerExpanded(false); onTabChange && onTabChange(item.id); }}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
                isActive ? 'text-white' : 'text-[#b3b3b3] hover:text-white'
              }`}
            >
              <item.icon
                className={`w-6 h-6 transition-transform duration-200 ${
                  isActive ? 'scale-110' : ''
                }`}
                strokeWidth={isActive ? 2.5 : 2}
              />
              <span className="text-[10px] font-medium tracking-wide">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </motion.nav>
  );
};

export default Navbar;
