import React from 'react';
import { useYouTube } from 'context/YouTubeContext';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';

const PlaylistRow = ({ title, items }) => {
  const { playVideo, isPlaying, currentVideoId } = useYouTube();

  if (!items || items.length === 0) return null;

  return (
    <div className="mb-8">
      {/* Row Title */}
      <h2 className="text-xl md:text-2xl font-bold mb-4 px-4 text-white tracking-tight">{title}</h2>

      {/* Horizontal Scroll List */}
      <div className="flex overflow-x-auto gap-4 px-4 pb-4 scrollbar-hide snap-x snap-mandatory">
        {items.map((video, idx) => {
          const videoId = video.id?.videoId || video.id;
          const thumb = video.snippet?.thumbnails?.medium?.url || video.snippet?.thumbnails?.high?.url;
          const vTitle = video.snippet?.title;
          const channel = video.snippet?.channelTitle;
          const isCurrent = currentVideoId === videoId;

          return (
            <motion.div
              key={videoId || idx}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: idx * 0.05 }}
              className="group relative min-w-[140px] w-[140px] md:min-w-[180px] md:w-[180px] bg-[#181818] hover:bg-[#282828] rounded-lg p-3 cursor-pointer transition-colors duration-300 snap-start"
              onClick={() => playVideo(video, items)}
            >
              {/* Thumbnail Container */}
              <div className="relative w-full aspect-square mb-3 shadow-lg rounded-md overflow-hidden">
                <img
                  src={thumb}
                  alt={vTitle}
                  className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 ${isCurrent ? 'opacity-60' : ''}`}
                />
                {/* Play Button Overlay (Desktop) */}
                <div className={`absolute bottom-2 right-2 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 shadow-xl rounded-full bg-indigo-500 p-3 text-black hidden md:flex items-center justify-center ${isCurrent ? 'opacity-100 translate-y-0' : ''}`}>
                  <Play fill="black" size={20} />
                </div>
                {isCurrent && isPlaying && (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                    </div>
                )}
              </div>

              {/* Info */}
              <div className="flex flex-col gap-1">
                <h3 className={`font-semibold text-sm md:text-base truncate ${isCurrent ? 'text-indigo-400' : 'text-white'}`}>
                  {vTitle}
                </h3>
                <p className="text-xs md:text-sm text-[#b3b3b3] truncate line-clamp-2">
                  {channel}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default PlaylistRow;
