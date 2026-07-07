import React, { useState } from 'react';
import { useStore } from '../store/useStore';
import { ChevronRight, ChevronDown, Folder, FileText, Plus, MoreVertical, Trash2, Edit2 } from 'lucide-react';
import { Note, Folder as FolderType } from '../types';

interface FileExplorerProps {
  searchResults?: Note[];
}

export const FileExplorer: React.FC<FileExplorerProps> = ({ searchResults }) => {
  const {
    notes,
    folders,
    selectedNoteId,
    collapsedStates,
    createNote,
    createFolder,
    deleteNote,
    deleteFolder,
    renameNote,
    renameFolder,
    toggleCollapsed,
    setSelectedNote,
  } = useStore();

  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  const toggleFolder = (id: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedFolders(newExpanded);
  };

  const handleRename = async (id: string, isNote: boolean, currentName: string) => {
    setRenamingId(id);
    setRenameValue(currentName);
  };

  const confirmRename = async (id: string, isNote: boolean) => {
    if (renameValue.trim()) {
      if (isNote) {
        await renameNote(id, renameValue);
      } else {
        await renameFolder(id, renameValue);
      }
    }
    setRenamingId(null);
  };

  const rootFolders = folders.filter((f) => f.parentId === null);
  const rootNotes = notes.filter((n) => n.folderId === null);

  const getFolderNotes = (folderId: string): Note[] => {
    return notes.filter((n) => n.folderId === folderId);
  };

  const getChildFolders = (parentId: string | null): FolderType[] => {
    return folders.filter((f) => f.parentId === parentId);
  };

  const displayNotes = searchResults || rootNotes;
  const displayFolders = searchResults ? [] : rootFolders;

  return (
    <div className="h-full flex flex-col bg-white dark:bg-dark-900 border-r border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Notes</h2>
        <button
          onClick={() => createNote('Untitled', null)}
          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded transition-colors"
          title="New note"
        >
          <Plus size={18} className="text-gray-600 dark:text-gray-400" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Folders */}
        {displayFolders.map((folder) => (
          <FolderNode
            key={folder.id}
            folder={folder}
            expanded={expandedFolders.has(folder.id)}
            onToggle={toggleFolder}
            onCreateNote={createNote}
            onCreateFolder={createFolder}
            onDeleteNote={deleteNote}
            onDeleteFolder={deleteFolder}
            onRenameNote={handleRename}
            onRenameFolder={handleRename}
            onSelectNote={setSelectedNote}
            selectedNoteId={selectedNoteId}
            notes={notes}
            folders={folders}
            renamingId={renamingId}
            renameValue={renameValue}
            setRenameValue={setRenameValue}
            confirmRename={confirmRename}
            menuOpen={menuOpen}
            setMenuOpen={setMenuOpen}
          />
        ))}

        {/* Root notes */}
        {displayNotes.map((note) => (
          <NoteItem
            key={note.id}
            note={note}
            isSelected={selectedNoteId === note.id}
            onSelect={() => setSelectedNote(note.id)}
            onDelete={() => deleteNote(note.id)}
            onRename={() => handleRename(note.id, true, note.title)}
            renamingId={renamingId}
            renameValue={renameValue}
            setRenameValue={setRenameValue}
            confirmRename={() => confirmRename(note.id, true)}
            menuOpen={menuOpen}
            setMenuOpen={setMenuOpen}
          />
        ))}
      </div>
    </div>
  );
};

interface FolderNodeProps {
  folder: FolderType;
  expanded: boolean;
  onToggle: (id: string) => void;
  onCreateNote: (title: string, folderId: string | null) => void;
  onCreateFolder: (name: string, parentId: string | null) => void;
  onDeleteNote: (id: string) => void;
  onDeleteFolder: (id: string) => void;
  onRenameNote: (id: string, isNote: boolean, name: string) => void;
  onRenameFolder: (id: string, isNote: boolean, name: string) => void;
  onSelectNote: (id: string) => void;
  selectedNoteId: string | null;
  notes: Note[];
  folders: FolderType[];
  renamingId: string | null;
  renameValue: string;
  setRenameValue: (value: string) => void;
  confirmRename: (id: string, isNote: boolean) => void;
  menuOpen: string | null;
  setMenuOpen: (id: string | null) => void;
}

