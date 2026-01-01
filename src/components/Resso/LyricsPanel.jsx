import React, { useEffect, useState } from 'react';
import { useYouTube } from 'context/YouTubeContext';

const LyricsPanel = () => {
  const { currentVideoId, currentVideo, lyricsMap, fetchLyrics, setLyricsFor, recordLyricsOpened } = useYouTube();
  const [loading, setLoading] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualText, setManualText] = useState('');
  const lyrics = lyricsMap[currentVideoId];

  useEffect(() => {
    if (currentVideoId && recordLyricsOpened) {
      recordLyricsOpened(currentVideoId);
    }
  }, [currentVideoId, recordLyricsOpened]);

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      if (!currentVideoId || lyrics) return;
      setLoading(true);
      try {
        await fetchLyrics(currentVideo);
      } catch (_) {}
      if (!cancelled) setLoading(false);
      };
    run();
    return () => { cancelled = true; };
  }, [currentVideoId, currentVideo, lyrics, fetchLyrics]);

  if (!currentVideoId) return null;
  return (
    <div className="mt-2 md:mt-6 bg-[#121212] rounded-lg p-4 border border-white/10">
      <h4 className="text-white font-semibold mb-2">Lyrics</h4>
      {loading && !lyrics && (
        <p className="text-[#b3b3b3] text-sm">Fetching lyrics...</p>
      )}
      {!loading && !lyrics && (
        <>
          <p className="text-[#b3b3b3] text-sm mb-3">Lyrics not available</p>
          {!manualOpen ? (
            <button
              onClick={() => setManualOpen(true)}
              className="px-3 py-2 bg-white text-black rounded-full text-sm font-semibold hover:scale-[1.02] transition"
            >
              Add Lyrics Manually
            </button>
          ) : (
            <div className="space-y-2">
              <textarea
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
                rows={6}
                className="w-full bg-[#181818] text-white rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="Paste lyrics here..."
              />
              <div className="flex gap-2">
                <button
                  onClick={() => { setLyricsFor(currentVideoId, manualText); setManualOpen(false); setManualText(''); }}
                  className="px-3 py-2 bg-indigo-500 text-white rounded-full text-sm font-semibold hover:bg-indigo-600 transition"
                >
                  Save
                </button>
                <button
                  onClick={() => { setManualOpen(false); setManualText(''); }}
                  className="px-3 py-2 bg-[#282828] text-white rounded-full text-sm font-semibold hover:bg-[#333] transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </>
      )}
      {lyrics && (
        <pre className="whitespace-pre-wrap break-words text-[#b3b3b3] text-sm leading-6 max-w-full overflow-x-hidden">{lyrics}</pre>
      )}
    </div>
  );
};

export default LyricsPanel;
