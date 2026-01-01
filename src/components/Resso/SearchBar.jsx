import React, { useState, useContext, useRef } from 'react';
import { Search as SearchIcon, X } from 'lucide-react';
import { YouTubeContext } from '../../context/YouTubeContext';

const SearchBar = () => {
  const [input, setInput] = useState('');
  const { searchVideos } = useContext(YouTubeContext);
  const inputRef = useRef(null);

  const handleSearch = (e) => {
    e.preventDefault();
    if (input.trim()) {
      searchVideos(input);
      try { inputRef.current?.blur(); } catch {}
    }
  };

  const clearSearch = () => {
    setInput('');
  };

  return (
    <form onSubmit={handleSearch} className="relative w-full max-w-md mx-auto">
      <div className="relative group">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <SearchIcon className="h-5 w-5 text-gray-400 group-focus-within:text-white transition-colors" />
        </div>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          ref={inputRef}
          className="block w-full pl-10 pr-10 py-3 border border-transparent rounded-full leading-5 bg-[#282828] text-white placeholder-gray-400 focus:outline-none focus:bg-[#333] focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 sm:text-sm transition-all shadow-sm"
          placeholder="What do you want to listen to?"
        />
        {input && (
          <button
            type="button"
            onClick={clearSearch}
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
          >
            <X className="h-5 w-5 text-gray-400 hover:text-white" />
          </button>
        )}
      </div>
    </form>
  );
};

export default SearchBar;
