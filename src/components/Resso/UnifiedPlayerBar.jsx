import React, { useEffect, useRef, useState, useMemo } from "react";
import YouTube from "react-youtube";
import { Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, Maximize2, ArrowLeft } from "lucide-react";
import { useYouTube } from "context/YouTubeContext";
import { motion, AnimatePresence } from "framer-motion";
import LyricsPanel from "./LyricsPanel";

const UnifiedPlayerBar = () => {
  const playerRef = useRef(null);
  const safeRef = useRef(false);

  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(50);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  // expansion controlled via context for global nav behavior

  const opts = useMemo(() => ({
    height: "0",
    width: "0",
    playerVars: {
      autoplay: 1,
      modestbranding: 1,
      controls: 0,
      playsinline: 1,
    },
  }), []);

  const { currentVideoId, currentVideo: contextCurrentVideo, videos, isPlaying, setIsPlaying, nextVideo, prevVideo, hasUserSelectedVideo, playerExpanded, setPlayerExpanded } = useYouTube();
  const currentVideo = contextCurrentVideo || videos.find(v => (v?.id?.videoId || v?.id) === currentVideoId);

  // -------------------- Hooks --------------------
  useEffect(() => {
    if (!playerRef.current) return;
    muted ? playerRef.current.mute() : playerRef.current.unMute();
    if (typeof playerRef.current.setVolume === "function") playerRef.current.setVolume(Number(volume));
  }, [muted, volume]);

  useEffect(() => {
    if (!playerRef.current || !safeRef.current) return;
    try {
      playerRef.current.loadVideoById(currentVideoId);
      playerRef.current.playVideo();
      setIsPlaying(true);
    } catch (err) {
      console.warn("Load video error:", err);
    }
  }, [currentVideoId, setIsPlaying]);

  useEffect(() => {
    if (!playerRef.current || !safeRef.current) return;
    const interval = setInterval(() => {
      try {
        setCurrentTime(playerRef.current.getCurrentTime());
      } catch {}
    }, 500);
    return () => clearInterval(interval);
  }, [currentVideoId]);
  // ------------------------------------------------

  // defer early return until after hooks to satisfy react-hooks rules

  const onReady = (event) => {
    playerRef.current = event.target;
    safeRef.current = true;
    try {
      playerRef.current.unMute?.();
      playerRef.current.setVolume?.(Number(volume));
      const d = Number(playerRef.current.getDuration?.()) || 0;
      setDuration(d);
      playerRef.current.playVideo?.();
      setIsPlaying(true);
      setMuted(false);
      if (window.Android && currentVideo?.snippet) {
        window.Android.playerEvent(JSON.stringify({
          event: "play",
          title: currentVideo.snippet.title,
          artist: currentVideo.snippet.channelTitle,
          isPlaying: true
        }));
      }
    } catch (err) {
      console.warn("onReady error:", err);
    }
  };

  const onStateChange = (event) => {
    if (event?.data === window?.YT?.PlayerState?.ENDED) nextVideo();
  };

  const togglePlay = (e) => {
    e?.stopPropagation();
    if (!playerRef.current || !safeRef.current) return;
    try {
      if (isPlaying) {
        playerRef.current.pauseVideo?.();
        setIsPlaying(false);
        if (window.Android && currentVideo?.snippet) {
          window.Android.playerEvent(JSON.stringify({
            event: "pause",
            title: currentVideo.snippet.title,
            artist: currentVideo.snippet.channelTitle,
            isPlaying: false
          }));
        }
      } else {
        playerRef.current.playVideo?.();
        setIsPlaying(true);
        if (window.Android && currentVideo?.snippet) {
          window.Android.playerEvent(JSON.stringify({
            event: "play",
            title: currentVideo.snippet.title,
            artist: currentVideo.snippet.channelTitle,
            isPlaying: true
          }));
        }
      }
    } catch (err) {
      console.warn("togglePlay error:", err);
    }
  };

  const toggleMute = (e) => {
    e?.stopPropagation();
    setMuted(prev => !prev);
  }
  
  const onVolumeChange = (e) => {
    e?.stopPropagation();
    const v = Number(e.target.value);
    setVolume(v);
    setMuted(v === 0);
  };

  const handleSeek = (e) => {
    e?.stopPropagation();
    if (!playerRef.current || !safeRef.current) return;
    const seekTo = Number(e.target.value);
    playerRef.current.seekTo(seekTo, true);
    setCurrentTime(seekTo);
  };

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const thumb =
    currentVideo?.snippet?.thumbnails?.medium?.url ??
    currentVideo?.snippet?.thumbnails?.default?.url ??
    "/favicon.ico";

  const progressPercent = (currentTime / (duration || 1)) * 100;

  // Media Session integration for background controls / lockscreen
  useEffect(() => {
    if (!("mediaSession" in navigator) || !currentVideo) return;
    try {
      navigator.mediaSession.metadata = new window.MediaMetadata({
        title: currentVideo?.snippet?.title ?? "Sunlo",
        artist: currentVideo?.snippet?.channelTitle ?? "",
        artwork: [{
          src: currentVideo?.snippet?.thumbnails?.medium?.url
            ?? currentVideo?.snippet?.thumbnails?.default?.url
            ?? "/favicon.ico",
          sizes: "320x320",
          type: "image/jpeg"
        }],
      });

      navigator.mediaSession.setActionHandler("play", () => {
        if (!playerRef.current) return;
        try { playerRef.current.playVideo?.(); } catch (_) {}
        setIsPlaying(true);
      });
      navigator.mediaSession.setActionHandler("pause", () => {
        if (!playerRef.current) return;
        try { playerRef.current.pauseVideo?.(); } catch (_) {}
        setIsPlaying(false);
      });
      navigator.mediaSession.setActionHandler("previoustrack", () => prevVideo());
      navigator.mediaSession.setActionHandler("nexttrack", () => nextVideo());
      navigator.mediaSession.setActionHandler("seekto", (details) => {
        if (!playerRef.current || details?.seekTime == null) return;
        try {
          playerRef.current.seekTo(details.seekTime, true);
          setCurrentTime(details.seekTime);
        } catch (_) {}
      });
    } catch (_) {}
  }, [currentVideo, nextVideo, prevVideo, setIsPlaying]);

  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.playbackState = isPlaying ? "playing" : "paused";
  }, [isPlaying]);

  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    try {
      navigator.mediaSession.setPositionState({
        duration: Number(duration) || 0,
        position: Number(currentTime) || 0,
        playbackRate: 1,
      });
    } catch (_) {}
  }, [currentTime, duration]);

  // Initialize native control bridge once
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.__sunloNativeControl) {
      window.__sunloNativeControl = (act) => {
        if (!playerRef.current) return;
        try {
          if (act === "play") { playerRef.current.playVideo(); setIsPlaying(true); }
          else if (act === "pause") { playerRef.current.pauseVideo(); setIsPlaying(false); }
          else if (act === "next") { nextVideo(); }
          else if (act === "prev") { prevVideo(); }
        } catch (_) {}
      };
    }
  }, [nextVideo, prevVideo, setIsPlaying]);

  // Handle browser back to exit expanded player
  useEffect(() => {
    if (!playerExpanded) return;
    const handler = () => setPlayerExpanded(false);
    window.addEventListener("popstate", handler);
    try {
      const url = window.location.pathname + window.location.search + "#player";
      window.history.pushState({ sunloOverlay: true }, "", url);
    } catch (_) {}
    return () => {
      window.removeEventListener("popstate", handler);
      if (window.location.hash === "#player") {
        try { window.history.back(); } catch (_) {}
      }
    };
  }, [playerExpanded, setPlayerExpanded]);

  if (!hasUserSelectedVideo || !currentVideoId || !currentVideo || !currentVideo.snippet) return null;
  return (
    <>
      <div className="hidden">
        <YouTube videoId={currentVideoId} opts={opts} onReady={onReady} onStateChange={onStateChange} />
      </div>

      <AnimatePresence>
        <motion.div 
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          className="fixed bottom-[68px] md:bottom-0 left-2 right-2 md:left-0 md:right-0 z-40"
        >
            {/* Mobile Floating Player / Desktop Full Bar */}
            <div 
                className="bg-[#282828] md:bg-[#181818] rounded-lg md:rounded-none p-2 md:p-3 shadow-2xl border-b md:border-t border-white/5 flex items-center gap-3 backdrop-blur-md bg-opacity-95 md:bg-opacity-100"
                onClick={() => setPlayerExpanded(true)}
            >
                {/* Removed top overlay progress bar on home (requirement) */}

                {/* Thumbnail */}
                <div className="relative group">
                    <img 
                        src={thumb} 
                        alt="Art" 
                        className={`w-10 h-10 md:w-14 md:h-14 rounded-md object-cover shadow-lg ${isPlaying ? 'animate-pulse-slow' : ''}`} 
                    />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0 flex flex-col justify-center cursor-pointer">
                    <h4 className="text-white text-sm md:text-base font-medium truncate">
                        {currentVideo.snippet?.title}
                    </h4>
                    <p className="text-[#b3b3b3] text-xs md:text-sm truncate">
                        {currentVideo.snippet?.channelTitle}
                    </p>
                </div>

                {/* Desktop Controls (Center) */}
                <div className="hidden md:flex flex-col items-center max-w-[40%] w-full gap-1">
                    <div className="flex items-center gap-6">
                        <button onClick={prevVideo} className="text-[#b3b3b3] hover:text-white transition"><SkipBack size={20} /></button>
                        <button 
                            onClick={togglePlay} 
                            className="bg-white text-black rounded-full p-2 hover:scale-105 transition"
                        >
                            {isPlaying ? <Pause size={20} fill="black" /> : <Play size={20} fill="black" className="ml-1" />}
                        </button>
                        <button onClick={nextVideo} className="text-[#b3b3b3] hover:text-white transition"><SkipForward size={20} /></button>
                    </div>
                    <div className="w-full flex items-center gap-2 text-xs text-[#b3b3b3] font-mono">
                        <span>{formatTime(currentTime)}</span>
                        <div className="flex-1 h-1 bg-white/10 rounded-full relative group cursor-pointer">
                            <input 
                                type="range" 
                                min={0} 
                                max={duration} 
                                value={currentTime} 
                                onChange={handleSeek} 
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                            />
                            <div 
                                className="h-full bg-white rounded-full group-hover:bg-indigo-500 transition-colors" 
                                style={{ width: `${progressPercent}%` }}
                            />
                        </div>
                        <span>{formatTime(duration)}</span>
                    </div>
                </div>

                {/* Mobile Controls (Right) */}
                <div className="flex md:hidden items-center gap-3">
                     {/* Like Heart could go here */}
                     <button onClick={togglePlay} className="text-white p-1">
                        {isPlaying ? <Pause size={24} /> : <Play size={24} />}
                     </button>
                </div>

                {/* Desktop Volume/Extras (Right) */}
                <div className="hidden md:flex items-center gap-3 min-w-[180px] justify-end">
                    <button onClick={toggleMute} className="text-[#b3b3b3] hover:text-white">
                        {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
                    </button>
                    <input 
                        type="range" 
                        min={0} 
                        max={100} 
                        value={muted ? 0 : volume} 
                        onChange={onVolumeChange} 
                        className="w-20 h-1 bg-white/30 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full hover:[&::-webkit-slider-thumb]:bg-indigo-500"
                    />
                    <button className="text-[#b3b3b3] hover:text-white ml-2">
                        <Maximize2 size={18} />
                    </button>
                </div>
            </div>
        </motion.div>
      </AnimatePresence>

      {/* Expanded Player Modal */}
      <AnimatePresence>
        {playerExpanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/90 backdrop-blur-md"
            onClick={() => setPlayerExpanded(false)}
          >
            <div className="absolute inset-0 overflow-hidden" onClick={(e) => e.stopPropagation()}>
              {/* Fixed Header (song title + back), 64px height */}
              <div className="absolute top-0 left-0 right-0 h-16 px-6 flex items-center gap-4">
                <button onClick={() => setPlayerExpanded(false)} className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white">
                  <ArrowLeft size={20} />
                </button>
                <img src={thumb} alt="Art" className="w-14 h-14 rounded-md object-cover shadow-lg" />
                <div className="flex-1 min-w-0">
                  <h3 className="text-white text-lg font-bold truncate">{currentVideo.snippet?.title}</h3>
                  <p className="text-[#b3b3b3] text-sm truncate">{currentVideo.snippet?.channelTitle}</p>
                </div>
              </div>

              {/* Scrollable Lyrics Area: between header (64px) and controls+navbar (~144px) */}
              <div className="absolute left-0 right-0 px-6 top-[80px] bottom-[144px] overflow-y-auto overflow-x-hidden">
                <LyricsPanel />
              </div>

              {/* Fixed Bottom Controls, positioned above bottom navbar (64px) */}
              <div className="fixed left-0 right-0 bottom-[64px] px-6">
                <div className="mx-auto max-w-sm w-full bg-transparent">
                  {/* Seek Bar Row */}
                  <div className="w-full flex items-center justify-center gap-3 mb-3">
                    <span className="text-xs text-[#b3b3b3] font-mono w-12 text-right">{formatTime(currentTime)}</span>
                    <div className="flex-1 h-2 bg-white/10 rounded-full relative group cursor-pointer">
                      <input 
                        type="range" 
                        min={0} 
                        max={duration} 
                        value={currentTime} 
                        onChange={handleSeek} 
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                      />
                      <div 
                        className="h-full bg-indigo-500 rounded-full" 
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                    <span className="text-xs text-[#b3b3b3] font-mono w-12">{formatTime(duration)}</span>
                  </div>
                  {/* Control Row */}
                  <div className="w-full h-20 flex items-center justify-center gap-8">
                    <button onClick={prevVideo} className="text-white/80 hover:text-white transition p-3 rounded-full bg-white/10">
                      <SkipBack size={30} />
                    </button>
                    <button 
                      onClick={togglePlay} 
                      className="bg-white text-black rounded-full p-4 hover:scale-105 transition"
                      aria-label={isPlaying ? "Pause" : "Play"}
                    >
                      {isPlaying ? <Pause size={32} fill="black" /> : <Play size={32} fill="black" className="ml-1" />}
                    </button>
                    <button onClick={nextVideo} className="text-white/80 hover:text-white transition p-3 rounded-full bg-white/10">
                      <SkipForward size={30} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default UnifiedPlayerBar;
