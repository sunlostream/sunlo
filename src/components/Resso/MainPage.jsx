import React, { useEffect, useState } from 'react';
import SearchBar from './SearchBar';
import Navbar from './Navbar';
import CategoryFilter from './CategoryFilter';
import UnifiedPlayerBar from './UnifiedPlayerBar';
import { useYouTube } from 'context/YouTubeContext';
import YouTubeView from '../YouTube/YouTubeView';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Settings, Clock, Loader2, Download } from 'lucide-react';
import { SunloLogo } from '../Branding/Splash';

const MainPage = () => {
  const { homeVideos, searchResults, searchHomeVideos, trending, searchVideos, isLoading, recommendedVideos, rebuildRecommendations } = useYouTube();
  const [activeTab, setActiveTab] = useState('home');
  const [activeCategory, setActiveCategory] = useState('All');

  // Initial load
  useEffect(() => {
    if (homeVideos.length === 0) {
      trending();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    rebuildRecommendations && rebuildRecommendations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [homeVideos.length]);

  const handleCategorySelect = (category) => {
    setActiveCategory(category);
    searchHomeVideos(category);
  };

  const handleGenreClick = (genre) => {
    searchVideos(genre);
  };

  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const isAndroidApp = navigator.userAgent.includes("SunloAndroidApp");

  // No player expansion hook in reverted state

  return (
    <div className="relative min-h-[100dvh] bg-[#121212] text-white pb-40 md:pb-32 overflow-x-hidden font-sans">
      
      {/* Background Gradient */}
      <div className="fixed top-0 left-0 right-0 h-64 bg-gradient-to-b from-indigo-900/40 to-[#121212] pointer-events-none z-0" />

      {/* Top Header (Desktop / Mobile) */}
      <header className="sticky top-0 z-30 px-4 py-4 flex justify-between items-center bg-[#121212]/90 backdrop-blur-md">
        <div className="flex items-center gap-3">
           {/* Unified Logo Component (Icon + Text) */}
           <div className="h-8 w-auto">
             <SunloLogo animated={false} />
           </div>
        </div>
        
        <div className="flex items-center gap-4">
           {/* APK Download Button - Hidden in Android App */}
           {!isAndroidApp && (
             <a 
               href="https://github.com/sunlostream/sunlo/releases/download/v1.1.1/sunlo-v1.1.1.apk"
               target="_blank"
               rel="noopener noreferrer"
               title="Download Sunlo Android App (APK)"
               className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 hover:scale-105 hover:shadow-indigo-500/50 hover:shadow-lg text-white rounded-full text-xs font-bold transition-all duration-300 animate-pulse-slow"
             >
               <Download size={16} />
               <span>Download APK</span>
             </a>
           )}
           
           <button className="p-2 hover:bg-white/10 rounded-full transition"><Bell size={20} /></button>
           <button className="p-2 hover:bg-white/10 rounded-full transition"><Settings size={20} /></button>
        </div>
      </header>

      {/* Content Area */}
      <main className="relative z-10 px-0 md:px-8 max-w-7xl mx-auto">
        <AnimatePresence mode="wait">
          
          {/* HOME TAB */}
          {activeTab === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <div className="px-4 mb-6">
                 <h1 className="text-2xl md:text-4xl font-bold mb-6">{getTimeGreeting()}</h1>
                 <CategoryFilter activeCategory={activeCategory} onCategorySelect={handleCategorySelect} />
              </div>

              {isLoading ? (
                  <div className="flex justify-center items-center h-40">
                      <Loader2 className="animate-spin text-indigo-500" size={32} />
                  </div>
              ) : (
                    <div className="px-4 mt-8">
                        <h2 className="text-xl md:text-2xl font-bold mb-4 text_white">Recommended</h2>
                        <YouTubeView items={recommendedVideos && recommendedVideos.length ? recommendedVideos : homeVideos} />
                    </div>
              )}
            </motion.div>
          )}

          {/* SEARCH TAB */}
          {activeTab === 'search' && (
            <motion.div
              key="search"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="px-4 pt-4"
            >
              <h1 className="text-3xl font-bold mb-6">Search</h1>
              <SearchBar />
              
              {isLoading ? (
                   <div className="flex justify-center items-center h-40 mt-8">
                       <Loader2 className="animate-spin text-indigo-500" size={32} />
                   </div>
              ) : searchResults.length > 0 ? (
                  <div className="mt-8">
                     <h3 className="font-bold text-lg mb-4">Results</h3>
                     <YouTubeView items={searchResults} />
                  </div>
              ) : (
                  <div className="mt-8">
                    <h3 className="font-bold text-lg mb-4">Browse All</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                       {['Pop', 'Rock', 'Hip-Hop', 'Indie', 'Devotional', 'Bollywood', 'Workout', 'Chill'].map((genre, i) => (
                          <div 
                            key={i} 
                            onClick={() => handleGenreClick(genre)}
                            className="aspect-video bg-[#282828] hover:bg-[#333] rounded-lg p-4 font-bold text-lg relative overflow-hidden cursor-pointer transition"
                          >
                             <span className="relative z-10">{genre}</span>
                             <div className={`absolute -bottom-2 -right-2 w-16 h-16 rounded-full bg-indigo-500/20 rotate-12`} />
                          </div>
                       ))}
                    </div>
                  </div>
              )}
            </motion.div>
          )}

          {/* LIBRARY TAB (Placeholder) */}
          {activeTab === 'library' && (
            <motion.div
              key="library"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="px-4 pt-4 flex flex-col items-center justify-center min-h-[50vh]"
            >
               <h1 className="text-2xl font-bold mb-4">Your Library</h1>
               <p className="text-gray-400">Log in to see your playlists.</p>
                <button className="mt-6 px-8 py-3 bg-white text-black rounded-full font-bold hover:scale-105 transition">
                    Log in
                </button>
            </motion.div>
          )}

          {/* PROFILE TAB (Placeholder) */}
          {activeTab === 'profile' && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="px-4 pt-4 flex flex-col items-center justify-center min-h-[50vh]"
            >
               <h1 className="text-2xl font-bold mb-4">Profile</h1>
               <p className="text-gray-400">Sign in to manage your account.</p>
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Fixed Bottom Elements */}
      <UnifiedPlayerBar />
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} />
      
    </div>
  );
};

export default MainPage;
