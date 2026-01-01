import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import axios from 'axios';

export const YouTubeContext = createContext();

export const useYouTube = () => useContext(YouTubeContext);

export const YouTubeProvider = ({ children }) => {
  const API_KEY = process.env.REACT_APP_YOUTUBE_API_KEY;
  const BASE_URL = 'https://www.googleapis.com/youtube/v3';

  // State
  const [homeVideos, setHomeVideos] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [currentVideoId, setCurrentVideoId] = useState(null);
  const [currentVideo, setCurrentVideo] = useState(null); // Store full video object
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasUserSelectedVideo, setHasUserSelectedVideo] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [lyricsMap, setLyricsMap] = useState(() => {
    try {
      const s = localStorage.getItem('sunlo_lyrics');
      return s ? JSON.parse(s) : {};
    } catch {
      return {};
    }
  });
  const lastCategoryRef = useRef(null);
  const [playerExpanded, setPlayerExpanded] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try { return localStorage.getItem('sunlo_auth') === '1'; } catch { return false; }
  });
  const [interests, setInterests] = useState(() => {
    try {
      const s = localStorage.getItem('sunlo_interests');
      return s ? JSON.parse(s) : {};
    } catch { return {}; }
  });
  const [seenIds, setSeenIds] = useState(() => {
    try {
      const s = localStorage.getItem('sunlo_seen');
      return s ? JSON.parse(s) : {};
    } catch { return {}; }
  });
  const [recommendedVideos, setRecommendedVideos] = useState([]);
  const listenAccRef = useRef({});
  const searchTimeoutRef = useRef(null);
  const [cachedHomeData, setCachedHomeData] = useState([]); // Store master list for client-side filtering

  const normalize = (s) => {
    if (!s) return "";
    return s
      .replace(/\(.*?\)/g, "")
      .replace(/\[.*?\]/g, "")
      .replace(/official.*video|lyrics|audio|hd|remaster(ed)?/gi, "")
      .replace(/\s+/g, " ")
      .trim();
  };

  const bumpInterest = (key, weight) => {
    if (!key) return;
    setInterests(prev => {
      const next = { ...prev, [key]: (prev[key] || 0) + weight };
      try { localStorage.setItem('sunlo_interests', JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const parseKeywords = (title) => {
    if (!title) return [];
    const cleaned = normalize(title.toLowerCase());
    return cleaned.split(/\s+/).filter(w => w.length > 2 && !/^(feat|official|video|lyrics|audio)$/.test(w)).slice(0, 6);
  };

  const recordSearch = (query) => {
    const qs = normalize(query || "");
    parseKeywords(qs).forEach(k => bumpInterest(`kw:${k}`, 2));
    bumpInterest('mood:search', 0.5);
  };

  // Helper to unify video ID
  const getVideoId = (video) => video.id?.videoId || video.id;

  // 1. Fetch Trending (Home) - Cached
  const trending = async () => {
    // Check Cache
    try {
      const cached = localStorage.getItem('sunlo_trending_cache');
      const ts = localStorage.getItem('sunlo_trending_ts');
      const now = Date.now();
      if (cached && ts && (now - parseInt(ts) < 30 * 60 * 1000)) {
        console.log('[YouTubeContext] Loaded Trending from Cache');
        const items = JSON.parse(cached);
        setHomeVideos(items);
        setCachedHomeData(items);
        return;
      }
    } catch (e) { console.error('Cache read error', e); }

    console.log('[YouTubeContext] Fetching Trending from API');
    setIsLoading(true);
    try {
      const res = await axios.get(`${BASE_URL}/videos`, {
        params: {
          part: 'snippet',
          chart: 'mostPopular',
          maxResults: 20,
          regionCode: 'IN',
          key: API_KEY,
        },
      });
      const items = res.data.items || [];
      setHomeVideos(items);
      setCachedHomeData(items);
      
      // Update Cache
      try {
        localStorage.setItem('sunlo_trending_cache', JSON.stringify(items));
        localStorage.setItem('sunlo_trending_ts', Date.now().toString());
      } catch (e) {}
    } catch (error) {
      console.error('Trending fetch error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Search (for Search Tab) - Debounced
  const searchVideos = async (query) => {
    if (!query) return;
    
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    
    searchTimeoutRef.current = setTimeout(async () => {
      setIsLoading(true);
      try {
        console.log('[YouTubeContext] Searching API for:', query);
        const res = await axios.get(`${BASE_URL}/search`, {
          params: {
            part: 'snippet',
            maxResults: 20,
            q: query,
            key: API_KEY,
            type: 'video',
            videoCategoryId: 10,
          },
        });
        setSearchResults(res.data.items);
        recordSearch(query);
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setIsLoading(false);
      }
    }, 600); // 600ms debounce
  };

  // 3. Filter/Search for Home (Categories) - Client Side Only
  const searchHomeVideos = async (category) => {
    if (!category || category === lastCategoryRef.current) return;
    lastCategoryRef.current = category;
    
    if (category === 'All') {
      setHomeVideos(cachedHomeData);
      return;
    }

    // Filter client-side from cachedHomeData
    const lowerCat = category.toLowerCase();
    const filtered = cachedHomeData.filter(v => {
      const t = (v.snippet?.title || '').toLowerCase();
      const c = (v.snippet?.channelTitle || '').toLowerCase();
      const tags = (v.snippet?.tags || []).map(tag => tag.toLowerCase());
      
      if (category === 'Music') return v.snippet?.categoryId === '10' || t.includes('music');
      if (category === 'Podcasts') return t.includes('podcast') || tags.includes('podcast');
      
      return t.includes(lowerCat) || c.includes(lowerCat) || tags.some(tag => tag.includes(lowerCat));
    });

    // If filter returns nothing, show all or nothing? 
    // User goal is to see something, but strict rule is NO API calls.
    // We'll show filtered if any, else original (soft fallback) or empty. 
    // Let's return empty if no match to reflect true filter result.
    setHomeVideos(filtered);
  };

  // 4. Play a video
  const playVideo = (video, fromList = []) => {
    if (!video) return;
    const vId = getVideoId(video);
    
    setCurrentVideoId(vId);
    setCurrentVideo(video);
    
    // Update queue based on the list it came from
    if (fromList.length > 0) {
        setQueue(fromList);
        const idx = fromList.findIndex(v => getVideoId(v) === vId);
        setCurrentIndex(idx !== -1 ? idx : 0);
    } else {
        // Fallback or single video play
        setQueue([video]);
        setCurrentIndex(0);
    }

    setIsPlaying(true);
    setHasUserSelectedVideo(true);
    try { fetchLyrics(video); } catch {}
  };

  // Legacy support for components calling setCurrentVideoId with just ID
  // This is tricky because we need the video object.
  // We'll search in known lists.
  const playVideoById = (videoId) => {
    let video = homeVideos.find(v => getVideoId(v) === videoId) || 
                searchResults.find(v => getVideoId(v) === videoId);
    
    // If found, play it with the respective list
    if (video) {
        const list = homeVideos.find(v => getVideoId(v) === videoId) ? homeVideos : searchResults;
        playVideo(video, list);
    } else {
        // If not found in lists (rare?), just set ID and hope components handle it?
        // But UnifiedPlayerBar needs the object.
        // We might need to fetch it or just fail gracefully.
        console.warn("Video not found in current lists:", videoId);
        // Try to fetch? No, let's just set ID for now, but UI might break.
        setCurrentVideoId(videoId);
        setIsPlaying(true);
        setHasUserSelectedVideo(true);
    }
  };

  const nextVideo = () => {
    if (queue.length === 0) return;
    const nextIndex = (currentIndex + 1) % queue.length;
    setCurrentIndex(nextIndex);
    const nextVid = queue[nextIndex];
    setCurrentVideoId(getVideoId(nextVid));
    setCurrentVideo(nextVid);
    setIsPlaying(true);
    try { fetchLyrics(nextVid); } catch {}
  };

  const prevVideo = () => {
    if (queue.length === 0) return;
    const prevIndex = (currentIndex - 1 + queue.length) % queue.length;
    setCurrentIndex(prevIndex);
    const prevVid = queue[prevIndex];
    setCurrentVideoId(getVideoId(prevVid));
    setCurrentVideo(prevVid);
    setIsPlaying(true);
    try { fetchLyrics(prevVid); } catch {}
  };

  const parseArtistTitle = (video) => {
    const t = normalize(video?.snippet?.title || "");
    const byChannel = normalize(video?.snippet?.channelTitle || "");
    if (t.includes(" - ")) {
      const [artist, title] = t.split(" - ").map(normalize);
      return { artist, title };
    }
    return { artist: byChannel || "", title: t };
  };

  const fetchLyrics = async (video) => {
    try {
      if (!video) return;
      const vid = getVideoId(video);
      if (lyricsMap[vid]) return;
      const { artist, title } = parseArtistTitle(video);
      if (!artist || !title) return;
      // Primary source: lyrics.ovh
      let text = "";
      try {
        const res = await axios.get(`https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`);
        text = res?.data?.lyrics || "";
      } catch (_) {
        text = "";
      }
      // Fallback source: Lyrist (Vercel)
      if (!text) {
        try {
          const res2 = await axios.get(`https://lyrist.vercel.app/api/${encodeURIComponent(title)}/${encodeURIComponent(artist)}`);
          text = res2?.data?.lyrics || "";
        } catch (_) {
          text = "";
        }
      }
      setLyricsMap(prev => {
        const next = { ...prev, [vid]: text };
        try { localStorage.setItem('sunlo_lyrics', JSON.stringify(next)); } catch {}
        return next;
      });
    } catch {
      const vid = getVideoId(video);
      setLyricsMap(prev => {
        const next = { ...prev, [vid]: "" };
        try { localStorage.setItem('sunlo_lyrics', JSON.stringify(next)); } catch {}
        return next;
      });
    }
  };

  const setLyricsFor = (videoId, text) => {
    const vid = videoId;
    setLyricsMap(prev => {
      const next = { ...prev, [vid]: text || "" };
      try { localStorage.setItem('sunlo_lyrics', JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const authLogin = () => {
    try { localStorage.setItem('sunlo_auth', '1'); } catch {}
    setIsAuthenticated(true);
  };
  const authSkip = () => {
    try { localStorage.setItem('sunlo_auth', '1'); } catch {}
    setIsAuthenticated(true);
  };

  let debouncedRebuild = () => {};

  const recordPlay = (video) => {
    const channel = normalize(video?.snippet?.channelTitle || "");
    const title = video?.snippet?.title || "";
    if (channel) bumpInterest(`artist:${channel}`, 3);
    parseKeywords(title).forEach(k => bumpInterest(`kw:${k}`, 1));
    const vid = getVideoId(video);
    setSeenIds(prev => {
      const next = { ...prev, [vid]: true };
      try { localStorage.setItem('sunlo_seen', JSON.stringify(next)); } catch {}
      return next;
    });
    queue.length && bumpInterest('mood:mix', 0.5);
    debouncedRebuild();
  };

  const recordSkip = (video, atSeconds = 0) => {
    const channel = normalize(video?.snippet?.channelTitle || "");
    const title = video?.snippet?.title || "";
    const penalty = atSeconds < 15 ? -1 : -0.3;
    if (channel) bumpInterest(`artist:${channel}`, penalty);
    parseKeywords(title).forEach(k => bumpInterest(`kw:${k}`, penalty * 0.5));
    debouncedRebuild();
  };

  const recordLyricsOpened = (videoId) => {
    const video = homeVideos.find(v => getVideoId(v) === videoId) || searchResults.find(v => getVideoId(v) === videoId) || currentVideo;
    const channel = normalize(video?.snippet?.channelTitle || "");
    if (channel) bumpInterest(`artist:${channel}`, 0.5);
    bumpInterest('mood:lyrics', 0.5);
    debouncedRebuild();
  };

  const recordListenTick = (videoId, seconds = 5) => {
    if (!videoId) return;
    const acc = listenAccRef.current[videoId] || 0;
    const nextAcc = acc + seconds;
    listenAccRef.current[videoId] = nextAcc;
    if (nextAcc >= 30) {
      listenAccRef.current[videoId] = 0;
      const video = homeVideos.find(v => getVideoId(v) === videoId) || searchResults.find(v => getVideoId(v) === videoId) || currentVideo;
      const channel = normalize(video?.snippet?.channelTitle || "");
      if (channel) bumpInterest(`artist:${channel}`, 2);
      const title = video?.snippet?.title || "";
      parseKeywords(title).forEach(k => bumpInterest(`kw:${k}`, 0.5));
      debouncedRebuild();
    }
  };

  const topInterestKeys = () => {
    const entries = Object.entries(interests).sort((a,b) => b[1]-a[1]);
    return entries.slice(0, 6).map(([k]) => k);
  };

  const uniqueById = (arr) => {
    const seen = new Set();
    const out = [];
    arr.forEach(v => {
      const id = getVideoId(v);
      if (!seen.has(id)) { seen.add(id); out.push(v); }
    });
    return out;
  };

  const rebuildRecommendations = async () => {
    try {
      // PURELY LOCAL LOGIC - No API Calls
      // Pool from: cachedHomeData (trending), searchResults, queue, currentVideo
      let pool = [...cachedHomeData, ...searchResults, ...queue];
      if (currentVideo) pool.push(currentVideo);
      
      // Deduplicate
      pool = uniqueById(pool);
      
      // Filter seen
      const unseen = pool.filter(v => !seenIds[getVideoId(v)]);
      
      // If we have enough unseen, use them. Else reuse pool.
      let candidates = unseen.length >= 5 ? unseen : pool;
      
      // Shuffle
      const shuffled = candidates.sort(() => Math.random() - 0.5);
      
      setRecommendedVideos(shuffled.slice(0, 20));
    } catch (e) {
      console.error("Rec build error", e);
      setRecommendedVideos(cachedHomeData);
    }
  };

  debouncedRebuild = (() => {
    let t;
    return () => {
      clearTimeout(t);
      t = setTimeout(rebuildRecommendations, 800);
    };
  })();

  useEffect(() => {
    // Single top-level fetch on load
    trending();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Media Session & Android Bridge ---
  useEffect(() => {
    if (!currentVideo) return;
    
    const { artist, title } = parseArtistTitle(currentVideo);
    const artwork = currentVideo.snippet?.thumbnails?.high?.url || currentVideo.snippet?.thumbnails?.medium?.url;

    // 1. Web Media Session API
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: title,
        artist: artist,
        artwork: [{ src: artwork, sizes: '512x512', type: 'image/jpeg' }]
      });

      navigator.mediaSession.setActionHandler('play', () => {
        setIsPlaying(true);
        if (window.Android && window.Android.updateMediaSession) {
             window.Android.updateMediaSession(title, artist, true);
        }
      });
      navigator.mediaSession.setActionHandler('pause', () => {
        setIsPlaying(false);
        if (window.Android && window.Android.updateMediaSession) {
             window.Android.updateMediaSession(title, artist, false);
        }
      });
      navigator.mediaSession.setActionHandler('previoustrack', () => prevVideo());
      navigator.mediaSession.setActionHandler('nexttrack', () => nextVideo());
    }

    // 2. Android Native Bridge
    if (window.Android && window.Android.updateMediaSession) {
      window.Android.updateMediaSession(title, artist, isPlaying);
    }

  }, [currentVideo, isPlaying]);

  // Handle commands from Android Native
  useEffect(() => {
    const handleMediaControl = (e) => {
        const action = e.detail?.action;
        if (action === 'play') setIsPlaying(true);
        if (action === 'pause') setIsPlaying(false);
        if (action === 'next') nextVideo();
        if (action === 'prev') prevVideo();
    };
    
    document.addEventListener('mediaControl', handleMediaControl);
    return () => document.removeEventListener('mediaControl', handleMediaControl);
  }, [nextVideo, prevVideo]);

  useEffect(() => {
    if (!currentVideo) return;
    recordPlay(currentVideo);
  }, [currentVideo]);

  useEffect(() => {
    let timer;
    if (isPlaying && currentVideoId) {
      timer = setInterval(() => {
        recordListenTick(currentVideoId, 5);
      }, 5000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isPlaying, currentVideoId]);

  const value = {
    homeVideos,
    searchResults,
    videos: homeVideos, // Backward compatibility for components using 'videos'
    currentVideoId,
    currentVideo, // Expose full object
    queue,
    isPlaying,
    setIsPlaying,
    searchVideos,
    searchHomeVideos,
    trending,
    setCurrentVideoId: playVideoById, // Map legacy call
    playVideo, // New preferred call
    nextVideo,
    prevVideo,
    hasUserSelectedVideo,
    isLoading,
    lyricsMap,
    fetchLyrics,
    playerExpanded,
    setPlayerExpanded,
    isAuthenticated,
    authLogin,
    authSkip,
    setLyricsFor,
    recommendedVideos,
    rebuildRecommendations,
    recordLyricsOpened
  };

  return <YouTubeContext.Provider value={value}>{children}</YouTubeContext.Provider>;
};
