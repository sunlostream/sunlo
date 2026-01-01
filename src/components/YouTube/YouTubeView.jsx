import React, { useEffect } from 'react';
import { useYouTube } from 'context/YouTubeContext';
import { motion } from 'framer-motion';
import { Play } from 'lucide-react';

const YouTubeView = ({ items }) => {
  const { videos: contextVideos, trending, playVideo } = useYouTube();
  const videos = items || contextVideos;

  useEffect(() => {
    if (!items && videos.length === 0) {
      trending();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videos.length]);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {videos.map((video, idx) => {
        const videoId = video.id?.videoId || video.id;
        const thumbnail = video.snippet?.thumbnails?.medium?.url;
        const title = video.snippet?.title;
        const channel = video.snippet?.channelTitle;

        return (
          <motion.div
            key={videoId || idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="group relative bg-[#181818] hover:bg-[#282828] rounded-md overflow-hidden cursor-pointer transition-colors duration-300 p-3"
            onClick={() => playVideo(video, videos)}
            aria-label={`Play video: ${title}`}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                playVideo(video, videos);
              }
            }}
          >
            <div className="relative w-full aspect-video mb-3 rounded-md overflow-hidden shadow-lg">
                <img
                  src={thumbnail}
                  alt={title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <div className="bg-indigo-500 rounded-full p-3 shadow-xl transform scale-90 group-hover:scale-100 transition-transform duration-300">
                        <Play fill="black" size={20} className="text-black ml-0.5" />
                    </div>
                </div>
            </div>
            
            <div className="flex flex-col gap-1">
              <h3 className="text-sm font-semibold truncate text-white group-hover:text-white transition-colors">
                  {title}
              </h3>
              <p className="text-xs text-[#b3b3b3] truncate hover:underline">
                  {channel}
              </p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default YouTubeView;