const FolderNode: React.FC<FolderNodeProps> = ({
  folder,
  expanded,
  onToggle,
  onCreateNote,
  onCreateFolder,
  onDeleteNote,
  onDeleteFolder,
  onRenameNote,
  onRenameFolder,
  onSelectNote,
  selectedNoteId,
  notes,
  folders,
  renamingId,
  renameValue,
  setRenameValue,
  confirmRename,
  menuOpen,
  setMenuOpen,
}) => {
  const childFolders = folders.filter((f) => f.parentId === folder.id);
  const folderNotes = notes.filter((n) => n.folderId === folder.id);

  return (
    <div>
      <div className="flex items-center hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
        <button
          onClick={() => onToggle(folder.id)}
          className="p-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
        >
          {expanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
        </button>
        <Folder size={18} className="text-gray-500 dark:text-gray-400 mr-2" />
        {renamingId === folder.id ? (
          <input
            autoFocus
            type="text"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            onBlur={() => confirmRename(folder.id, false)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') confirmRename(folder.id, false);
              if (e.key === 'Escape') setRenameValue('');
            }}
            className="flex-1 bg-transparent outline-none text-sm text-gray-900 dark:text-white"
          />
        ) : (
          <span className="flex-1 py-2 text-sm text-gray-900 dark:text-white">{folder.name}</span>
        )}
        <div className="relative">
          <button
            onClick={() => setMenuOpen(menuOpen === folder.id ? null : folder.id)}
            className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
          >
            <MoreVertical size={16} className="text-gray-400" />
          </button>
          {menuOpen === folder.id && (
            <div className="absolute right-0 mt-1 w-32 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded shadow-lg z-10">
              <button
                onClick={() => {
                  onRenameFolder(folder.id, false, folder.name);
                  setMenuOpen(null);
                }}
                className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
              >
                <Edit2 size={14} /> Rename
              </button>
              <button
                onClick={() => {
                  onDeleteFolder(folder.id);
                  setMenuOpen(null);
                }}
                className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900 dark:text-red-400 flex items-center gap-2"
              >
                <Trash2 size={14} /> Delete
              </button>
            </div>
          )}
        </div>
      </div>

      {expanded && (
        <div className="ml-4">
          {childFolders.map((childFolder) => (
            <FolderNode
              key={childFolder.id}
              folder={childFolder}
              expanded={expanded}
              onToggle={onToggle}
              onCreateNote={onCreateNote}
              onCreateFolder={onCreateFolder}
              onDeleteNote={onDeleteNote}
              onDeleteFolder={onDeleteFolder}
              onRenameNote={onRenameNote}
              onRenameFolder={onRenameFolder}
              onSelectNote={onSelectNote}
              selectedNoteId={selectedNoteId}
              notes={notes}
              folders={folders}
              renamingId={renamingId}
              renameValue={renameValue}
              setRenameValue={setRenameValue}
              confirmRename={confirmRename}
              menuOpen={menuOpen}
              setMenuOpen={setMenuOpen}
            />
          ))}
          {folderNotes.map((note) => (
            <NoteItem
              key={note.id}
              note={note}
              isSelected={selectedNoteId === note.id}
              onSelect={() => onSelectNote(note.id)}
              onDelete={() => onDeleteNote(note.id)}
              onRename={() => onRenameNote(note.id, true, note.title)}
              renamingId={renamingId}
              renameValue={renameValue}
              setRenameValue={setRenameValue}
              confirmRename={() => confirmRename(note.id, true)}
              menuOpen={menuOpen}
              setMenuOpen={setMenuOpen}
            />
          ))}
          <button
            onClick={() => onCreateNote('Untitled', folder.id)}
            className="w-full text-left px-4 py-1 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2"
          >
            <Plus size={14} /> New Note
          </button>
          <button
            onClick={() => onCreateFolder('New Folder', folder.id)}
            className="w-full text-left px-4 py-1 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-2"
          >
            <Plus size={14} /> New Folder
          </button>
        </div>
      )}
    </div>
  );
};

interface NoteItemProps {
  note: Note;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onRename: () => void;
  renamingId: string | null;
  renameValue: string;
  setRenameValue: (value: string) => void;
  confirmRename: () => void;
  menuOpen: string | null;
  setMenuOpen: (id: string | null) => void;
}

const NoteItem: React.FC<NoteItemProps> = ({
  note,
  isSelected,
  onSelect,
  onDelete,
  onRename,
  renamingId,
  renameValue,
  setRenameValue,
  confirmRename,
  menuOpen,
  setMenuOpen,
}) => {
  return (
    <div
      className={`flex items-center hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${
        isSelected ? 'bg-blue-100 dark:bg-blue-900' : ''
      }`}
    >
      <div className="w-6" /> {/* Spacer for alignment */}
      <FileText size={18} className="text-gray-400 dark:text-gray-500 mr-2 ml-2" />
      {renamingId === note.id ? (
        <input
          autoFocus
          type="text"
          value={renameValue}
          onChange={(e) => setRenameValue(e.target.value)}
          onBlur={confirmRename}
          onKeyDown={(e) => {
            if (e.key === 'Enter') confirmRename();
            if (e.key === 'Escape') setRenameValue('');
          }}
          className="flex-1 bg-transparent outline-none text-sm text-gray-900 dark:text-white py-2"
          onClick={(e) => e.stopPropagation()}
        />
      ) : (
        <span
          onClick={onSelect}
          className="flex-1 py-2 text-sm text-gray-700 dark:text-gray-300 cursor-pointer"
        >
          {note.title || 'Untitled'}
        </span>
      )}
      <div className="relative">
        <button
          onClick={() => setMenuOpen(menuOpen === note.id ? null : note.id)}
          className="p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded"
        >
          <MoreVertical size={16} className="text-gray-400" />
        </button>
        {menuOpen === note.id && (
          <div className="absolute right-0 mt-1 w-32 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded shadow-lg z-10">
            <button
              onClick={() => {
                onRename();
                setMenuOpen(null);
              }}
              className="w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
            >
              <Edit2 size={14} /> Rename
            </button>
            <button
              onClick={() => {
                onDelete();
                setMenuOpen(null);
              }}
              className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900 dark:text-red-400 flex items-center gap-2"
            >
              <Trash2 size={14} /> Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
