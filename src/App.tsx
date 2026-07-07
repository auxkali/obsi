import React, { useEffect, useState } from 'react';
import { useStore } from './store/useStore';
import { FileExplorer } from './components/FileExplorer';
import { Editor } from './components/Editor';
import { SearchBar } from './components/SearchBar';
import { Moon, Sun } from 'lucide-react';
import { Note } from './types';

function App() {
  const {
    initialized,
    initializeStore,
    selectedNoteId,
    notes,
    darkMode,
    toggleDarkMode,
  } = useStore();

  const [searchResults, setSearchResults] = useState<Note[]>([]);

  useEffect(() => {
    initializeStore();
  }, [initializeStore]);

  useEffect(() => {
    const html = document.documentElement;
    if (darkMode) {
      html.classList.add('dark');
    } else {
      html.classList.remove('dark');
    }
  }, [darkMode]);

  const selectedNote = notes.find((n) => n.id === selectedNoteId) || null;

  if (!initialized) {
    return (
      <div className="flex items-center justify-center h-screen bg-white dark:bg-dark-900">
        <p className="text-gray-500 dark:text-gray-400 text-lg">Loading...</p>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-white dark:bg-dark-900">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-dark-800">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Obsidian Notes</h1>
        <button
          onClick={toggleDarkMode}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
          title="Toggle theme"
        >
          {darkMode ? (
            <Sun size={20} className="text-yellow-500" />
          ) : (
            <Moon size={20} className="text-gray-600" />
          )}
        </button>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-64 flex flex-col border-r border-gray-200 dark:border-gray-700 overflow-hidden">
          <SearchBar onSearchResults={setSearchResults} />
          <FileExplorer searchResults={searchResults} />
        </div>

        {/* Editor */}
        <Editor note={selectedNote} />
      </div>
    </div>
  );
}

export default App;
