import React from 'react';

const categories = ['All', 'Music', 'Podcasts', 'Live Events', 'Made For You', 'New Releases', 'Hindi', 'English', 'Punjabi'];

const CategoryFilter = ({ activeCategory = 'All', onCategorySelect }) => {
  return (
    <div className="flex overflow-x-auto gap-3 px-4 pb-2 scrollbar-hide">
      {categories.map((category, idx) => (
        <button
          key={idx}
          onClick={() => onCategorySelect && onCategorySelect(category)}
          className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors duration-200 ${
            category === activeCategory
              ? 'bg-white text-black'
              : 'bg-[#282828] text-white hover:bg-[#333]'
          }`}
        >
          {category}
        </button>
      ))}
    </div>
  );
};

export default CategoryFilter;
