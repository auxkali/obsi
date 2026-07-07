import React, { useState, useMemo } from 'react';
import { Search, X } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Note } from '../types';

interface SearchBarProps {
  onSearchResults: (results: Note[]) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onSearchResults }) => {
  const { notes, searchQuery, setSearchQuery } = useStore();
  const [isOpen, setIsOpen] = useState(false);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    
    const query = searchQuery.toLowerCase();
    return notes.filter(
      (note) =>
        note.title.toLowerCase().includes(query) ||
        note.content.toLowerCase().includes(query)
    );
  }, [searchQuery, notes]);

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    onSearchResults(value.trim() ? searchResults : []);
  };

  const handleClear = () => {
    setSearchQuery('');
    onSearchResults([]);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <div className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-dark-800 border-b border-gray-200 dark:border-gray-700">
        <Search size={18} className="text-gray-400" />
        <input
          type="text"
          placeholder="Search notes..."
          value={searchQuery}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => setIsOpen(true)}
          className="flex-1 bg-transparent outline-none text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
        />
        {searchQuery && (
          <button
            onClick={handleClear}
            className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
          >
            <X size={18} className="text-gray-400" />
          </button>
        )}
      </div>

      {isOpen && searchQuery.trim() && (
        <div className="absolute top-full left-0 right-0 bg-white dark:bg-dark-800 border border-gray-200 dark:border-gray-700 rounded-b shadow-lg max-h-64 overflow-y-auto z-20">
          {searchResults.length > 0 ? (
            <ul className="divide-y divide-gray-200 dark:divide-gray-700">
              {searchResults.map((note) => (
                <li key={note.id} className="p-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{note.title}</p>
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                    {note.content.substring(0, 100)}...
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-4 text-center text-sm text-gray-500 dark:text-gray-400">No notes found</p>
          )}
        </div>
      )}
    </div>
  );
};
